"""
cache.py — In-memory cache for demo screenplay data.

DEMO_CACHE   : dict[str, Any]
    Populated at module import with all canned responses for the
    "Naagin Ka Badla" demo scenario.

get_cached(key)   -> dict | None
set_cached(key, value) -> None
    Thread-safe wrappers around DEMO_CACHE that also attempt a
    DB lookup/write against the `search_cache` table if available.
"""
from __future__ import annotations

import asyncio
import logging
from copy import deepcopy
from typing import Any

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Pre-loaded demo cache
# ---------------------------------------------------------------------------
# Severity levels mirror the FindingItem schema used by the ai_review router.
DEMO_CACHE: dict[str, Any] = {
    # ------------------------------------------------------------------
    # AI Review — Episode 53 findings
    # ------------------------------------------------------------------
    "review_ep53": [
        {
            "id": "finding-001",
            "severity": "critical",
            "category": "continuity",
            "episode": 53,
            "line_ref": "Scene 4, lines 12-18",
            "title": "White Serpent Transformation Contradicts Established Lore",
            "description": (
                "Episode 53 introduces Vasuki undergoing a white serpent transformation "
                "(the 'Shwet Naag Roop'), but Episodes 14, 27, and 38 explicitly establish "
                "that the white serpent bloodline is extinct — the last white serpent was "
                "killed during the Kurukshetra-era purge described in Episode 14 (flashback). "
                "This is an irreconcilable retcon unless a retro-active explanation is planted "
                "in an earlier episode."
            ),
            "affected_episodes": [14, 27, 38, 53],
            "suggestion": (
                "Either (a) add a retroactive lore beat in Ep 27 or 38 revealing a hidden "
                "surviving white serpent line, or (b) change the transformation in Ep 53 to "
                "a 'golden serpent' form that does not conflict with existing canon."
            ),
            "evidence": [
                {
                    "episode": 14,
                    "quote": "\"Shwet Naag ka vansh khatam ho gaya... hamesha ke liye.\"",
                    "context": "Elder Naagin flashback — white serpent lineage declared extinct",
                },
                {
                    "episode": 27,
                    "quote": "\"Koi Shwet Naag bacha nahin, yeh meri kasam hai.\"",
                    "context": "Vasuki swears on the extinction of the white serpent clan",
                },
                {
                    "episode": 38,
                    "quote": "\"Shwet Naag ka khoon sirf kiwaadaton mein rah gaya.\"",
                    "context": "High Priestess confirms only legends remain of white serpents",
                },
            ],
        },
        {
            "id": "finding-002",
            "severity": "warning",
            "category": "character_consistency",
            "episode": 53,
            "line_ref": "Scene 7, lines 3-9",
            "title": "Vasuki's Motivation Reversal Without Adequate Setup",
            "description": (
                "Vasuki declares loyalty to the Manav clan in Episode 53, which directly "
                "reverses the hatred arc built across Episodes 30-52. There is no bridging "
                "scene or internal monologue that foreshadows this shift."
            ),
            "affected_episodes": [30, 45, 52, 53],
            "suggestion": (
                "Insert a 2-3 line introspective beat in Episode 51 or 52 where Vasuki "
                "begins to question her hatred, providing narrative groundwork for the reversal."
            ),
            "evidence": [
                {
                    "episode": 45,
                    "quote": "\"Main kabhi maafi nahin dungi unhe.\"",
                    "context": "Vasuki vows never to forgive the Manav clan",
                },
            ],
        },
        {
            "id": "finding-003",
            "severity": "info",
            "category": "plot_hole",
            "episode": 53,
            "line_ref": "Scene 2, lines 20-22",
            "title": "The Moon Stone Location Inconsistency",
            "description": (
                "Episode 53 shows the Moon Stone in Vasuki's possession, but Episode 49 "
                "showed it sinking into the Naaglok lake with no retrieval scene."
            ),
            "affected_episodes": [49, 53],
            "suggestion": (
                "Add a brief Scene 1 insert in Episode 53 showing Vasuki diving into the "
                "Naaglok lake and retrieving the Moon Stone, resolving the continuity gap."
            ),
            "evidence": [
                {
                    "episode": 49,
                    "quote": "\"Chandramani ab Naaglok ki gehraiyiyon mein hai.\"",
                    "context": "Moon Stone sinks to the depths of Naaglok lake",
                },
            ],
        },
    ],

    # ------------------------------------------------------------------
    # Rewrite demos — TENET Scene 47
    # ------------------------------------------------------------------
    "rewrite_demo_line_1": {
        "original": "I'm not sure I trust any of this.",
        "rewritten": "Don't ask me to explain it. Don't ask me to believe it. Just tell me what you need me to do.",
        "character": "THE PROTAGONIST",
        "note": "Restores operational detachment. Subtext carries the doubt.",
    },
    "rewrite_demo_line_2": {
        "original": "I am not sure I trust any of this.",
        "rewritten": "Don't ask me to explain it. Don't ask me to believe it. Just tell me what you need me to do.",
        "character": "THE PROTAGONIST",
        "note": "Restores operational detachment. Subtext carries the doubt.",
    },
    "rewrite_demo_line_3": {
        "original": "We need to move fast before they figure out what we took.",
        "rewritten": "Forty minutes. After that it doesn't matter what they know.",
        "character": "NEIL",
        "note": "Neil's economy of speech — never more than the minimum.",
    },
}

