"""
SQLAlchemy async models for GitScript AI — semantic search domain.

Tables:
    episode_chunks  — fixed-size text chunks of episode content with pgvector embeddings
    search_cache    — query-level cache keyed by SHA-256 hash of the query text
"""
import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Index, Integer, String, Text
from sqlalchemy.dialects.postgresql import JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship

from pgvector.sqlalchemy import Vector

from app.db.session import Base


def _uuid() -> str:
    return str(uuid.uuid4())


def _now() -> datetime:
    return datetime.utcnow()


# ---------------------------------------------------------------------------
# EpisodeChunk
# ---------------------------------------------------------------------------

class EpisodeChunk(Base):
    """A fixed-size text chunk extracted from an episode for vector search.

    Attributes
    ----------
    chunk_index:
        Zero-based position of this chunk within its episode.
    chunk_text:
        The raw text for this chunk (typically 300-500 tokens).
    scene_reference:
        Human-readable scene label extracted during chunking,
        e.g. ``"Scene 3 — Forest confrontation"``.
    embedding:
        1 536-dimensional float vector produced by ``text-embedding-3-small``.
        NULL until the embedding job has processed this chunk.
    """
    __tablename__ = "episode_chunks"
    __table_args__ = (
        # HNSW index for fast approximate nearest-neighbour search
        Index(
            "ix_episode_chunks_embedding_hnsw",
            "embedding",
            postgresql_using="hnsw",
            postgresql_with={"m": 16, "ef_construction": 64},
            postgresql_ops={"embedding": "vector_cosine_ops"},
        ),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    episode_id: Mapped[str] = mapped_column(
        ForeignKey("episodes.id", ondelete="CASCADE"), nullable=False, index=True
    )
    chunk_index: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    chunk_text: Mapped[str] = mapped_column(Text, nullable=False)
    scene_reference: Mapped[str] = mapped_column(String(512), default="")
    # Vector(1536) matches text-embedding-3-small output dimension
    embedding: Mapped[list[float] | None] = mapped_column(
        Vector(1536), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(DateTime, default=_now)


# ---------------------------------------------------------------------------
# SearchCache
# ---------------------------------------------------------------------------

class SearchCache(Base):
    """Caches semantic search results by a hash of the query text.

    Using a SHA-256 hex digest (``query_hash``) as the lookup key avoids
    full-text comparison and keeps index size small.

    ``results_json`` stores a list of SearchResult dicts (see schemas/story.py).
    """
    __tablename__ = "search_cache"
    __table_args__ = (
        Index("ix_search_cache_query_hash", "query_hash"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    query_text: Mapped[str] = mapped_column(Text, nullable=False)
    query_hash: Mapped[str] = mapped_column(
        String(64), nullable=False, index=True
    )  # SHA-256 hex digest of query_text
    results_json: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=_now)
