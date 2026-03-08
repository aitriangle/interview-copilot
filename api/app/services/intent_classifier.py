import asyncio
import logging
from pathlib import Path

from anthropic import Anthropic

from app.core.config import settings
from app.models.schemas import QuestionIntent

logger = logging.getLogger(__name__)

PROMPTS_DIR = Path(__file__).parent.parent.parent / "prompts"

_DEFAULT_CLASSIFIER_PROMPT = """\
Classify the following interview question into exactly one of these categories:

behavioral    – Questions about past experiences (e.g. "Tell me about a time…")
technical     – Coding, algorithms, data structures, specific technology questions
system_design – Architecture, scalability, design trade-offs
hr            – Culture fit, compensation, general/company questions

Respond with only the category name in lowercase, nothing else.\
"""


class IntentClassifier:
    def __init__(self) -> None:
        # Use sync client — WSL async networking (anyio/httpx) cannot reach
        # external hosts; sync httpx works fine and is run via asyncio.to_thread.
        self.client = Anthropic(api_key=settings.anthropic_api_key)

    def _load_prompt(self) -> str:
        path = PROMPTS_DIR / "classifier.txt"
        if path.exists() and path.stat().st_size > 0:
            return path.read_text()
        return _DEFAULT_CLASSIFIER_PROMPT

    async def classify(self, question: str) -> QuestionIntent:
        """Return the QuestionIntent for the given interview question."""
        try:
            response = await asyncio.to_thread(
                self.client.messages.create,
                model=settings.anthropic_model,
                max_tokens=20,
                system=self._load_prompt(),
                messages=[{"role": "user", "content": question}],
            )
            raw = response.content[0].text.strip().lower()
            for intent in QuestionIntent:
                if intent.value in raw:
                    return intent
        except Exception as exc:
            logger.warning("Intent classification failed: %s", exc)
        return QuestionIntent.UNKNOWN


intent_classifier = IntentClassifier()
