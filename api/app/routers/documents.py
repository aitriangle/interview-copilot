import logging
import uuid

from fastapi import APIRouter, File, HTTPException, UploadFile

from app.core.config import settings
from app.models.schemas import CollectionInfo, DocumentUploadResponse
from app.services.document_processor import document_processor
from app.services.rag_service import rag_service

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/documents", tags=["documents"])


@router.post("/upload", response_model=DocumentUploadResponse)
async def upload_document(file: UploadFile = File(...)) -> DocumentUploadResponse:
    """Upload a document (PDF, DOCX, TXT, MD) and index it in the vector store."""
    content = await file.read()
    max_bytes = settings.max_upload_size_mb * 1024 * 1024

    if len(content) > max_bytes:
        raise HTTPException(
            status_code=413,
            detail=f"File exceeds maximum size of {settings.max_upload_size_mb} MB",
        )

    try:
        text = document_processor.extract_text(content, file.filename or "upload")
        chunks = document_processor.chunk_text(text, source=file.filename or "upload")
        await rag_service.ensure_collection()
        stored = await rag_service.store_chunks(chunks)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except Exception as exc:
        logger.error("Document processing error: %s", exc)
        raise HTTPException(status_code=500, detail="Document processing failed")

    return DocumentUploadResponse(
        id=str(uuid.uuid4()),
        filename=file.filename or "upload",
        chunks=stored,
        status="success",
    )


@router.get("/list", response_model=CollectionInfo)
async def list_documents() -> CollectionInfo:
    """Return basic stats about the indexed document collection."""
    try:
        collections = await rag_service.qdrant.get_collections()
        names = {c.name for c in collections.collections}

        if settings.qdrant_collection_name not in names:
            return CollectionInfo(collection=settings.qdrant_collection_name, total_chunks=0)

        info = await rag_service.qdrant.get_collection(settings.qdrant_collection_name)
        return CollectionInfo(
            collection=settings.qdrant_collection_name,
            total_chunks=info.points_count or 0,
        )
    except Exception as exc:
        logger.error("Error listing documents: %s", exc)
        raise HTTPException(status_code=500, detail="Failed to list documents")
