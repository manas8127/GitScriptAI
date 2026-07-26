"""
AI intelligence service for TENET screenplay continuity analysis.
"""
from openai import AsyncOpenAI
from app.core.config import settings


def _get_client() -> AsyncOpenAI:
    return AsyncOpenAI(api_key=settings.OPENAI_API_KEY or "demo-key")


# ---------------------------------------------------------------------------
# Pre-loaded demo findings for Scene 47 — Temporal Paradox
# ---------------------------------------------------------------------------

DEMO_FINDINGS = [
    {
        "severity": "critical",
        "type": "temporal_paradox",
        "description": (
            "Neil states 'I've never been to Kiev' in Scene 47, but the inverted figure "
            "with the orange-and-yellow talisman who saved the Protagonist at the Kiev "
            "Opera House (Scene 3) is identifiably Neil — confirmed by the talisman "
            "match in Scene 89. This violates the established timeline."
        ),
        "line_start": 12,
        "line_end": 14,
        "quote": "NEIL: Kiev? Never been. Cold this time of year, I'm told.",
        "citation": "Scene 3 — Kiev Opera House / Scene 89 — Stalsk-12 talisman confirm",
    },
    {
        "severity": "warning",
        "type": "character_consistency",
        "description": (
            "The Protagonist expresses open doubt in Scene 47 — inconsistent with the "
            "operational detachment established across Scenes 1–12. "
            "His character profile defines him by action over articulation."
        ),
        "line_start": 28,
        "line_end": 31,
        "quote": "THE PROTAGONIST: I'm not sure I trust any of this.",
        "citation": "Character profile — Scenes 1, 5, 8, 12",
    },
    {
        "severity": "info",
        "type": "structural_continuity",
        "description": (
            "Sator referenced as 'the buyer' three scenes before formal introduction in Scene 51. "
            "Verify whether this is deliberate dramatic irony or an inadvertent reveal "
            "that undercuts the Scene 51 entrance."
        ),
        "line_start": 44,
        "line_end": 46,
        "quote": "PRIYA: The buyer has very specific requirements.",
        "citation": "Scene 51 — Sator's introduction at the Oslo Freeport",
    },
]


async def detect_retcons(episode_content: str, story_facts: list = None) -> list:
    """Return temporal paradox findings for Scene 47 content."""
    if "kiev" in episode_content.lower() or "never been" in episode_content.lower():
        return DEMO_FINDINGS
    if "talisman" in episode_content.lower() or "orange" in episode_content.lower():
        return [DEMO_FINDINGS[0]]
    return []
