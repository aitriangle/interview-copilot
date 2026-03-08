from fastapi import APIRouter, HTTPException
from app.services.cache_service import cache_service

router = APIRouter(tags=["history"])


@router.get("/history")
async def get_history() -> list[dict]:
    """Return all cached Q&A entries, newest first."""
    return await cache_service.get_all()


@router.delete("/history/{point_id}", status_code=204)
async def delete_history_entry(point_id: str) -> None:
    """Delete a cached Q&A entry by its Qdrant point ID."""
    await cache_service.delete(point_id)
