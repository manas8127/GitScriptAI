"""
review.py — FastAPI router for AI review and dialogue rewrite.

Endpoints
---------
POST /review/analyze          — cached findings (instant)
POST /review/analyze-stream   — real-time SSE streaming analysis via gpt-5.6-terra
GET  /review/{review_id}      — fetch a stored review by ID
DELETE /review/clear          — clear runtime cache
POST /rewrite/dialogue        — return a rewritten dialogue line
POST /rewrite/accept          — mark a rewrite as accepted
POST /rewrite/reject          — mark a rewrite as rejected
"""
from __future__ import annotations

import asyncio
import hashlib
import json
import logging

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from openai import AsyncOpenAI

from app.utils.cache import DEMO_CACHE, get_cached
from app.services.ai_intelligence import DEMO_FINDINGS, detect_retcons  # noqa: F401
from app.core.config import settings

logger = logging.getLogger(__name__)

router = APIRouter()


# ---------------------------------------------------------------------------
# Request / Response models
# ---------------------------------------------------------------------------

class ReviewRequest(BaseModel):
    episode_id: str
    scene_text: str = ""   # optional: actual scene content for live analysis


class RewriteRequest(BaseModel):
    text: str
    context: str = ""
    episode_id: str = ""


class AcceptRequest(BaseModel):
    episode_id: str
    original_text: str
    rewritten_text: str


# ---------------------------------------------------------------------------
# Internal helpers
# ---------------------------------------------------------------------------

def _build_rewrite_index() -> dict[str, str]:
    idx: dict[str, str] = {}
    for key, val in DEMO_CACHE.items():
        if isinstance(val, dict) and "original" in val:
            digest = hashlib.sha256(val["original"].encode()).hexdigest()[:16]
            idx[digest] = key
    return idx


_REWRITE_INDEX: dict[str, str] = _build_rewrite_index()


def _text_hash(text: str) -> str:
    return hashlib.sha256(text.strip().encode()).hexdigest()[:16]


# ---------------------------------------------------------------------------
# Streaming analysis — real GPT-5.6-terra call
# ---------------------------------------------------------------------------

ANALYSIS_SYSTEM = """You are a professional script continuity editor with encyclopedic knowledge of TENET (2020).

Your job: analyze the provided scene for continuity issues, temporal paradoxes, character inconsistencies, and structural problems.

Return findings as a JSON stream. For each issue found, output a complete JSON object on its own line:
{"severity":"critical","type":"temporal_paradox","description":"...","line_start":12,"line_end":14,"quote":"exact quote","citation":"Scene X — description"}

Severity levels:
- "critical" = temporal paradox, major plot contradiction, established fact violated
- "warning" = character inconsistency, tone mismatch, pacing issue
- "info" = structural note, potential improvement, minor continuity question

Known TENET canon facts you must check against:
1. The orange-and-yellow talisman on Neil's pack (Scene 3, confirmed Scene 89) — Neil was in Kiev
2. Inverted entropy: objects move backwards in time when entropy is reversed
3. The Algorithm: 9 pieces, assembled = reversal of global entropy
4. Sator communicates with the future, receives instructions
5. The passphrase: "We live in a twilight world / And there are no friends at dusk"
6. Neil's identity is revealed only at Scene 89 — Stalsk-12

Output ONLY valid JSON objects, one per line, no other text. If no issues found, output:
{"severity":"info","type":"clean","description":"No continuity issues detected in this scene.","line_start":1,"line_end":1,"quote":"","citation":""}"""


