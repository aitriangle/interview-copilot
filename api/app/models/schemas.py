from enum import Enum
from pydantic import BaseModel
from typing import Optional


class QuestionIntent(str, Enum):
    BEHAVIORAL = "behavioral"
    TECHNICAL = "technical"
    SYSTEM_DESIGN = "system_design"
    HR = "hr"
    UNKNOWN = "unknown"


# ── WebSocket messages ────────────────────────────────────────────────────────

class WSIncomingMessage(BaseModel):
    """Message received from the frontend over WebSocket."""
    type: str  # "question" | "ping"
    text: Optional[str] = None
    provider: str = "claude"  # "claude" | "openai"


class WSOutgoingMessage(BaseModel):
    """Message sent to the frontend over WebSocket."""
    type: str  # "token" | "complete" | "error" | "pong" | "thinking" | "intent"
    content: Optional[str] = None
    message: Optional[str] = None
    intent: Optional[QuestionIntent] = None


# ── Document schemas ──────────────────────────────────────────────────────────

class DocumentUploadResponse(BaseModel):
    id: str
    filename: str
    chunks: int
    status: str


class CollectionInfo(BaseModel):
    collection: str
    total_chunks: int


# ── Admin / CV upload schemas ─────────────────────────────────────────────────

class CVUploadResponse(BaseModel):
    backup_id: str          # timestamp string, e.g. "20250301_143022"
    filename: str
    profile: dict           # extracted candidate_profile content
    stories: str            # extracted star_stories markdown
    status: str             # "success"


class CurrentProfileResponse(BaseModel):
    profile: dict
    stories: str


# ── Job Description schemas ───────────────────────────────────────────────────

class JDSaveResponse(BaseModel):
    status: str        # "success" | "fetch_failed"
    detail: str = ""   # error detail when fetch_failed
    text: str = ""     # extracted / saved text on success
    chunks: int = 0    # number of Qdrant chunks indexed


class JDCurrentResponse(BaseModel):
    text: str
    indexed: bool
