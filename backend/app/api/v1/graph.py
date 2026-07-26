"""
Knowledge graph for TENET — Christopher Nolan's temporal spy thriller.
Characters, relationships, and timeline threading for the demo.
"""

from fastapi import APIRouter, HTTPException
from typing import Any

router = APIRouter(prefix="/graph", tags=["graph"])

# ---------------------------------------------------------------------------
# Character catalogue — Tenet
# ---------------------------------------------------------------------------

_CHARACTERS: dict[str, dict[str, Any]] = {
    "protagonist": {
        "id": "protagonist",
        "label": "The Protagonist",
        "portrait_url": "/assets/portraits/protagonist.png",
        "role": "protagonist",
        "episode_count": 89,
        "description": (
            "A CIA operative recruited into Tenet after a Kiev opera mission. "
            "His real name is never revealed. He operates on pure instinct, "
            "learning to navigate inverted time while racing to prevent World War III."
        ),
        "aliases": ["The American", "SWAT Leader"],
        "faction": "Tenet",
        "timeline": "forward",
    },
    "neil": {
        "id": "neil",
        "label": "Neil",
        "portrait_url": "/assets/portraits/neil.png",
        "role": "ally",
        "episode_count": 67,
        "description": (
            "The Protagonist's British partner — witty, composed, seemingly unflappable. "
            "His real name and origins remain opaque throughout. He is revealed at the end "
            "to have been moving backwards through the story from the very beginning."
        ),
        "aliases": ["The Brit"],
        "faction": "Tenet",
        "timeline": "inverted",
    },
    "kat": {
        "id": "kat",
        "label": "Katherine 'Kat' Barton",
        "portrait_url": "/assets/portraits/kat.png",
        "role": "ally",
        "episode_count": 52,
        "description": (
            "Sator's estranged wife, trapped in a gilded cage by her husband's "
            "blackmail over a forged Goya painting. A former art appraiser who "
            "becomes central to the Protagonist's mission against Sator."
        ),
        "aliases": ["Mrs. Sator"],
        "faction": "Civilian",
        "timeline": "forward",
    },
    "sator": {
        "id": "sator",
        "label": "Andrei Sator",
        "portrait_url": "/assets/portraits/sator.png",
        "role": "antagonist",
        "episode_count": 48,
        "description": (
            "A Russian oligarch and arms dealer receiving instructions from "
            "the future. He is assembling the Algorithm — a weapon capable of "
            "reversing entropy across the entire world, ending all human life. "
            "Terminally ill and nihilistic."
        ),
        "aliases": ["The Oligarch", "Sator Square"],
        "faction": "Future Adversary",
        "timeline": "inverted",
    },
    "fay": {
        "id": "fay",
        "label": "Fay",
        "portrait_url": "/assets/portraits/fay.png",
        "role": "handler",
        "episode_count": 18,
        "description": (
            "The CIA contact who recruits the Protagonist into Tenet after the "
            "Kiev mission. Calm, precise, reveals very little. "
            "Delivers the phrase that opens every door."
        ),
        "aliases": ["CIA Handler"],
        "faction": "CIA / Tenet",
        "timeline": "forward",
    },
    "barbara": {
        "id": "barbara",
        "label": "Barbara",
        "portrait_url": "/assets/portraits/barbara.png",
        "role": "scientist",
        "episode_count": 14,
        "description": (
            "A physicist who introduces the Protagonist to inverted entropy — "
            "the central science of the film. She demonstrates bullets that "
            "'un-fire' and explains the Turnstile technology."
        ),
        "aliases": ["The Physicist"],
        "faction": "Tenet",
        "timeline": "forward",
    },
    "priya": {
        "id": "priya",
        "label": "Priya Singh",
        "portrait_url": "/assets/portraits/priya.png",
        "role": "ally",
        "episode_count": 22,
        "description": (
            "A Mumbai arms dealer and secret Tenet operative who helps the "
            "Protagonist understand the Algorithm and Sator's network. "
            "Her loyalties are more complex than they appear."
        ),
        "aliases": ["The Mumbai Contact"],
        "faction": "Tenet",
        "timeline": "forward",
    },
    "wheeler": {
        "id": "wheeler",
        "label": "Wheeler",
        "portrait_url": "/assets/portraits/wheeler.png",
        "role": "field_commander",
        "episode_count": 19,
        "description": (
            "Tenet's field operations commander. Coordinates the Temporal "
            "Pincer Movement at the Stalsk-12 climax — leading the Red team "
            "through the battle in forward time."
        ),
        "aliases": ["Red Team Commander"],
        "faction": "Tenet",
        "timeline": "forward",
    },
    "volkov": {
        "id": "volkov",
        "label": "Volkov",
        "portrait_url": "/assets/portraits/volkov.png",
        "role": "enforcer",
        "episode_count": 16,
        "description": (
            "Sator's primary enforcer. Deadly, loyal, and operating both in "
            "forward and inverted time to protect Sator's interests. "
            "Present at the Freeport heist."
        ),
        "aliases": ["Sator's Man"],
        "faction": "Future Adversary",
        "timeline": "inverted",
    },
    "mahir": {
        "id": "mahir",
        "label": "Mahir",
        "portrait_url": "/assets/portraits/mahir.png",
        "role": "ally",
        "episode_count": 12,
        "description": (
            "A Tenet operative and shooter positioned at the Tallin car chase. "
            "Assists in the extraction of Kat during the inverted pursuit."
        ),
        "aliases": ["The Shooter"],
        "faction": "Tenet",
        "timeline": "forward",
    },
}

