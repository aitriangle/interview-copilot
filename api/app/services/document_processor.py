import io
import logging
from pathlib import Path
from typing import List

import tiktoken

from app.core.config import settings

logger = logging.getLogger(__name__)

_SUPPORTED_EXTENSIONS = {".pdf", ".docx", ".doc", ".txt", ".md"}


class DocumentProcessor:
    def __init__(self) -> None:
        self.encoder = tiktoken.get_encoding("cl100k_base")

    def extract_text(self, content: bytes, filename: str) -> str:
        """Extract plain text from supported file types."""
        suffix = Path(filename).suffix.lower()
        if suffix not in _SUPPORTED_EXTENSIONS:
            raise ValueError(
                f"Unsupported file type '{suffix}'. "
                f"Supported: {', '.join(_SUPPORTED_EXTENSIONS)}"
            )

        if suffix == ".pdf":
            return self._from_pdf(content)
        if suffix in {".docx", ".doc"}:
            return self._from_docx(content)
        return content.decode("utf-8", errors="replace")

    def _from_pdf(self, content: bytes) -> str:
        try:
            import pypdf

            reader = pypdf.PdfReader(io.BytesIO(content))
            pages = [p.extract_text() or "" for p in reader.pages]
            return "\n\n".join(filter(None, pages))
        except ImportError as exc:
            raise ImportError("pypdf is required for PDF processing") from exc

    def _from_docx(self, content: bytes) -> str:
        try:
            from docx import Document

            doc = Document(io.BytesIO(content))
            paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]
            return "\n\n".join(paragraphs)
        except ImportError as exc:
            raise ImportError("python-docx is required for .docx processing") from exc

    def chunk_text(self, text: str, source: str = "") -> List[dict]:
        """Split text into overlapping token-sized chunks."""
        tokens = self.encoder.encode(text)
        chunk_size = settings.chunk_size_tokens
        overlap = settings.chunk_overlap_tokens
        chunks: List[dict] = []

        start = 0
        while start < len(tokens):
            end = min(start + chunk_size, len(tokens))
            chunk_tokens = tokens[start:end]
            chunks.append(
                {
                    "text": self.encoder.decode(chunk_tokens),
                    "source": source,
                    "chunk_index": len(chunks),
                }
            )
            if end == len(tokens):
                break
            start = end - overlap

        return chunks


document_processor = DocumentProcessor()
