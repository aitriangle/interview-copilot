import asyncio
import json
import logging
import re

from anthropic import Anthropic

from app.core.config import settings

logger = logging.getLogger(__name__)

_PROFILE_SYSTEM = """You are a CV/resume data extractor. Extract structured information from the provided CV text and return ONLY valid JSON — no markdown fences, no explanation, no extra text.

Return a JSON object with exactly this structure:
{
  "personal": {
    "name": "",
    "title": "",
    "location": "",
    "visa_status": "",
    "email": "",
    "phone": "",
    "linkedin": "",
    "years_experience": ""
  },
  "summary": "",
  "skills": {
    "generative_ai": [],
    "llm_finetuning": [],
    "ml_tools": [],
    "cloud_devops": [],
    "voice_ai": [],
    "databases": [],
    "programming": [],
    "business_tools": []
  },
  "education": [
    {
      "degree": "",
      "institution": "",
      "location": "",
      "year": null,
      "dissertation": "",
      "research_areas": [],
      "awards": [],
      "major": "",
      "gpa": ""
    }
  ],
  "experience": [
    {
      "role": "",
      "company": "",
      "location": "",
      "period": "",
      "type": "",
      "highlights": []
    }
  ],
  "key_metrics": {}
}

Rules:
- Fill every field from the CV. Use empty string "" or [] for missing optional fields.
- years_experience: infer from work history if not stated explicitly (e.g. "8+").
- key_metrics: extract measurable achievements as key-value pairs (e.g. "chatbot_workload_reduction": "80%").
- skills: map technologies to the closest category; leave categories as [] if nothing fits.
- education: include degrees AND professional certifications.
- Do NOT add extra top-level keys."""

_STORIES_SYSTEM = """You are a career coach specialising in interview preparation.

From the CV text below, identify 5–10 significant achievements and write them as STAR interview stories.

Use exactly this Markdown format for each story (with a blank line between sections):

# STAR Story Bank — {candidate_name}
# For use with AI Interview Assistant RAG system

---

## Story N: [Short descriptive title]

**Tags:** tag1, tag2, tag3
**Best for:** describe the interview question types this suits

- **Situation:** One or two sentences setting the scene.
- **Task:** What you were responsible for.
- **Action:** Specific actions you took (3–5 sentences).
- **Result:** Measurable outcome.
- **Metrics:** metric1 | metric2 | metric3

---

Rules:
- Use real details from the CV — do not invent numbers.
- Tags should be lowercase, hyphenated (e.g. generative-ai, leadership, cost-savings).
- Keep each story concise but specific.
- Number stories sequentially starting at 1."""


class CVExtractor:
    def __init__(self) -> None:
        # Use sync Anthropic client — same WSL workaround as claude_client.py
        self.client = Anthropic(api_key=settings.anthropic_api_key)

    def _call_claude_sync(self, system: str, user_message: str) -> str:
        """Blocking Claude call returning full text (non-streaming)."""
        message = self.client.messages.create(
            model=settings.anthropic_model,
            max_tokens=4096,
            system=system,
            messages=[{"role": "user", "content": user_message}],
        )
        return message.content[0].text  # type: ignore[index]

    async def extract_profile(self, cv_text: str) -> dict:
        """Extract structured candidate profile from CV text using Claude."""
        loop = asyncio.get_running_loop()
        user_message = f"Extract the candidate profile from this CV:\n\n{cv_text}"

        raw = await loop.run_in_executor(
            None, self._call_claude_sync, _PROFILE_SYSTEM, user_message
        )

        # Strip any accidental markdown fences Claude may add
        raw = re.sub(r"^```(?:json)?\s*", "", raw.strip())
        raw = re.sub(r"\s*```$", "", raw.strip())

        try:
            return json.loads(raw)
        except json.JSONDecodeError as exc:
            logger.error("Profile JSON parse error: %s\nRaw output: %s", exc, raw[:500])
            raise ValueError(f"Claude returned invalid JSON for profile: {exc}") from exc

    async def extract_star_stories(self, cv_text: str, candidate_name: str = "Candidate") -> str:
        """Generate STAR interview stories from CV text using Claude."""
        loop = asyncio.get_running_loop()
        system = _STORIES_SYSTEM.replace("{candidate_name}", candidate_name)
        user_message = f"Generate STAR stories from this CV:\n\n{cv_text}"

        return await loop.run_in_executor(
            None, self._call_claude_sync, system, user_message
        )


cv_extractor = CVExtractor()
