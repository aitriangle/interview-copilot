"""
qdrant_client.py
----------------
Shared Qdrant client singleton.

Local embedded Qdrant (path mode) only allows ONE AsyncQdrantClient instance
per storage directory. This module ensures both rag_service and cache_service
share the same client instead of each creating their own.
"""

from app.core.config import settings

_qdrant_client = None


def get_qdrant_client():
    global _qdrant_client
    if _qdrant_client is None:
        _qdrant_client = settings.create_qdrant_client()
    return _qdrant_client
