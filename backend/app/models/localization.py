"""
SQLAlchemy async models for GitScript AI — localization domain.

Table:
    localizations  — per-scene dialogue translations with optional TTS audio URLs
"""
import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.db.session import Base


def _uuid() -> str:
    return str(uuid.uuid4())


def _now() -> datetime:
    return datetime.utcnow()


# ---------------------------------------------------------------------------
# Localization
# ---------------------------------------------------------------------------

class Localization(Base):
    """One translated dialogue line within an episode scene.

    Attributes
    ----------
    episode_id:
        Integer episode number (not the UUID PK) so rows can be inserted before
        the episodes table is populated — matches the ``episode_number`` column
        on the Episode model.
    language:
        BCP-47 language tag, max 5 chars: ``"hi"`` (Hindi), ``"ta"`` (Tamil),
        ``"te"`` (Telugu), ``"bn"`` (Bengali), ``"mr"`` (Marathi), ``"en"``.
    scene_number:
        Integer scene ordering within the episode.
    speaker:
        Character name or ``"NARRATOR"``.
    dialogue_original:
        Source dialogue text (English).
    dialogue_translated:
        AI-translated text in ``language``.
    audio_url:
        Presigned URL to the TTS-1-HD audio file (nullable until generated).
    """
    __tablename__ = "localizations"
    __table_args__ = (
        UniqueConstraint(
            "episode_id", "language", "scene_number", "speaker",
            name="uq_localization_ep_lang_scene_speaker",
        ),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    # episode_id stores the integer episode_number for lightweight lookup
    episode_id: Mapped[int] = mapped_column(Integer, nullable=False, index=True)
    language: Mapped[str] = mapped_column(String(5), nullable=False, index=True)
    scene_number: Mapped[int] = mapped_column(Integer, nullable=False)
    speaker: Mapped[str] = mapped_column(String(255), nullable=False)
    dialogue_original: Mapped[str] = mapped_column(Text, nullable=False)
    dialogue_translated: Mapped[str] = mapped_column(Text, nullable=False)
    audio_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=_now)
