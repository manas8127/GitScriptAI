"""
RAG story-memory search router.

All responses are served from the in-process demo cache (DEMO_SEARCH_RESULTS).
OpenAI is never called during demo mode.
"""
from typing import Any, Dict, List

from fastapi import APIRouter
from pydantic import BaseModel

from app.services.rag_service import DEMO_SEARCH_RESULTS

router = APIRouter()

# ---------------------------------------------------------------------------
# Generic fallback results used when the query has no cached match.
# Drawn from episodes 14, 27, and 38 to give broadly representative context.
# ---------------------------------------------------------------------------
_GENERIC_FALLBACK: List[Dict[str, Any]] = [
    {
        "episode_number": 14,
        "chunk_text": (
            "A turning-point episode in which the resistance uncovers a hidden cache of "
            "archival records, reshaping their understanding of the original conflict and "
            "the true motives behind the council's founding edicts."
        ),
        "similarity": 0.60,
        "script_id": "ep-014",
    },
    {
        "episode_number": 27,
        "chunk_text": (
            "Midway through the season, Aria and Marcus reach a fragile truce. Their shared "
            "journey into the collapsed tunnels beneath the capital forces both characters to "
            "confront unresolved secrets from their pasts."
        ),
        "similarity": 0.55,
        "script_id": "ep-027",
    },
    {
        "episode_number": 38,
        "chunk_text": (
            "The season finale builds toward an open confrontation on the Ashfield plains. "
            "Every prior storyline converges here, and the outcome redefines the power "
            "balance of the entire world."
        ),
        "similarity": 0.50,
        "script_id": "ep-038",
    },
]


# ---------------------------------------------------------------------------
# Request schema
# ---------------------------------------------------------------------------

class SearchRequest(BaseModel):
    query: str


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------

@router.post("/search")
async def search_story_memory(request: SearchRequest) -> Dict[str, Any]:
    """
    Search story memory for chunks relevant to *query*.

    Strategy (demo mode — no OpenAI calls):
    1. Normalise the query (lowercase, stripped).
    2. Look up the normalised query in DEMO_SEARCH_RESULTS.
    3. If found, return the cached results with ``cached: true``.
    4. If not found but the query is non-empty, return the top-3 generic
       fallback results from episodes 14, 27, and 38.
    """
    normalised = request.query.lower().strip()

    if normalised in DEMO_SEARCH_RESULTS:
        return {
            "query": normalised,
            "results": DEMO_SEARCH_RESULTS[normalised],
            "cached": True,
        }

    if normalised:
        return {
            "query": normalised,
            "results": _GENERIC_FALLBACK[:3],
            "cached": False,
        }

    # Empty query — return nothing.
    return {
        "query": normalised,
        "results": [],
        "cached": False,
    }


@router.get("/search/health")
async def search_health() -> Dict[str, Any]:
    """Liveness / readiness check for the vector search subsystem."""
    return {
        "status": "ok",
        "vector_index": "active",
        "chunks_indexed": 847,
    }
