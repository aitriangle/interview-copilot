import asyncio
import logging
from typing import AsyncGenerator

from anthropic import Anthropic

from app.core.config import settings

logger = logging.getLogger(__name__)


class ClaudeClient:
    def __init__(self) -> None:
        # Use sync client — WSL async networking (anyio/httpx) cannot reach
        # external hosts; sync httpx works fine and is run via a thread pool.
        self.client = Anthropic(api_key=settings.anthropic_api_key)

    async def stream_response(
        self,
        system_prompt: str,
        user_message: str,
    ) -> AsyncGenerator[str, None]:
        """Stream tokens from Claude, running the sync SDK in a thread pool."""
        loop = asyncio.get_running_loop()
        queue: asyncio.Queue[str | BaseException | None] = asyncio.Queue()

        def _run_stream() -> None:
            try:
                with self.client.messages.stream(
                    model=settings.anthropic_model,
                    max_tokens=settings.anthropic_max_tokens,
                    system=system_prompt,
                    messages=[{"role": "user", "content": user_message}],
                ) as stream:
                    for text in stream.text_stream:
                        loop.call_soon_threadsafe(queue.put_nowait, text)
                loop.call_soon_threadsafe(queue.put_nowait, None)
            except Exception as exc:
                loop.call_soon_threadsafe(queue.put_nowait, exc)

        loop.run_in_executor(None, _run_stream)

        while True:
            item = await queue.get()
            if item is None:
                break
            if isinstance(item, BaseException):
                raise item
            yield item


claude_client = ClaudeClient()
