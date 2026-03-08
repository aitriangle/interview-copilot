import json
import logging
import shutil
from datetime import datetime
from pathlib import Path

from fastapi import APIRouter, File, HTTPException, UploadFile

from fastapi import Body
import httpx
from html.parser import HTMLParser

from app.core.config import settings
from app.models.schemas import (
    CVUploadResponse, CurrentProfileResponse,
    JDSaveResponse, JDCurrentResponse,
)
from app.services.cache_service import cache_service
from app.services.cv_extractor import cv_extractor
from app.services.data_indexer import (
    index_candidate_data,
    index_job_description,
    clear_job_description,
    load_jd_text,
    _jd_already_indexed,
)
from app.services.document_processor import document_processor

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/admin", tags=["admin"])

_DATA_DIR = Path(__file__).parent.parent.parent / "data"
_PROFILE_PATH = _DATA_DIR / "candidate_profile.json"
_STORIES_PATH = _DATA_DIR / "star_stories.md"
_BACKUPS_DIR = _DATA_DIR / "backups"

_ALLOWED_EXTENSIONS = {".pdf", ".docx", ".doc", ".txt", ".md"}


def _backup_data_files(backup_id: str) -> None:
    """Copy existing profile and stories files into a timestamped backup dir."""
    backup_dir = _BACKUPS_DIR / backup_id
    backup_dir.mkdir(parents=True, exist_ok=True)

    for src in (_PROFILE_PATH, _STORIES_PATH):
        if src.exists():
            shutil.copy2(src, backup_dir / src.name)


@router.post("/upload-cv", response_model=CVUploadResponse)
async def upload_cv(file: UploadFile = File(...)) -> CVUploadResponse:
    """
    Upload a CV (PDF / DOCX / TXT / MD), extract structured profile data and
    STAR stories using Claude, back up the existing files, then overwrite
    candidate_profile.json and star_stories.md.
    """
    suffix = Path(file.filename or "upload").suffix.lower()
    if suffix not in _ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{suffix}'. Allowed: {', '.join(_ALLOWED_EXTENSIONS)}",
        )

    content = await file.read()
    max_bytes = settings.max_upload_size_mb * 1024 * 1024
    if len(content) > max_bytes:
        raise HTTPException(
            status_code=413,
            detail=f"File exceeds maximum size of {settings.max_upload_size_mb} MB",
        )

    # ── 1. Extract plain text from CV ────────────────────────────────────────
    try:
        cv_text = document_processor.extract_text(content, file.filename or "upload")
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except Exception as exc:
        logger.error("CV text extraction failed: %s", exc)
        raise HTTPException(status_code=500, detail="Failed to extract text from CV")

    if not cv_text.strip():
        raise HTTPException(status_code=422, detail="No readable text found in the uploaded file")

    # ── 2. AI extraction ─────────────────────────────────────────────────────
    try:
        profile = await cv_extractor.extract_profile(cv_text)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
    except Exception as exc:
        logger.error("Profile extraction failed: %s", exc)
        raise HTTPException(status_code=500, detail="Claude failed to extract profile data")

    candidate_name: str = profile.get("personal", {}).get("name", "Candidate")

    try:
        stories = await cv_extractor.extract_star_stories(cv_text, candidate_name)
    except Exception as exc:
        logger.error("STAR stories extraction failed: %s", exc)
        raise HTTPException(status_code=500, detail="Claude failed to generate STAR stories")

    # ── 3. Backup existing files ─────────────────────────────────────────────
    backup_id = datetime.now().strftime("%Y%m%d_%H%M%S")
    try:
        _backup_data_files(backup_id)
    except Exception as exc:
        logger.warning("Backup failed (continuing anyway): %s", exc)

    # ── 4. Write new files ───────────────────────────────────────────────────
    _DATA_DIR.mkdir(parents=True, exist_ok=True)
    try:
        _PROFILE_PATH.write_text(
            json.dumps(profile, indent=2, ensure_ascii=False), encoding="utf-8"
        )
        _STORIES_PATH.write_text(stories, encoding="utf-8")
    except Exception as exc:
        logger.error("Failed to write data files: %s", exc)
        raise HTTPException(status_code=500, detail="Failed to save extracted data")

    # ── 5. Reindex candidate data in Qdrant ──────────────────────────────────
    try:
        indexed = await index_candidate_data(clear_existing=True)
        logger.info("Reindexed %d chunks into Qdrant after CV upload", indexed)
    except Exception as exc:
        # Non-fatal: files are saved, RAG will pick them up on next restart
        logger.error("Qdrant reindex failed after CV upload: %s", exc)

    # ── 6. Clear answer cache (old answers are for the previous candidate) ───
    try:
        await cache_service.clear_all()
        logger.info("Cleared QA cache after CV upload")
    except Exception as exc:
        logger.warning("Cache clear failed after CV upload: %s", exc)

    logger.info(
        "CV uploaded: %s → profile + stories updated (backup: %s)",
        file.filename,
        backup_id,
    )

    return CVUploadResponse(
        backup_id=backup_id,
        filename=file.filename or "upload",
        profile=profile,
        stories=stories,
        status="success",
    )


@router.delete("/cache", status_code=204)
async def clear_cache() -> None:
    """Clear all cached Q&A answers (e.g. after a CV change or prompt update)."""
    try:
        await cache_service.clear_all()
    except Exception as exc:
        logger.error("Cache clear failed: %s", exc)
        raise HTTPException(status_code=500, detail="Failed to clear cache")


