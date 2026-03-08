"""
data_indexer.py
---------------
Loads candidate_profile.json and star_stories.md into the Qdrant RAG
collection so the WebSocket handler can retrieve personalised context.

Called:
  - At startup (if candidate data is not yet in Qdrant)
  - After each CV upload via the admin endpoint (full reindex)
"""

import json
import logging
from pathlib import Path
from typing import List

from qdrant_client.models import Filter, FieldCondition, MatchAny, FilterSelector

from app.services.document_processor import document_processor
from app.services.rag_service import rag_service
from app.core.config import settings

logger = logging.getLogger(__name__)

_DATA_DIR = Path(__file__).parent.parent.parent / "data"
_PROFILE_PATH = _DATA_DIR / "candidate_profile.json"
_STORIES_PATH = _DATA_DIR / "star_stories.md"
_JD_PATH = _DATA_DIR / "job_description.md"

# Source labels stored in each Qdrant point — used for targeted deletion
_PROFILE_SOURCE = "candidate_profile.json"
_STORIES_SOURCE = "star_stories.md"
_JD_SOURCE = "job_description"


# ── Profile JSON → readable text ─────────────────────────────────────────────

def _profile_to_text(profile: dict) -> str:
    """
    Convert the candidate profile dict to a human-readable text block.
    Plain text embeds much better for semantic search than raw JSON syntax.
    """
    lines: List[str] = []

    personal = profile.get("personal", {})
    if personal.get("name"):
        lines.append(f"Name: {personal['name']}")
    if personal.get("title"):
        lines.append(f"Title: {personal['title']}")
    if personal.get("location"):
        lines.append(f"Location: {personal['location']}")
    if personal.get("visa_status"):
        lines.append(f"Visa / Work Rights: {personal['visa_status']}")
    if personal.get("email"):
        lines.append(f"Email: {personal['email']}")
    if personal.get("phone"):
        lines.append(f"Phone: {personal['phone']}")
    if personal.get("years_experience"):
        lines.append(f"Years of Experience: {personal['years_experience']}")

    if profile.get("summary"):
        lines += ["", "PROFESSIONAL SUMMARY", profile["summary"]]

    skills = profile.get("skills", {})
    if skills:
        lines += ["", "SKILLS"]
        label_map = {
            "generative_ai": "Generative AI",
            "llm_finetuning": "LLM Fine-tuning / RAG",
            "ml_tools": "ML / Data Science Tools",
            "cloud_devops": "Cloud & DevOps",
            "voice_ai": "Voice AI",
            "databases": "Databases",
            "programming": "Programming",
            "business_tools": "Business / Productivity Tools",
        }
        for key, label in label_map.items():
            values = skills.get(key, [])
            if values:
                lines.append(f"{label}: {', '.join(values)}")

    experience = profile.get("experience", [])
    if experience:
        lines += ["", "WORK EXPERIENCE"]
        for exp in experience:
            role_line = f"Role: {exp.get('role', '')}"
            if exp.get("company"):
                role_line += f" at {exp['company']}"
            if exp.get("location"):
                role_line += f" ({exp['location']})"
            lines.append(role_line)
            if exp.get("period"):
                lines.append(f"Period: {exp['period']}")
            if exp.get("type"):
                lines.append(f"Type: {exp['type']}")
            highlights = exp.get("highlights", [])
            if highlights:
                lines.append("Highlights:")
                for h in highlights:
                    lines.append(f"  - {h}")
            lines.append("")

    education = profile.get("education", [])
    if education:
        lines += ["EDUCATION"]
        for edu in education:
            parts = [edu.get("degree", "")]
            if edu.get("institution"):
                parts.append(edu["institution"])
            if edu.get("location"):
                parts.append(edu["location"])
            if edu.get("year"):
                parts.append(str(edu["year"]))
            lines.append(" | ".join(p for p in parts if p))
            if edu.get("dissertation"):
                lines.append(f"  Dissertation: {edu['dissertation']}")
            if edu.get("research_areas"):
                lines.append(f"  Research areas: {', '.join(edu['research_areas'])}")
            if edu.get("gpa"):
                lines.append(f"  GPA: {edu['gpa']}")
            if edu.get("awards"):
                for award in edu["awards"]:
                    lines.append(f"  Award: {award}")

    metrics = profile.get("key_metrics", {})
    if metrics:
        lines += ["", "KEY METRICS & ACHIEVEMENTS"]
        for k, v in metrics.items():
            lines.append(f"  - {k.replace('_', ' ').title()}: {v}")

    return "\n".join(lines)


# ── Qdrant helpers ────────────────────────────────────────────────────────────

async def _delete_by_sources(sources: List[str]) -> None:
    """Delete all Qdrant points whose 'source' payload field matches any of the given values."""
    try:
        await rag_service.qdrant.delete(
            collection_name=settings.qdrant_collection_name,
            points_selector=FilterSelector(
                filter=Filter(
                    should=[
                        FieldCondition(
                            key="source",
                            match=MatchAny(any=sources),
                        )
                    ]
                )
            ),
        )
        logger.info("Deleted existing Qdrant points for sources: %s", sources)
    except Exception as exc:
        logger.warning("Could not delete existing candidate points: %s", exc)


