"""
SQLAlchemy async models for GitScript AI — story/episode domain.

Tables:
    stories          — top-level story container
    branches         — git-style branch per story
    commits          — immutable commit record (7-char short hash)
    episodes         — individual episode content
    review_cache     — cached AI review findings (canonical-conflict checks)
    rewrite_cache    — cached AI rewrite outputs
"""
import uuid
from datetime import datetime

from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.dialects.postgresql import JSON, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.session import Base


def _uuid() -> str:
    return str(uuid.uuid4())


def _now() -> datetime:
    return datetime.utcnow()


# ---------------------------------------------------------------------------
# Story
# ---------------------------------------------------------------------------

class Story(Base):
    __tablename__ = "stories"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=_uuid
    )
    title: Mapped[str] = mapped_column(String(512), nullable=False)
    description: Mapped[str] = mapped_column(Text, default="")
    genre: Mapped[str] = mapped_column(String(100), default="supernatural-thriller")
    total_episodes: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=_now)

    # relationships
    branches: Mapped[list["Branch"]] = relationship(
        "Branch", back_populates="story", cascade="all, delete-orphan", lazy="selectin"
    )
    episodes: Mapped[list["Episode"]] = relationship(
        "Episode", back_populates="story", cascade="all, delete-orphan", lazy="selectin"
    )
    commits: Mapped[list["Commit"]] = relationship(
        "Commit", back_populates="story", cascade="all, delete-orphan", lazy="selectin"
    )


# ---------------------------------------------------------------------------
# Branch
# ---------------------------------------------------------------------------

class Branch(Base):
    __tablename__ = "branches"
    __table_args__ = (
        UniqueConstraint("story_id", "name", name="uq_branch_story_name"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    story_id: Mapped[str] = mapped_column(
        ForeignKey("stories.id", ondelete="CASCADE"), nullable=False, index=True
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    # nullable — a branch with no commits yet has no head
    head_commit_id: Mapped[str | None] = mapped_column(String(36), nullable=True)
    is_default: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=_now)

    story: Mapped["Story"] = relationship("Story", back_populates="branches")
    commits: Mapped[list["Commit"]] = relationship(
        "Commit", back_populates="branch", cascade="all, delete-orphan", lazy="selectin"
    )


# ---------------------------------------------------------------------------
# Commit
# ---------------------------------------------------------------------------

class Commit(Base):
    """Immutable git-style commit record.

    short_hash is 7 hex characters (matches ``git log --short``).
    parent_commit_id is NULL for root commits.
    diff_content stores the unified-diff text between parent and this commit.
    """
    __tablename__ = "commits"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    story_id: Mapped[str] = mapped_column(
        ForeignKey("stories.id", ondelete="CASCADE"), nullable=False, index=True
    )
    branch_id: Mapped[str] = mapped_column(
        ForeignKey("branches.id", ondelete="CASCADE"), nullable=False, index=True
    )
    short_hash: Mapped[str] = mapped_column(String(7), nullable=False, index=True)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    author: Mapped[str] = mapped_column(String(255), nullable=False, default="demo-user")
    parent_commit_id: Mapped[str | None] = mapped_column(String(36), nullable=True)
    diff_content: Mapped[str] = mapped_column(Text, default="")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=_now)

    story: Mapped["Story"] = relationship("Story", back_populates="commits")
    branch: Mapped["Branch"] = relationship("Branch", back_populates="commits")


# ---------------------------------------------------------------------------
# Episode
# ---------------------------------------------------------------------------

class Episode(Base):
    """One episode of the story.

    has_canonical_conflict is set to True when the AI review detects a
    planted inconsistency (e.g., Ep 53 white-serpent transformation vs.
    Eps 14/27/38 establishing the bloodline as extinct).
    """
    __tablename__ = "episodes"
    __table_args__ = (
        UniqueConstraint("story_id", "episode_number", name="uq_episode_story_number"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    story_id: Mapped[str] = mapped_column(
        ForeignKey("stories.id", ondelete="CASCADE"), nullable=False, index=True
    )
    episode_number: Mapped[int] = mapped_column(Integer, nullable=False)
    title: Mapped[str] = mapped_column(String(512), nullable=False)
    content: Mapped[str] = mapped_column(Text, default="")
    word_count: Mapped[int] = mapped_column(Integer, default=0)
    has_canonical_conflict: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(DateTime, default=_now)

    story: Mapped["Story"] = relationship("Story", back_populates="episodes")
    review_caches: Mapped[list["ReviewCache"]] = relationship(
        "ReviewCache", back_populates="episode", cascade="all, delete-orphan"
    )
    rewrite_caches: Mapped[list["RewriteCache"]] = relationship(
        "RewriteCache", back_populates="episode", cascade="all, delete-orphan"
    )


# ---------------------------------------------------------------------------
# ReviewCache
# ---------------------------------------------------------------------------

class ReviewCache(Base):
    """Caches AI-generated canonical-conflict review findings for an episode.

    findings_json stores a list of FindingItem dicts (see schemas/story.py).
    is_cached=True means the response was served from this table (not OpenAI).
    """
    __tablename__ = "review_cache"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    episode_id: Mapped[str] = mapped_column(
        ForeignKey("episodes.id", ondelete="CASCADE"), nullable=False, index=True
    )
    findings_json: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    is_cached: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=_now)

    episode: Mapped["Episode"] = relationship("Episode", back_populates="review_caches")


# ---------------------------------------------------------------------------
# RewriteCache
# ---------------------------------------------------------------------------

class RewriteCache(Base):
    """Caches AI rewrite outputs to avoid repeated OpenAI round-trips.

    context_text is the surrounding episode context supplied at rewrite time
    so cache hits are exact — same (original_text, context_text) pair.
    """
    __tablename__ = "rewrite_cache"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    episode_id: Mapped[str] = mapped_column(
        ForeignKey("episodes.id", ondelete="CASCADE"), nullable=False, index=True
    )
    original_text: Mapped[str] = mapped_column(Text, nullable=False)
    rewritten_text: Mapped[str] = mapped_column(Text, nullable=False)
    context_text: Mapped[str] = mapped_column(Text, default="")
    is_cached: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    episode: Mapped["Episode"] = relationship("Episode", back_populates="rewrite_caches")
