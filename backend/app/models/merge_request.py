import uuid
from datetime import datetime
from sqlalchemy import String, DateTime, ForeignKey, Text, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.session import Base


class MergeRequest(Base):
    __tablename__ = "merge_requests"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    project_id: Mapped[str] = mapped_column(ForeignKey("projects.id"), nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(512), nullable=False)
    description: Mapped[str] = mapped_column(Text, default="")
    source_branch_id: Mapped[str] = mapped_column(ForeignKey("branches.id"), nullable=False)
    target_branch_id: Mapped[str] = mapped_column(ForeignKey("branches.id"), nullable=False)
    author_id: Mapped[str] = mapped_column(ForeignKey("users.id"), nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="open")  # open|merged|closed|draft
    ai_review_json: Mapped[str | None] = mapped_column(Text, nullable=True)  # serialized AIReviewResult
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    merged_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)

    comments: Mapped[list["MRComment"]] = relationship(
        "MRComment", back_populates="merge_request", lazy="selectin"
    )


class MRComment(Base):
    __tablename__ = "mr_comments"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    merge_request_id: Mapped[str] = mapped_column(ForeignKey("merge_requests.id"), nullable=False, index=True)
    author_id: Mapped[str] = mapped_column(ForeignKey("users.id"), nullable=False)
    body: Mapped[str] = mapped_column(Text, nullable=False)
    line_ref: Mapped[str | None] = mapped_column(String(255), nullable=True)
    is_resolved: Mapped[bool] = mapped_column(default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    merge_request: Mapped["MergeRequest"] = relationship("MergeRequest", back_populates="comments")
