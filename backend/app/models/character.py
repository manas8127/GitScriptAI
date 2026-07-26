"""
SQLAlchemy async models for GitScript AI — character domain.

Tables:
    characters              — named characters within a story
    character_relationships — directed edges between characters
"""
import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.dialects.postgresql import JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.session import Base


def _uuid() -> str:
    return str(uuid.uuid4())


def _now() -> datetime:
    return datetime.utcnow()


# ---------------------------------------------------------------------------
# Character
# ---------------------------------------------------------------------------

class Character(Base):
    """A named character that appears in one or more episodes.

    Attributes
    ----------
    traits_json:
        List of trait strings, e.g. ``["cunning", "vengeful", "shape-shifter"]``.
    episode_ids:
        JSON array of episode UUIDs in which this character appears.
    portrait_url:
        DALL-E 3 generated portrait, stored as a URL (nullable until generated).
    first_appearance_ep:
        Episode *number* (not ID) of first appearance — used for graph ordering.
    """
    __tablename__ = "characters"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    story_id: Mapped[str] = mapped_column(
        ForeignKey("stories.id", ondelete="CASCADE"), nullable=False, index=True
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(
        String(100), nullable=False, default="supporting"
    )  # e.g. protagonist, antagonist, supporting
    bio: Mapped[str] = mapped_column(Text, default="")
    traits_json: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    portrait_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    first_appearance_ep: Mapped[int] = mapped_column(Integer, default=1)
    episode_ids: Mapped[list] = mapped_column(
        JSON, default=list, nullable=False
    )  # list of episode UUID strings
    created_at: Mapped[datetime] = mapped_column(DateTime, default=_now)

    # outgoing relationship edges (this character as source)
    outgoing_relationships: Mapped[list["CharacterRelationship"]] = relationship(
        "CharacterRelationship",
        foreign_keys="CharacterRelationship.source_id",
        back_populates="source",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    # incoming relationship edges (this character as target)
    incoming_relationships: Mapped[list["CharacterRelationship"]] = relationship(
        "CharacterRelationship",
        foreign_keys="CharacterRelationship.target_id",
        back_populates="target",
        cascade="all, delete-orphan",
        lazy="selectin",
    )


# ---------------------------------------------------------------------------
# CharacterRelationship
# ---------------------------------------------------------------------------

class CharacterRelationship(Base):
    """Directed relationship edge between two characters.

    Attributes
    ----------
    relationship_type:
        Human-readable label such as ``"rivals"``, ``"allies"``,
        ``"romantic"``, ``"sibling"``, ``"mentor"``.
    evidence_episodes:
        JSON array of episode numbers (ints) that establish this relationship.
    """
    __tablename__ = "character_relationships"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    source_id: Mapped[str] = mapped_column(
        ForeignKey("characters.id", ondelete="CASCADE"), nullable=False, index=True
    )
    target_id: Mapped[str] = mapped_column(
        ForeignKey("characters.id", ondelete="CASCADE"), nullable=False, index=True
    )
    relationship_type: Mapped[str] = mapped_column(String(100), nullable=False)
    evidence_episodes: Mapped[list] = mapped_column(
        JSON, default=list, nullable=False
    )  # list of episode numbers (ints)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=_now)

    source: Mapped["Character"] = relationship(
        "Character",
        foreign_keys=[source_id],
        back_populates="outgoing_relationships",
    )
    target: Mapped["Character"] = relationship(
        "Character",
        foreign_keys=[target_id],
        back_populates="incoming_relationships",
    )
