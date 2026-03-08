import json
import logging
from pathlib import Path

from typing import Optional

from fastapi import APIRouter, Depends, WebSocket, WebSocketDisconnect
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.auth import decode_token
from app.core.database import get_db
from app.models.db import Application
from app.models.schemas import QuestionIntent, WSIncomingMessage
from app.services.cache_service import cache_service
from app.services.claude_client import claude_client
from app.services.openai_client import openai_client
from app.services.intent_classifier import intent_classifier
from app.services.rag_service import rag_service
from app.services.data_indexer import load_jd_text

logger = logging.getLogger(__name__)

PROMPTS_DIR = Path(__file__).parent.parent.parent / "prompts"

router = APIRouter()

_PROMPT_FILES: dict[QuestionIntent, str] = {
    QuestionIntent.BEHAVIORAL: "behavioral.txt",
    QuestionIntent.TECHNICAL: "technical.txt",
    QuestionIntent.SYSTEM_DESIGN: "system_design.txt",
    QuestionIntent.HR: "hr.txt",
}

_DEFAULT_ADDITIONS: dict[QuestionIntent, str] = {
    QuestionIntent.BEHAVIORAL: (
        "\nStructure your answer using the STAR method "
        "(Situation, Task, Action, Result)."
    ),
    QuestionIntent.TECHNICAL: (
        "\nProvide clear technical explanations with code examples where helpful."
    ),
    QuestionIntent.SYSTEM_DESIGN: (
        "\nThink through scalability, reliability, and trade-offs. "
        "Break the answer into clear components."
    ),
    QuestionIntent.HR: (
        "\nBe authentic and positive. Highlight growth, culture fit, "
        "and mutual benefit."
    ),
}

_BASE_SYSTEM_PROMPT = """\
You are an expert interview coach helping a candidate answer interview questions.
Provide clear, structured, and compelling answers.
Use the candidate's background information when available.
Be concise but thorough.\
"""

# Prepended to every system prompt to ground Claude in the candidate's real experience.
_CANDIDATE_GROUNDING = """\
You are the candidate, speaking directly to an interviewer in a live interview.

CRITICAL RULES — follow these without exception:
1. Speak in first person, directly addressing the interviewer
   ("In my experience...", "What draws me to this role...", "I believe I bring...").
2. When a job description is provided, explicitly connect your answer to its specific
   requirements, technologies, and responsibilities. Show why you are the right fit for THIS role.
3. Ground all content exclusively on the provided candidate background — no invented examples.
4. Cite specific companies, metrics, and technologies from the candidate's background.
5. If the exact topic isn't in the background, bridge the closest real experience to the JD naturally
   (e.g. "While I haven't done X specifically, at [Company] I did Y which is closely related...").
6. Be conversational, confident, and concise — you are speaking live, not writing an essay.

"""


def _load_system_prompt(intent: QuestionIntent) -> str:
    filename = _PROMPT_FILES.get(intent)
    if filename:
        path = PROMPTS_DIR / filename
        if path.exists() and path.stat().st_size > 0:
            return _CANDIDATE_GROUNDING + path.read_text()
    return _CANDIDATE_GROUNDING + _BASE_SYSTEM_PROMPT + _DEFAULT_ADDITIONS.get(intent, "")


@router.websocket("/ws")
async def websocket_endpoint(
    websocket: WebSocket,
    token: Optional[str] = None,
    application_id: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
) -> None:
    await websocket.accept()
    logger.info("WebSocket connected: %s", websocket.client)

    # ── Resolve per-application JD (takes precedence over global file) ────────
    _app_jd: Optional[str] = None
    if application_id and token:
        user_id = decode_token(token)
        if user_id:
            result = await db.execute(
                select(Application).where(
                    Application.id == application_id,
                    Application.user_id == user_id,
                )
            )
            app_obj = result.scalar_one_or_none()
            if app_obj and app_obj.job_description_text:
                _app_jd = app_obj.job_description_text
                logger.info(
                    "WS: using application JD (%d chars)", len(_app_jd)
                )

    try:
        while True:
            raw = await websocket.receive_text()

            try:
                msg = WSIncomingMessage(**json.loads(raw))
            except Exception as exc:
                await websocket.send_json(
                    {"type": "error", "message": f"Invalid message: {exc}"}
                )
                continue

            if msg.type == "ping":
                await websocket.send_json({"type": "pong"})
                continue

            if msg.type != "question" or not msg.text:
                await websocket.send_json(
                    {
                        "type": "error",
                        "message": "Expected {type: 'question', text: '<question>'}",
                    }
                )
                continue

            question = msg.text.strip()
            await websocket.send_json({"type": "thinking"})

            # ── Check semantic cache ───────────────────────────────────────────
            cached = await cache_service.lookup(question)
            if cached:
                await websocket.send_json(
                    {"type": "intent", "intent": cached.get("intent", "unknown")}
                )
                answer_text: str = cached.get("answer", "")
                chunk_size = 50
                for i in range(0, len(answer_text), chunk_size):
                    await websocket.send_json(
                        {"type": "token", "content": answer_text[i : i + chunk_size]}
                    )
                await websocket.send_json({"type": "complete"})
                continue

            # ── Classify intent ────────────────────────────────────────────────
            intent = await intent_classifier.classify(question)
            await websocket.send_json({"type": "intent", "intent": intent.value})

            # ── Retrieve RAG context (best-effort) ────────────────────────────
            context = ""
            try:
                context = await rag_service.retrieve_context(question)
            except Exception as exc:
                logger.warning("RAG retrieval skipped: %s", exc)

            # ── Build user message (inject JD + candidate background) ──────────
            # Application-scoped JD takes precedence over global JD file
            jd_text = _app_jd if _app_jd is not None else load_jd_text()
            parts: list[str] = []
            if jd_text:
                parts.append(
                    f"=== TARGET JOB DESCRIPTION ===\n{jd_text}\n=== END JOB DESCRIPTION ==="
                )
            if context:
                parts.append(
                    f"=== CANDIDATE BACKGROUND ===\n{context}\n=== END CANDIDATE BACKGROUND ==="
                )
            user_message = (
                "\n\n".join(parts) + f"\n\nInterview question: {question}"
                if parts
                else question
            )

            # ── Stream AI response, collecting full answer for cache ───────────
            ai_client = openai_client if msg.provider == "openai" else claude_client
            full_answer = ""
            try:
                async for token in ai_client.stream_response(
                    system_prompt=_load_system_prompt(intent),
                    user_message=user_message,
                ):
                    await websocket.send_json({"type": "token", "content": token})
                    full_answer += token
                await websocket.send_json({"type": "complete"})
            except Exception as exc:
                logger.error("Claude streaming error: %s", exc)
                await websocket.send_json(
                    {"type": "error", "message": "Failed to generate response"}
                )
                continue

            # ── Save to cache ─────────────────────────────────────────────────
            if full_answer:
                await cache_service.save(
                    question=question,
                    answer=full_answer,
                    intent=intent.value,
                    provider=msg.provider,
                )

    except WebSocketDisconnect:
        logger.info("WebSocket disconnected: %s", websocket.client)
    except Exception as exc:
        logger.error("WebSocket error: %s", exc)
