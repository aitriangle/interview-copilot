import uuid
import logging
from datetime import datetime, timezone
from typing import Any

from qdrant_client.models import Distance, VectorParams, PointStruct, PointIdsList

from app.core.config import settings
from app.services.qdrant_client import get_qdrant_client

logger = logging.getLogger(__name__)

COLLECTION = "qa_cache"


class CacheService:
    def __init__(self) -> None:
        self.qdrant = get_qdrant_client()

    async def ensure_collection(self) -> None:
        """Create the qa_cache Qdrant collection if it does not already exist."""
        collections = await self.qdrant.get_collections()
        existing = {c.name for c in collections.collections}
        if COLLECTION not in existing:
            await self.qdrant.create_collection(
                collection_name=COLLECTION,
                vectors_config=VectorParams(
                    size=settings.embedding_dimensions,
                    distance=Distance.COSINE,
                ),
            )
            logger.info("Created Qdrant collection: %s", COLLECTION)

    async def lookup(self, question: str) -> dict[str, Any] | None:
        """Return cached Q&A payload if a semantically similar question exists."""
        from app.services.rag_service import rag_service

        try:
            vector = await rag_service.embed_text(question)
            response = await self.qdrant.query_points(
                collection_name=COLLECTION,
                query=vector,
                limit=1,
                with_payload=True,
            )
            top = response.points[0] if response.points else None
            logger.info(
                "Cache lookup score=%.3f (threshold=%.2f) for: %s",
                top.score if top else 0.0,
                settings.cache_similarity_threshold,
                question[:60],
            )
            if top and top.score >= settings.cache_similarity_threshold:
                return top.payload
        except Exception as exc:
            logger.warning("Cache lookup failed: %s", exc)
        return None

    async def save(
        self,
        question: str,
        answer: str,
        intent: str,
        provider: str,
    ) -> None:
        """Embed and store a Q&A pair in the cache."""
        from app.services.rag_service import rag_service

        try:
            vector = await rag_service.embed_text(question)
            point_id = str(uuid.uuid4())
            await self.qdrant.upsert(
                collection_name=COLLECTION,
                points=[
                    PointStruct(
                        id=point_id,
                        vector=vector,
                        payload={
                            "id": point_id,
                            "question": question,
                            "answer": answer,
                            "intent": intent,
                            "provider": provider,
                            "created_at": datetime.now(timezone.utc).isoformat(),
                        },
                    )
                ],
            )
            logger.info("Cached Q&A for question: %s", question[:60])
        except Exception as exc:
            logger.warning("Cache save failed: %s", exc)

    async def delete(self, point_id: str) -> None:
        """Delete a cached Q&A entry by its point ID."""
        try:
            await self.qdrant.delete(
                collection_name=COLLECTION,
                points_selector=PointIdsList(points=[point_id]),
            )
            logger.info("Deleted cache entry: %s", point_id)
        except Exception as exc:
            logger.warning("Cache delete failed: %s", exc)

    async def clear_all(self) -> None:
        """Drop and recreate the qa_cache collection, removing all cached answers."""
        try:
            await self.qdrant.delete_collection(COLLECTION)
            logger.info("Dropped qa_cache collection")
        except Exception as exc:
            logger.warning("Could not drop qa_cache: %s", exc)
        await self.ensure_collection()
        logger.info("Recreated empty qa_cache collection")

    async def get_all(self) -> list[dict[str, Any]]:
        """Return all cached Q&A entries, newest first."""
        try:
            results, _ = await self.qdrant.scroll(
                collection_name=COLLECTION,
                limit=500,
                with_payload=True,
                with_vectors=False,
            )
            entries = [p.payload for p in results if p.payload]
            entries.sort(key=lambda e: e.get("created_at", ""), reverse=True)
            return entries
        except Exception as exc:
            logger.warning("Cache get_all failed: %s", exc)
            return []


cache_service = CacheService()