@router.get("/profile", response_model=CurrentProfileResponse)
async def get_current_profile() -> CurrentProfileResponse:
    """Return the current candidate_profile.json and star_stories.md contents."""
    profile: dict = {}
    stories: str = ""

    if _PROFILE_PATH.exists():
        try:
            profile = json.loads(_PROFILE_PATH.read_text(encoding="utf-8"))
        except Exception as exc:
            logger.warning("Could not read profile JSON: %s", exc)

    if _STORIES_PATH.exists():
        try:
            stories = _STORIES_PATH.read_text(encoding="utf-8")
        except Exception as exc:
            logger.warning("Could not read stories markdown: %s", exc)

    return CurrentProfileResponse(profile=profile, stories=stories)


# ── Job Description endpoints ─────────────────────────────────────────────────

_JD_ALLOWED_EXTENSIONS = {".txt", ".md"}


class _TextExtractor(HTMLParser):
    """Strip HTML tags, scripts, and styles — keep visible text only."""

    _SKIP_TAGS = {"script", "style", "head", "meta", "link", "noscript"}

    def __init__(self) -> None:
        super().__init__()
        self._texts: list[str] = []
        self._skip_depth = 0

    def handle_starttag(self, tag: str, attrs: list) -> None:
        if tag.lower() in self._SKIP_TAGS:
            self._skip_depth += 1

    def handle_endtag(self, tag: str) -> None:
        if tag.lower() in self._SKIP_TAGS and self._skip_depth > 0:
            self._skip_depth -= 1

    def handle_data(self, data: str) -> None:
        if self._skip_depth == 0:
            text = data.strip()
            if text:
                self._texts.append(text)

    def get_text(self) -> str:
        return "\n".join(self._texts)


def _html_to_text(html: str) -> str:
    parser = _TextExtractor()
    parser.feed(html)
    return parser.get_text()


@router.post("/job-description/fetch-url", response_model=JDSaveResponse)
async def fetch_jd_from_url(url: str = Body(..., embed=True)) -> JDSaveResponse:
    """
    Fetch a job description from a URL, extract visible text, save to disk and
    index in Qdrant.  Returns fetch_failed (with detail) if the URL is
    unreachable or yields no readable text (e.g. JS-rendered pages).
    """
    try:
        async with httpx.AsyncClient(timeout=15, follow_redirects=True) as client:
            response = await client.get(
                url,
                headers={"User-Agent": "Mozilla/5.0 (compatible; InterviewAssistant/1.0)"},
            )
        response.raise_for_status()
        content_type = response.headers.get("content-type", "")
        jd_text = _html_to_text(response.text) if "text/html" in content_type else response.text
    except httpx.HTTPStatusError as exc:
        return JDSaveResponse(
            status="fetch_failed",
            detail=f"HTTP {exc.response.status_code} from the URL",
        )
    except Exception as exc:
        return JDSaveResponse(
            status="fetch_failed",
            detail=f"Could not fetch URL: {exc}",
        )

    jd_text = jd_text.strip()
    if len(jd_text) < 100:
        return JDSaveResponse(
            status="fetch_failed",
            detail=(
                "No readable text could be extracted (the page may require JavaScript to load, "
                "e.g. LinkedIn). Please upload the JD as a text file or paste it directly."
            ),
        )

    try:
        chunks = await index_job_description(jd_text)
    except Exception as exc:
        logger.error("JD indexing failed after URL fetch: %s", exc)
        raise HTTPException(status_code=500, detail="Failed to index job description")

    logger.info("JD fetched from URL and indexed (%d chunks)", chunks)
    return JDSaveResponse(status="success", text=jd_text, chunks=chunks)


@router.post("/job-description/upload", response_model=JDSaveResponse)
async def upload_jd_file(file: UploadFile = File(...)) -> JDSaveResponse:
    """Upload a .txt or .md file containing the job description."""
    suffix = Path(file.filename or "jd.txt").suffix.lower()
    if suffix not in _JD_ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{suffix}'. Upload a .txt or .md file.",
        )

    content = await file.read()
    if len(content) > 1 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="File exceeds maximum size of 1 MB")

    jd_text = content.decode("utf-8", errors="replace").strip()
    if not jd_text:
        raise HTTPException(status_code=422, detail="Uploaded file is empty")

    try:
        chunks = await index_job_description(jd_text)
    except Exception as exc:
        logger.error("JD indexing failed after file upload: %s", exc)
        raise HTTPException(status_code=500, detail="Failed to index job description")

    logger.info("JD uploaded from file and indexed (%d chunks)", chunks)
    return JDSaveResponse(status="success", text=jd_text, chunks=chunks)


@router.post("/job-description/save", response_model=JDSaveResponse)
async def save_jd_text(text: str = Body(..., embed=True)) -> JDSaveResponse:
    """Save pasted job description text, write to disk and index in Qdrant."""
    jd_text = text.strip()
    if not jd_text:
        raise HTTPException(status_code=422, detail="Text is empty")

    try:
        chunks = await index_job_description(jd_text)
    except Exception as exc:
        logger.error("JD indexing failed after paste: %s", exc)
        raise HTTPException(status_code=500, detail="Failed to index job description")

    logger.info("JD saved from pasted text and indexed (%d chunks)", chunks)
    return JDSaveResponse(status="success", text=jd_text, chunks=chunks)


@router.get("/job-description", response_model=JDCurrentResponse)
async def get_current_jd() -> JDCurrentResponse:
    """Return the current job description text and whether it is indexed in Qdrant."""
    text = load_jd_text()
    indexed = (await _jd_already_indexed()) if text else False
    return JDCurrentResponse(text=text, indexed=indexed)


@router.delete("/job-description", status_code=204)
async def delete_jd() -> None:
    """Remove the job description file and its Qdrant index points."""
    try:
        await clear_job_description()
    except Exception as exc:
        logger.error("JD deletion failed: %s", exc)
        raise HTTPException(status_code=500, detail="Failed to clear job description")