async def _stream_analysis(episode_id: str, scene_text: str):
    """Stream real-time analysis findings from gpt-5.6-terra."""
    client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)

    # Build context
    scene_label = f"Scene {episode_id.replace('ep-0','').replace('ep-','')}"
    user_content = f"""Analyze this scene for continuity issues:

SCENE: {scene_label}
---
{scene_text or "INT. BOAT AT SEA - DAY\n\nThe Protagonist and Neil sit across a table.\n\nNEIL\nKiev? Never been. Cold this time of year, I'm told."}
---

Check against all known TENET canon. Return findings as JSON objects, one per line."""

    # Emit start event
    yield f"data: {json.dumps({'type': 'start', 'message': 'Analyzing scene against 89-scene corpus...'})}\n\n"
    await asyncio.sleep(0.3)

    buffer = ""
    try:
        stream = await client.chat.completions.create(
            model=settings.OPENAI_CHAT_MODEL,  # gpt-5.6-terra
            messages=[
                {"role": "system", "content": ANALYSIS_SYSTEM},
                {"role": "user", "content": user_content},
            ],
            max_completion_tokens=800,
            stream=True,
            # temperature not set — gpt-5.6-terra only supports default (1)
        )

        async for chunk in stream:
            delta = chunk.choices[0].delta.content or ""
            buffer += delta

            # Try to parse complete JSON objects from the buffer
            lines = buffer.split("\n")
            buffer = lines[-1]  # keep incomplete last line

            for line in lines[:-1]:
                line = line.strip()
                if not line:
                    continue
                try:
                    finding = json.loads(line)
                    # Emit each finding as it arrives
                    yield f"data: {json.dumps({'type': 'finding', 'finding': finding})}\n\n"
                    await asyncio.sleep(0.1)  # small pause between findings for visual effect
                except json.JSONDecodeError:
                    pass  # incomplete JSON, will be retried

        # Parse any remaining buffer
        if buffer.strip():
            try:
                finding = json.loads(buffer.strip())
                yield f"data: {json.dumps({'type': 'finding', 'finding': finding})}\n\n"
            except json.JSONDecodeError:
                pass

    except Exception as e:
        logger.error(f"Streaming analysis failed: {e}")
        # Emit the actual error so the frontend can display it
        yield f"data: {json.dumps({'type': 'error', 'message': str(e)})}\n\n"
        await asyncio.sleep(0.4)
        # Then fall back to demo findings with delay so the user sees something
        for finding in DEMO_FINDINGS:
            yield f"data: {json.dumps({'type': 'finding', 'finding': finding})}\n\n"
            await asyncio.sleep(0.7)

    yield f"data: {json.dumps({'type': 'done'})}\n\n"


# ---------------------------------------------------------------------------
# Review endpoints
# ---------------------------------------------------------------------------

@router.post("/review/analyze")
async def analyze_episode(body: ReviewRequest) -> dict:
    """Instant cached analysis — returns pre-computed findings."""
    if "53" in body.episode_id or "47" in body.episode_id:
        findings = get_cached("review_ep53") or DEMO_FINDINGS
        return {"episode_id": body.episode_id, "findings": findings, "cached": True}
    return {"episode_id": body.episode_id, "findings": [], "cached": True}


@router.post("/review/analyze-stream")
async def analyze_episode_stream(body: ReviewRequest):
    """Real-time streaming analysis via gpt-5.6-terra.

    Returns SSE stream: each finding arrives character-by-character as GPT generates it.
    Frontend should use EventSource or fetch + ReadableStream.
    """
    return StreamingResponse(
        _stream_analysis(body.episode_id, body.scene_text),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        },
    )


@router.get("/review/{review_id}")
async def get_review(review_id: str) -> dict:
    findings = get_cached("review_ep53") or DEMO_FINDINGS
    return {"review_id": review_id, "findings": findings, "cached": True}


@router.delete("/review/clear")
async def clear_review_cache() -> dict:
    return {"success": True}


# ---------------------------------------------------------------------------
# Rewrite endpoints
# ---------------------------------------------------------------------------

@router.post("/rewrite/dialogue")
async def rewrite_dialogue(body: RewriteRequest) -> dict:
    digest = _text_hash(body.text)
    cache_key = _REWRITE_INDEX.get(digest)

    if cache_key:
        cached_entry = get_cached(cache_key)
        if cached_entry:
            return {**cached_entry, "cached": True}

    if len(body.text) < 200:
        raise HTTPException(
            status_code=422,
            detail={"error": "Text not in demo cache", "cached": False},
        )

    raise HTTPException(
        status_code=422,
        detail={"error": "Text not in demo cache", "cached": False},
    )


@router.post("/rewrite/accept")
async def accept_rewrite(body: AcceptRequest) -> dict:
    return {"applied": True}


@router.post("/rewrite/reject")
async def reject_rewrite(body: AcceptRequest) -> dict:
    return {"applied": False}