# ---------------------------------------------------------------------------
# Runtime cache (populated at startup; can grow at runtime)
# ---------------------------------------------------------------------------
_RUNTIME_CACHE: dict[str, Any] = {}


def get_cached(key: str) -> dict | list | None:
    """
    Look up *key* in the cache.

    Lookup order:
      1. DEMO_CACHE  (pre-loaded demo data — never evicted)
      2. _RUNTIME_CACHE  (set at runtime via set_cached())

    Returns a deep-copy so callers cannot mutate the stored value.
    """
    if key in DEMO_CACHE:
        return deepcopy(DEMO_CACHE[key])
    if key in _RUNTIME_CACHE:
        return deepcopy(_RUNTIME_CACHE[key])
    return None


def set_cached(key: str, value: Any) -> None:
    """
    Store *value* under *key* in the runtime cache.

    Note: DEMO_CACHE entries are never overwritten; only _RUNTIME_CACHE
    is mutated here.
    """
    if key in DEMO_CACHE:
        logger.debug("set_cached: key '%s' exists in DEMO_CACHE — skipping overwrite.", key)
        return
    _RUNTIME_CACHE[key] = deepcopy(value)
    logger.debug("set_cached: stored key '%s' in runtime cache.", key)


async def get_cached_db(key: str, db_session: Any) -> dict | list | None:
    """
    Async variant that checks the in-memory caches first, then falls back
    to the `search_cache` table in the database.

    The `search_cache` table is expected to have columns:
        cache_key  TEXT PRIMARY KEY
        payload    JSONB

    If the table does not exist or the query fails, the error is logged
    and None is returned gracefully.
    """
    # 1. Fast path — in-memory
    result = get_cached(key)
    if result is not None:
        return result

    # 2. DB fallback
    try:
        from sqlalchemy import text  # local import to avoid circular deps

        row = await db_session.execute(
            text("SELECT payload FROM search_cache WHERE cache_key = :k LIMIT 1"),
            {"k": key},
        )
        record = row.fetchone()
        if record:
            payload = record[0]
            # Cache in memory so next call is fast
            set_cached(key, payload)
            return deepcopy(payload)
    except Exception as exc:  # noqa: BLE001
        logger.warning("get_cached_db: DB lookup for key '%s' failed: %s", key, exc)

    return None


async def set_cached_db(key: str, value: Any, db_session: Any) -> None:
    """
    Persist *value* to the runtime cache and, best-effort, to the
    `search_cache` DB table.
    """
    set_cached(key, value)

    try:
        import json
        from sqlalchemy import text  # local import to avoid circular deps

        await db_session.execute(
            text(
                "INSERT INTO search_cache (cache_key, payload) "
                "VALUES (:k, :v) "
                "ON CONFLICT (cache_key) DO UPDATE SET payload = EXCLUDED.payload"
            ),
            {"k": key, "v": json.dumps(value)},
        )
        await db_session.commit()
    except Exception as exc:  # noqa: BLE001
        logger.warning("set_cached_db: DB write for key '%s' failed: %s", key, exc)
