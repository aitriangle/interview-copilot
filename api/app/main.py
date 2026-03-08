import logging
from contextlib import asynccontextmanager
from typing import AsyncGenerator

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.routers import admin, applications, auth, documents, history, ws

logging.basicConfig(level=settings.log_level)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    # ── Startup ───────────────────────────────────────────────────
    # Create SQL tables
    from app.core.database import create_tables
    await create_tables()
    logger.info("Database tables ready")

    try:
        from app.services.rag_service import rag_service
        from app.services.cache_service import cache_service
        from app.services.data_indexer import ensure_candidate_data_indexed, ensure_jd_indexed

        await rag_service.ensure_collection()
        logger.info("Qdrant collection ready: %s", settings.qdrant_collection_name)
        await cache_service.ensure_collection()
        logger.info("Qdrant collection ready: qa_cache")

        # Index candidate profile + STAR stories if not already present
        await ensure_candidate_data_indexed()
        # Index job description if present on disk but not yet in Qdrant
        await ensure_jd_indexed()
    except Exception as exc:
        logger.warning(
            "Qdrant not reachable at startup (RAG disabled until available): %s", exc
        )
    yield
    # ── Shutdown ──────────────────────────────────────────────────


app = FastAPI(
    title="AI Interview Assistant API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(applications.router)
app.include_router(ws.router)
app.include_router(documents.router)
app.include_router(history.router)
app.include_router(admin.router)


@app.get("/health", tags=["health"])
async def health_check() -> dict:
    return {"status": "ok", "env": settings.app_env}
