"""
Pydantic v2 schemas for GitScript AI — all request/response models.

Covers:
    Story, Branch, Commit, Episode
    Review (canonical-conflict findings)
    Rewrite
    Character + Relationship graph
    Semantic search
    Merge result
    Localization
"""
from __future__ import annotations

from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, Field, field_validator


# ===========================================================================
# Story
# ===========================================================================

class StoryCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=512)
    description: str = Field(default="")
    genre: str = Field(default="supernatural-thriller", max_length=100)
    total_episodes: int = Field(default=0, ge=0)


class StoryResponse(BaseModel):
    id: str
    title: str
    description: str
    genre: str
    total_episodes: int
    created_at: datetime

    model_config = {"from_attributes": True}


# ===========================================================================
# Branch
# ===========================================================================

class BranchCreate(BaseModel):
    story_id: str
    name: str = Field(..., min_length=1, max_length=255)
    is_default: bool = False


class BranchResponse(BaseModel):
    id: str
    story_id: str
    name: str
    head_commit_id: str | None
    is_default: bool
    created_at: datetime

    model_config = {"from_attributes": True}


# ===========================================================================
# Commit
# ===========================================================================

class CommitCreate(BaseModel):
    story_id: str
    branch_id: str
    message: str = Field(..., min_length=1)
    author: str = Field(default="demo-user", max_length=255)
    parent_commit_id: str | None = None
    diff_content: str = Field(default="")

    @field_validator("message")
    @classmethod
    def message_not_blank(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("Commit message must not be blank.")
        return v


class CommitResponse(BaseModel):
    id: str
    story_id: str
    branch_id: str
    short_hash: str
    message: str
    author: str
    parent_commit_id: str | None
    diff_content: str
    created_at: datetime

    model_config = {"from_attributes": True}


# ===========================================================================
# Episode
# ===========================================================================

class EpisodeCreate(BaseModel):
    story_id: str
    episode_number: int = Field(..., ge=1)
    title: str = Field(..., min_length=1, max_length=512)
    content: str = Field(default="")
    word_count: int = Field(default=0, ge=0)
    has_canonical_conflict: bool = False


class EpisodeResponse(BaseModel):
    id: str
    story_id: str
    episode_number: int
    title: str
    content: str
    word_count: int
    has_canonical_conflict: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class EpisodeIndexResponse(BaseModel):
    """Slim episode listing — omits content for performance."""
    id: str
    episode_number: int
    title: str
    word_count: int

    model_config = {"from_attributes": True}


# ===========================================================================
# Review — canonical-conflict findings
# ===========================================================================

class FindingItem(BaseModel):
    """A single canonical-conflict finding returned by the AI reviewer.

    Attributes
    ----------
    severity:
        ``"critical"`` — story-breaking contradiction (e.g. character
        declared dead reappears without explanation).
        ``"warning"``  — possible inconsistency worth human review.
        ``"info"``     — stylistic observation, not a hard conflict.
    type:
        Short classifier: ``"canonical_conflict"``, ``"continuity_error"``,
        ``"character_inconsistency"``, ``"timeline_gap"``, etc.
    description:
        Human-readable explanation of the finding.
    line_start / line_end:
        1-indexed line range within the episode content where the
        conflicting passage begins and ends.
    quote:
        Verbatim excerpt from the episode that triggered the finding.
    """
    severity: Literal["critical", "warning", "info"]
    type: str = Field(..., min_length=1)
    description: str = Field(..., min_length=1)
    line_start: int = Field(..., ge=1)
    line_end: int = Field(..., ge=1)
    quote: str = Field(default="")


class ReviewResponse(BaseModel):
    episode_id: str
    findings: list[FindingItem]
    cached: bool = False


# ===========================================================================
# Rewrite
# ===========================================================================

class RewriteRequest(BaseModel):
    """Request body for the AI rewrite endpoint.

    Attributes
    ----------
    text:
        The passage to rewrite (typically a single scene or dialogue block).
    context:
        Surrounding story context injected into the system prompt so the
        rewrite stays tonally consistent with the rest of the episode.
    episode_id:
        UUID of the episode — used as the cache key alongside ``text``
        and ``context``.
    """
    text: str = Field(..., min_length=1)
    context: str = Field(default="")
    episode_id: str


class RewriteResponse(BaseModel):
    original: str
    rewritten: str
    cached: bool = False


# ===========================================================================
# Character
# ===========================================================================

class RelationshipBrief(BaseModel):
    """Compact edge representation nested inside CharacterResponse."""
    other_character_id: str
    other_character_name: str
    relationship_type: str
    evidence_episodes: list[int]


class CharacterResponse(BaseModel):
    """Full character record including portrait and relationship edges.

    ``relationships`` contains outgoing edges (this character as source).
    """
    id: str
    story_id: str
    name: str
    role: str
    bio: str
    traits_json: list[str]
    portrait_url: str | None
    first_appearance_ep: int
    episode_ids: list[str]
    created_at: datetime
    relationships: list[RelationshipBrief] = Field(default_factory=list)

    model_config = {"from_attributes": True}


# ===========================================================================
# Character relationship graph (Cytoscape.js payload)
# ===========================================================================

class GraphNode(BaseModel):
    """A character node for the Cytoscape.js relationship graph.

    Attributes
    ----------
    id:
        Character UUID.
    label:
        Display name.
    portrait_url:
        DALL-E 3 portrait URL — used as the node background image.
    role:
        Character role label (protagonist / antagonist / supporting).
    episode_count:
        Number of episodes in which this character appears — used to
        scale node size in the graph.
    """
    id: str
    label: str
    portrait_url: str | None
    role: str
    episode_count: int = Field(default=0, ge=0)


class GraphEdge(BaseModel):
    """A directed relationship edge for the Cytoscape.js graph."""
    source: str  # Character UUID
    target: str  # Character UUID
    relationship_type: str
    evidence_episodes: list[int] = Field(default_factory=list)


class GraphResponse(BaseModel):
    nodes: list[GraphNode]
    edges: list[GraphEdge]


# ===========================================================================
# Semantic search
# ===========================================================================

class SearchResult(BaseModel):
    """A single semantic search hit.

    Attributes
    ----------
    episode_id:
        UUID of the episode this chunk belongs to.
    episode_number:
        Human-readable episode number for display.
    title:
        Episode title.
    excerpt:
        Raw chunk text.
    similarity_score:
        Cosine similarity in [0, 1]; higher is more similar.
    highlighted_excerpt:
        Chunk text with HTML ``<mark>`` tags wrapping the most relevant
        sentence(s) — used by the frontend search results component.
    """
    episode_id: str
    episode_number: int
    title: str
    excerpt: str
    similarity_score: float = Field(..., ge=0.0, le=1.0)
    highlighted_excerpt: str


class SearchResponse(BaseModel):
    query: str
    results: list[SearchResult]
    cached: bool = False


# ===========================================================================
# Merge result
# ===========================================================================

class MergeResultResponse(BaseModel):
    id: str
    story_id: str
    branch_a: str
    branch_b: str
    merged_content: str
    merge_summary: str
    conflict_count: int
    created_at: datetime

    model_config = {"from_attributes": True}


# ===========================================================================
# Localization
# ===========================================================================

class LocalizationScene(BaseModel):
    """A single translated dialogue line within an episode scene.

    Attributes
    ----------
    scene_number:
        Integer ordering of this scene within the episode.
    speaker:
        Character name or ``"NARRATOR"``.
    dialogue_original:
        Source text (English).
    dialogue_translated:
        Translated text in the requested language.
    audio_url:
        Presigned URL to the TTS-1-HD audio clip (None until generated).
    """
    scene_number: int = Field(..., ge=1)
    speaker: str
    dialogue_original: str
    dialogue_translated: str
    audio_url: str | None = None


class LocalizationResponse(BaseModel):
    """Full localization payload for one episode in one language.

    ``scenes`` is ordered by ``scene_number`` ascending.
    """
    episode_id: int  # episode_number (integer)
    language: str = Field(..., min_length=2, max_length=5)
    scenes: list[LocalizationScene]
