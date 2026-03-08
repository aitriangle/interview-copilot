from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    # ── Claude API ────────────────────────────────────────────────
    anthropic_api_key: str
    anthropic_model: str = "claude-sonnet-4-20250514"
    anthropic_max_tokens: int = 4096

    # ── OpenAI API ────────────────────────────────────────────────
    openai_api_key: str = ""
    openai_model: str = "gpt-4o"
    openai_max_tokens: int = 4096

    # ── Vector DB (Qdrant) ────────────────────────────────────────
    # Local mode (default, no server needed): set QDRANT_LOCAL_PATH to a directory path
    # Server mode: leave QDRANT_LOCAL_PATH empty and set QDRANT_URL
    qdrant_local_path: str = "./data/qdrant_db"  # set to "" to use server mode
    qdrant_url: str = "http://localhost:6333"     # used only when qdrant_local_path is empty
    qdrant_api_key: str = ""
    qdrant_collection_name: str = "candidate_documents"

    # ── Embeddings (fastembed — local, no API key) ────────────────
    # fastembed downloads the model on first use (~50 MB, cached in ~/.cache/fastembed)
    embedding_model: str = "BAAI/bge-small-en-v1.5"
    embedding_dimensions: int = 384

    # ── Auth & database ───────────────────────────────────────────
    jwt_secret_key: str = "change-me-in-production-use-a-long-random-string"
    jwt_expire_minutes: int = 60 * 24 * 7  # 7 days
    database_url: str = "sqlite+aiosqlite:///./data/app.db"

    # ── App config ────────────────────────────────────────────────
    app_env: str = "development"
    cors_origins: str = "http://localhost:3000"
    log_level: str = "INFO"
    ws_heartbeat_interval: int = 30

    # ── Document processing ───────────────────────────────────────
    max_upload_size_mb: int = 10
    chunk_size_tokens: int = 500
    chunk_overlap_tokens: int = 50
    rag_top_k: int = 5

    # ── Cache ─────────────────────────────────────────────────────
    cache_similarity_threshold: float = 0.80

    @property
    def cors_origins_list(self) -> List[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    def create_qdrant_client(self):  # type: ignore[return]
        """
        Return an AsyncQdrantClient.
        - Local file mode (default): no server needed, data stored on disk.
        - Server mode: connect to QDRANT_URL (requires running Qdrant instance).
        """
        from qdrant_client import AsyncQdrantClient

        if self.qdrant_local_path:
            return AsyncQdrantClient(path=self.qdrant_local_path)
        return AsyncQdrantClient(
            url=self.qdrant_url,
            api_key=self.qdrant_api_key or None,
        )


settings = Settings()
