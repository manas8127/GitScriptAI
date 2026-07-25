from pydantic import BaseModel
from typing import Optional, List


class PlotHoleIssue(BaseModel):
    id: str
    severity: str  # low|medium|high
    description: str
    line_range: List[int]
    cited_episodes: List[str]
    suggested_fix: Optional[str] = None


class RetconWarning(BaseModel):
    id: str
    description: str
    conflicting_episode_id: str
    conflicting_episode_number: int
    line_range: List[int]


class CharacterIssue(BaseModel):
    id: str
    character_name: str
    issue: str
    line_range: List[int]
    evidence: str


class DialogueSuggestion(BaseModel):
    id: str
    original_text: str
    suggested_text: str
    reason: str
    line_range: List[int]


class AIReviewResult(BaseModel):
    id: str
    script_id: str
    status: str  # running|complete|failed
    plot_holes: List[PlotHoleIssue] = []
    retcon_warnings: List[RetconWarning] = []
    character_inconsistencies: List[CharacterIssue] = []
    dialogue_suggestions: List[DialogueSuggestion] = []
    overall_score: int = 0
    summary: str = ""


class EpisodeCitation(BaseModel):
    episode_id: str
    episode_number: int
    excerpt_text: str
    relevance: str


class AgentSuggestion(BaseModel):
    id: str
    text: str
    confidence: float
    line_range: Optional[List[int]] = None


class AgentResponse(BaseModel):
    agent_type: str
    message: str
    suggestions: List[AgentSuggestion] = []
    citations: List[EpisodeCitation] = []


class AgentChatRequest(BaseModel):
    message: str
    script_id: Optional[str] = None


class GraphNode(BaseModel):
    id: str
    type: str
    label: str
    data: dict
    x: Optional[float] = None
    y: Optional[float] = None


class GraphEdge(BaseModel):
    id: str
    source: str
    target: str
    label: str
    weight: Optional[float] = None


class StoryGraph(BaseModel):
    project_id: str
    nodes: List[GraphNode]
    edges: List[GraphEdge]


class GenerationRequest(BaseModel):
    script_id: str
    generation_type: str  # audio_preview|storyboard|thumbnail|voice_cast
    voice_mapping: Optional[dict] = None
    style: Optional[str] = None


class GenerationJob(BaseModel):
    id: str
    script_id: str
    project_id: str
    generation_type: str
    status: str  # queued|processing|complete|failed
    audio_url: Optional[str] = None
    image_urls: Optional[List[str]] = None
    thumbnail_url: Optional[str] = None