# ---------------------------------------------------------------------------
# Relationship edges
# ---------------------------------------------------------------------------

_EDGES = [
    # Core operational relationships
    {"id": "e01", "source": "protagonist", "target": "neil",    "label": "partners with",          "color": "#00d4ff"},
    {"id": "e02", "source": "protagonist", "target": "kat",     "label": "protects",                "color": "#00c48c"},
    {"id": "e03", "source": "protagonist", "target": "sator",   "label": "hunts",                   "color": "#ff4d6d"},
    {"id": "e04", "source": "protagonist", "target": "fay",     "label": "recruited by",            "color": "#8888aa"},
    {"id": "e05", "source": "protagonist", "target": "barbara", "label": "briefed by",              "color": "#8888aa"},
    {"id": "e06", "source": "protagonist", "target": "priya",   "label": "works with",              "color": "#00c48c"},
    {"id": "e07", "source": "protagonist", "target": "wheeler", "label": "commands with",           "color": "#00d4ff"},
    # Sator's network
    {"id": "e08", "source": "sator",       "target": "kat",     "label": "blackmails",              "color": "#ff4d6d"},
    {"id": "e09", "source": "sator",       "target": "volkov",  "label": "commands",                "color": "#ff4d6d"},
    # Tenet structure
    {"id": "e10", "source": "fay",         "target": "priya",   "label": "coordinates with",        "color": "#8888aa"},
    {"id": "e11", "source": "neil",        "target": "kat",     "label": "monitors",                "color": "#a855f7"},
    {"id": "e12", "source": "neil",        "target": "sator",   "label": "tracks (inverted)",       "color": "#a855f7"},
    # Temporal paradox — THE KEY INCONSISTENCY FOR DEMO
    {"id": "e13", "source": "neil",        "target": "protagonist", "label": "⚠ recruited by (future)", "color": "#f0b429"},
    {"id": "e14", "source": "priya",       "target": "sator",   "label": "supplied arms to",        "color": "#ff4d6d"},
    {"id": "e15", "source": "barbara",     "target": "neil",    "label": "trained (undisclosed)",   "color": "#a855f7"},
    # Operational
    {"id": "e16", "source": "mahir",       "target": "protagonist", "label": "supports",            "color": "#00c48c"},
    {"id": "e17", "source": "mahir",       "target": "kat",     "label": "extracts",                "color": "#00c48c"},
    {"id": "e18", "source": "volkov",      "target": "protagonist", "label": "hunts (inverted)",    "color": "#ff4d6d"},
    {"id": "e19", "source": "wheeler",     "target": "neil",    "label": "Red / Blue pincer",       "color": "#00d4ff"},
    {"id": "e20", "source": "kat",         "target": "sator",   "label": "killed (Amalfi / inverted)", "color": "#f0b429"},
    {"id": "e21", "source": "priya",       "target": "kat",     "label": "targeted for elimination","color": "#ff4d6d"},
    {"id": "e22", "source": "neil",        "target": "volkov",  "label": "eliminated (Stalsk-12)", "color": "#00d4ff"},
    {"id": "e23", "source": "fay",         "target": "protagonist", "label": "debriefed",           "color": "#8888aa"},
    {"id": "e24", "source": "barbara",     "target": "protagonist", "label": "explains inversion",  "color": "#8888aa"},
]

# ---------------------------------------------------------------------------
# Build Cytoscape payload
# ---------------------------------------------------------------------------

def _build_cytoscape():
    nodes = [
        {"data": {**char}} for char in _CHARACTERS.values()
    ]
    edges = [{"data": e} for e in _EDGES]
    return {
        "nodes": nodes,
        "edges": edges,
        "story_id": "tenet",
        "story_title": "TENET",
        "node_count": len(nodes),
        "edge_count": len(edges),
    }


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@router.get("/{story_id}/nodes-edges")
async def get_graph(story_id: str):
    """Return Cytoscape-formatted graph for the Tenet story universe."""
    return _build_cytoscape()


@router.get("/characters/{character_id}")
async def get_character(character_id: str):
    """Return full character detail with relationship splits."""
    char = _CHARACTERS.get(character_id)
    if not char:
        valid = list(_CHARACTERS.keys())
        raise HTTPException(
            status_code=404,
            detail=f"Character '{character_id}' not found. Valid IDs: {valid}",
        )

    outgoing = [
        {**e, "target_label": _CHARACTERS.get(e["target"], {}).get("label", e["target"])}
        for e in _EDGES if e["source"] == character_id
    ]
    incoming = [
        {**e, "source_label": _CHARACTERS.get(e["source"], {}).get("label", e["source"])}
        for e in _EDGES if e["target"] == character_id
    ]

    return {
        **char,
        "relationships_outgoing": outgoing,
        "relationships_incoming": incoming,
        "total_relationships": len(outgoing) + len(incoming),
    }
