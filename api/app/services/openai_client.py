import asyncio
import logging
from typing import AsyncGenerator

from openai import OpenAI

from app.core.config import settings

logger = logging.getLogger(__name__)


class OpenAIClient:
    def __init__(self) -> None:
        # Use sync client — WSL async networking (anyio/httpx) cannot reach
        # external hosts; sync httpx works fine and is run via a thread pool.
        self.client = OpenAI(api_key=settings.openai_api_key)

    async def stream_response(
        self,
        system_prompt: str,
        user_message: str,
    ) -> AsyncGenerator[str, None]:
        """Stream tokens from OpenAI, running the sync SDK in a thread pool."""
        loop = asyncio.get_running_loop()
        queue: asyncio.Queue[str | BaseException | None] = asyncio.Queue()

        def _run_stream() -> None:
            try:
                stream = self.client.chat.completions.create(
                    model=settings.openai_model,
                    max_tokens=settings.openai_max_tokens,
                    stream=True,
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_message},
                    ],
                )
                for chunk in stream:
                    delta = chunk.choices[0].delta.content
                    if delta:
                        loop.call_soon_threadsafe(queue.put_nowait, delta)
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


openai_client = OpenAIClient()