async def _candidate_data_already_indexed() -> bool:
    """Return True if candidate_profile.json points already exist in Qdrant."""
    try:
        result = await rag_service.qdrant.scroll(
            collection_name=settings.qdrant_collection_name,
            scroll_filter=Filter(
                must=[
                    FieldCondition(
                        key="source",
                        match=MatchAny(any=[_PROFILE_SOURCE]),
                    )
                ]
            ),
            limit=1,
            with_payload=False,
            with_vectors=False,
        )
        return len(result[0]) > 0
    except Exception:
        return False


# ── Public API ────────────────────────────────────────────────────────────────

async def index_candidate_data(clear_existing: bool = True) -> int:
    """
    Read candidate_profile.json + star_stories.md, chunk them, and store in
    Qdrant. Returns the total number of chunks indexed.

    Args:
        clear_existing: If True, delete any previously indexed candidate data
                        before storing the new chunks (safe for re-indexing
                        after a CV upload). Set False for the initial startup
                        check when data is known to be absent.
    """
    await rag_service.ensure_collection()

    if clear_existing:
        await _delete_by_sources([_PROFILE_SOURCE, _STORIES_SOURCE])

    all_chunks: List[dict] = []

    # ── candidate_profile.json ────────────────────────────────────────────────
    if _PROFILE_PATH.exists():
        try:
            profile = json.loads(_PROFILE_PATH.read_text(encoding="utf-8"))
            profile_text = _profile_to_text(profile)
            chunks = document_processor.chunk_text(profile_text, source=_PROFILE_SOURCE)
            all_chunks.extend(chunks)
            logger.info("Prepared %d chunks from %s", len(chunks), _PROFILE_SOURCE)
        except Exception as exc:
            logger.error("Failed to process %s: %s", _PROFILE_SOURCE, exc)
    else:
        logger.warning("Not found: %s", _PROFILE_PATH)

    # ── star_stories.md ───────────────────────────────────────────────────────
    if _STORIES_PATH.exists():
        try:
            stories_text = _STORIES_PATH.read_text(encoding="utf-8")
            chunks = document_processor.chunk_text(stories_text, source=_STORIES_SOURCE)
            all_chunks.extend(chunks)
            logger.info("Prepared %d chunks from %s", len(chunks), _STORIES_SOURCE)
        except Exception as exc:
            logger.error("Failed to process %s: %s", _STORIES_SOURCE, exc)
    else:
        logger.warning("Not found: %s", _STORIES_PATH)

    if not all_chunks:
        logger.warning("No candidate data chunks to index")
        return 0

    stored = await rag_service.store_chunks(all_chunks)
    logger.info("Indexed %d candidate data chunks into Qdrant", stored)
    return stored


async def ensure_candidate_data_indexed() -> None:
    """
    Index candidate data files only if they are not already in Qdrant.
    Called at startup to avoid re-embedding on every server restart.
    """
    if await _candidate_data_already_indexed():
        logger.info("Candidate data already indexed in Qdrant — skipping")
        return

    logger.info("Candidate data not found in Qdrant — indexing now…")
    await index_candidate_data(clear_existing=False)


# ── Job Description ───────────────────────────────────────────────────────────

def load_jd_text() -> str:
    """Return the current job description text, or '' if none has been saved."""
    if _JD_PATH.exists():
        try:
            return _JD_PATH.read_text(encoding="utf-8").strip()
        except Exception as exc:
            logger.warning("Could not read job_description.md: %s", exc)
    return ""


async def index_job_description(jd_text: str) -> int:
    """
    Save jd_text to disk and index it in Qdrant.
    Deletes any previously indexed JD chunks first.
    Returns number of chunks stored.
    """
    await rag_service.ensure_collection()
    await _delete_by_sources([_JD_SOURCE])

    _DATA_DIR.mkdir(parents=True, exist_ok=True)
    _JD_PATH.write_text(jd_text, encoding="utf-8")

    chunks = document_processor.chunk_text(jd_text, source=_JD_SOURCE)
    if not chunks:
        logger.warning("Job description produced no chunks")
        return 0

    stored = await rag_service.store_chunks(chunks)
    logger.info("Indexed %d JD chunks into Qdrant", stored)
    return stored


async def clear_job_description() -> None:
    """Remove the JD file and delete its Qdrant points."""
    await _delete_by_sources([_JD_SOURCE])
    if _JD_PATH.exists():
        _JD_PATH.unlink()
    logger.info("Job description cleared")


async def _jd_already_indexed() -> bool:
    try:
        result = await rag_service.qdrant.scroll(
            collection_name=settings.qdrant_collection_name,
            scroll_filter=Filter(
                must=[FieldCondition(key="source", match=MatchAny(any=[_JD_SOURCE]))]
            ),
            limit=1,
            with_payload=False,
            with_vectors=False,
        )
        return len(result[0]) > 0
    except Exception:
        return False


async def ensure_jd_indexed() -> None:
    """Index job_description.md at startup if present but not yet in Qdrant."""
    jd_text = load_jd_text()
    if not jd_text:
        return
    if await _jd_already_indexed():
        logger.info("Job description already indexed in Qdrant — skipping")
        return
    logger.info("Job description found on disk but not in Qdrant — indexing…")
    await index_job_description(jd_text)
