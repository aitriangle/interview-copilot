import asyncio
import uuid
import logging
from typing import List

from qdrant_client.models import Distance, VectorParams, PointStruct

from app.core.config import settings
from app.services.qdrant_client import get_qdrant_client

logger = logging.getLogger(__name__)


class RAGService:
    def __init__(self) -> None:
        self.qdrant = get_qdrant_client()
        # fastembed model is loaded lazily on first embed call
        # (downloads ~50 MB on first run, then cached in ~/.cache/fastembed)
        self._embedding_model = None

    def _get_embedding_model(self):
        if self._embedding_model is None:
            from fastembed import TextEmbedding
            logger.info("Loading fastembed model: %s", settings.embedding_model)
            self._embedding_model = TextEmbedding(model_name=settings.embedding_model)
        return self._embedding_model

    def _embed_sync(self, text: str) -> List[float]:
        """Synchronous embedding — run in thread pool to avoid blocking the event loop."""
        model = self._get_embedding_model()
        embeddings = list(model.embed([text]))
        return embeddings[0].tolist()

    async def embed_text(self, text: str) -> List[float]:
        """Embed a single string, returning a float vector."""
        loop = asyncio.get_running_loop()
        return await loop.run_in_executor(None, self._embed_sync, text)

    async def retrieve_context(self, query: str, top_k: int | None = None) -> str:
        """Retrieve the most relevant document chunks for a query."""
        k = top_k or settings.rag_top_k
        query_vector = await self.embed_text(query)

        response = await self.qdrant.query_points(
            collection_name=settings.qdrant_collection_name,
            query=query_vector,
            limit=k,
        )

        if not response.points:
            return ""

        chunks = [r.payload.get("text", "") for r in response.points if r.payload]
        return "\n\n---\n\n".join(chunks)

    async def store_chunks(self, chunks: List[dict]) -> int:
        """Embed and store document chunks in Qdrant. Returns number stored."""
        points: List[PointStruct] = []
        for chunk in chunks:
            vector = await self.embed_text(chunk["text"])
            points.append(
                PointStruct(
                    id=str(uuid.uuid4()),
                    vector=vector,
                    payload=chunk,
                )
            )

        await self.qdrant.upsert(
            collection_name=settings.qdrant_collection_name,
            points=points,
        )
        return len(points)

    async def ensure_collection(self) -> None:
        """
        Create the Qdrant collection if it does not exist.
        If it exists with the wrong vector dimensions (e.g. leftover from a
        previous embedding provider), drop and recreate it automatically.
        """
        collections = await self.qdrant.get_collections()
        existing = {c.name for c in collections.collections}

        if settings.qdrant_collection_name in existing:
            info = await self.qdrant.get_collection(settings.qdrant_collection_name)
            current_size = info.config.params.vectors.size  # type: ignore[union-attr]
            if current_size != settings.embedding_dimensions:
                logger.warning(
                    "Collection '%s' has %d-dim vectors but model uses %d dims — recreating.",
                    settings.qdrant_collection_name,
                    current_size,
                    settings.embedding_dimensions,
                )
                await self.qdrant.delete_collection(settings.qdrant_collection_name)
                existing.discard(settings.qdrant_collection_name)
            else:
                return  # collection exists and dimensions match

        await self.qdrant.create_collection(
            collection_name=settings.qdrant_collection_name,
            vectors_config=VectorParams(
                size=settings.embedding_dimensions,
                distance=Distance.COSINE,
            ),
        )
        logger.info("Created Qdrant collection: %s", settings.qdrant_collection_name)


rag_service = RAGService()
