"""
SQLAlchemy async models for GitScript AI — branch merge domain.

Table:
    merge_results  — records of AI-assisted two-branch merges
"""
import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.session import Base


def _uuid() -> str:
    return str(uuid.uuid4())


def _now() -> datetime:
    return datetime.utcnow()


# ---------------------------------------------------------------------------
# MergeResult
# ---------------------------------------------------------------------------

class MergeResult(Base):
    """Persisted output of an AI-assisted merge between two story branches.

    Attributes
    ----------
    story_id:
        The story these branches belong to.
    branch_a:
        Name of the first branch (e.g. ``"director-cut"``).
    branch_b:
        Name of the second branch (e.g. ``"writer-draft"``).
    merged_content:
        Full merged episode/script text produced by GPT-4o.
    merge_summary:
        Short AI-generated prose summary describing what changed, e.g.
        "Combined Reena's revised dialogue from branch-a with Arjun's
         backstory expansion from branch-b. Resolved 2 dialogue conflicts."
    conflict_count:
        Number of dialogue/plot conflicts detected and resolved by the AI.
        Zero means a clean merge.
    """
    __tablename__ = "merge_results"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    story_id: Mapped[str] = mapped_column(
        ForeignKey("stories.id", ondelete="CASCADE"), nullable=False, index=True
    )
    branch_a: Mapped[str] = mapped_column(String(255), nullable=False)
    branch_b: Mapped[str] = mapped_column(String(255), nullable=False)
    merged_content: Mapped[str] = mapped_column(Text, default="")
    merge_summary: Mapped[str] = mapped_column(Text, default="")
    conflict_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=_now)
