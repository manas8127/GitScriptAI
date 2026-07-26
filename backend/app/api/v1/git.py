"""
FastAPI router for git-style story versioning.
In DEMO_MODE (no DB), returns pre-seeded TENET data directly.

Prefix : /api/git
Tags   : git
"""
from __future__ import annotations

import uuid as _uuid_mod
from typing import Any

from fastapi import APIRouter, Body, Depends, HTTPException
from app.core.config import settings

router = APIRouter()

# ---------------------------------------------------------------------------
# Demo data — TENET screenplay
# ---------------------------------------------------------------------------

DEMO_STORY = {
    "id": "tenet",
    "title": "TENET",
    "description": "A secret agent embarks on a time-bending mission to prevent World War III.",
    "genre": "spy-thriller",
    "total_episodes": 89,
    "created_at": "2024-01-01T00:00:00Z",
}

DEMO_BRANCHES = [
    {"id": "branch-main", "story_id": "tenet", "name": "main", "head_commit_id": "b8f6d90", "is_default": True, "created_at": "2024-01-01T00:00:00Z"},
    {"id": "branch-47", "story_id": "tenet", "name": "scene-47-rewrite", "head_commit_id": "f4a0d67", "is_default": False, "created_at": "2024-02-01T00:00:00Z"},
    {"id": "branch-58", "story_id": "tenet", "name": "scene-58-tallinn", "head_commit_id": "c7d3a90", "is_default": False, "created_at": "2024-02-06T00:00:00Z"},
]

DEMO_COMMITS = [
    {"id": "a3f8c12", "story_id": "tenet", "branch_id": "branch-main", "short_hash": "a3f8c12", "message": "Initial commit: TENET screenplay — Acts I & II", "author": "C. Nolan", "parent_commit_id": None, "diff_content": "+FADE IN:\n+\n+EXT. KYIV OPERA HOUSE - NIGHT\n+\n+Orchestra tuning. High officials in glassed-in boxes.\n+BAM — TERRORISTS with MACHINE GUNS BURST IN...\n", "created_at": "2024-01-10T09:00:00Z"},
    {"id": "b7d3e45", "story_id": "tenet", "branch_id": "branch-main", "short_hash": "b7d3e45", "message": "Scene 3: Kiev talisman — orange and yellow thread", "author": "C. Nolan", "parent_commit_id": "a3f8c12", "diff_content": "+The Figure TURNS — on the pack, a small TALISMAN\n+— a COIN with a hole tied to a zip by ORANGE AND YELLOW THREAD.\n+\n+'TARGET': That wasn't one of us.\n+THE PROTAGONIST: I'll take the help.\n", "created_at": "2024-01-12T11:00:00Z"},
    {"id": "c2a1f89", "story_id": "tenet", "branch_id": "branch-main", "short_hash": "c2a1f89", "message": "Scene 19: Barbara — inverted entropy demonstration", "author": "C. Nolan", "parent_commit_id": "b7d3e45", "diff_content": "+BARBARA\n+It didn't load the gun — it un-fired it.\n+The bullet came out of the wall and into the gun.\n+Inverted entropy.\n", "created_at": "2024-01-15T14:00:00Z"},
    {"id": "d4b2e67", "story_id": "tenet", "branch_id": "branch-main", "short_hash": "d4b2e67", "message": "Scene 47: Neil first contact — boat sequence", "author": "C. Nolan", "parent_commit_id": "c2a1f89", "diff_content": "+INT. BOAT AT SEA - DAY\n+\n+NEIL\n+Kiev? Never been. Cold this time of year, I'm told.\n+\n+THE PROTAGONIST\n+That's not an answer.\n+\n+NEIL\n+No. It isn't.\n", "created_at": "2024-01-18T10:00:00Z"},
    {"id": "e5c3a12", "story_id": "tenet", "branch_id": "branch-main", "short_hash": "e5c3a12", "message": "Scene 55: Sator yacht confrontation — Amalfi", "author": "C. Nolan", "parent_commit_id": "d4b2e67", "diff_content": "+INT. SATOR'S YACHT - DAY\n+\n+SATOR\n+I ordered things from the future once.\n+Now I send things back.\n", "created_at": "2024-01-21T16:00:00Z"},
    {"id": "f6d4b78", "story_id": "tenet", "branch_id": "branch-main", "short_hash": "f6d4b78", "message": "Scene 81: Stalsk-12 briefing — Temporal Pincer Movement", "author": "C. Nolan", "parent_commit_id": "e5c3a12", "diff_content": "+WHEELER\n+The Algorithm is buried in the tunnel complex.\n+We have a fourteen-minute window.\n", "created_at": "2024-01-24T09:00:00Z"},
    {"id": "a7e5c34", "story_id": "tenet", "branch_id": "branch-main", "short_hash": "a7e5c34", "message": "Scene 89: talisman reveal — Neil confirmed as Kiev figure", "author": "C. Nolan", "parent_commit_id": "f6d4b78", "diff_content": "+The Protagonist sees the TALISMAN — orange and yellow thread.\n+THE PROTAGONIST: You were there. In Kiev. At the beginning.\n+NEIL: From the end.\n", "created_at": "2024-01-26T13:00:00Z"},
    {"id": "b8f6d90", "story_id": "tenet", "branch_id": "branch-main", "short_hash": "b8f6d90", "message": "Scene 89 final: Neil's sacrifice at Stalsk-12", "author": "C. Nolan", "parent_commit_id": "a7e5c34", "diff_content": "+THE PROTAGONIST: You don't have to do this.\n+NEIL: I know. But I'm the only one who can.\n+Neil disappears through the gate — into the past.\n", "created_at": "2024-01-28T15:00:00Z"},
    {"id": "c9f1a23", "story_id": "tenet", "branch_id": "branch-47", "short_hash": "c9f1a23", "message": "Rewrite Scene 47: strengthen Neil's deflection", "author": "E. Thomas", "parent_commit_id": None, "diff_content": "-NEIL\n-Kiev? Never been. Cold this time of year, I'm told.\n+NEIL\n+(studied indifference)\n+Cold this time of year.\n", "created_at": "2024-02-01T09:00:00Z"},
    {"id": "d2e8b45", "story_id": "tenet", "branch_id": "branch-47", "short_hash": "d2e8b45", "message": "Scene 47: add Protagonist vulnerability beat", "author": "E. Thomas", "parent_commit_id": "c9f1a23", "diff_content": "+THE PROTAGONIST\n+I'm not sure I trust any of this.\n+NEIL: Nobody does. That's rather the point.\n", "created_at": "2024-02-02T12:00:00Z"},
    {"id": "e3f9c56", "story_id": "tenet", "branch_id": "branch-47", "short_hash": "e3f9c56", "message": "⚠ Flag: Neil / Kiev paradox — Scene 3 vs 47 vs 89", "author": "E. Thomas", "parent_commit_id": "d2e8b45", "diff_content": "+[CONTINUITY NOTE]\n+Neil denies Kiev in Scene 47.\n+Scene 3 talisman + Scene 89 confirm he was present.\n", "created_at": "2024-02-03T17:00:00Z"},
    {"id": "f4a0d67", "story_id": "tenet", "branch_id": "branch-47", "short_hash": "f4a0d67", "message": "Scene 47 rewrite: Protagonist line — operational resolution", "author": "E. Thomas", "parent_commit_id": "e3f9c56", "diff_content": "-THE PROTAGONIST: I'm not sure I trust any of this.\n+THE PROTAGONIST: Don't ask me to explain it.\n+Don't ask me to believe it.\n+Just tell me what you need me to do.\n", "created_at": "2024-02-04T08:00:00Z"},
    {"id": "a5b1e78", "story_id": "tenet", "branch_id": "branch-58", "short_hash": "a5b1e78", "message": "Scene 58: Tallinn — inverted car chase blocking", "author": "H. van Hoytema", "parent_commit_id": None, "diff_content": "+EXT. TALLINN STREETS - DAY\n+Two cars — one forward, one moving in reverse\n+but clearly driven with purpose.\n", "created_at": "2024-02-06T10:00:00Z"},
    {"id": "b6c2f89", "story_id": "tenet", "branch_id": "branch-58", "short_hash": "b6c2f89", "message": "Scene 58: Neil explains temporal mechanics", "author": "H. van Hoytema", "parent_commit_id": "a5b1e78", "diff_content": "+NEIL\n+What's happened, happened. Which is an expression\n+of fate in the mechanics of the world.\n+It's not a philosophy.\n", "created_at": "2024-02-07T14:00:00Z"},
    {"id": "c7d3a90", "story_id": "tenet", "branch_id": "branch-58", "short_hash": "c7d3a90", "message": "Scene 58: tighten inverted impact physics", "author": "H. van Hoytema", "parent_commit_id": "b6c2f89", "diff_content": "+The inverted car RAMS forward — glass shards fly BACK into the window.\n+NEIL: Don't try to understand it. Feel it.\n", "created_at": "2024-02-08T09:00:00Z"},
]

DEMO_EPISODES = [
    {"id": "scene-002", "story_id": "tenet", "episode_number": 2, "title": "Scene 2 — INT. BOX, CONCERT HALL", "word_count": 312, "has_canonical_conflict": False},
    {"id": "scene-003", "story_id": "tenet", "episode_number": 3, "title": "Scene 3 — Kiev Talisman", "word_count": 287, "has_canonical_conflict": False},
    {"id": "scene-019", "story_id": "tenet", "episode_number": 19, "title": "Scene 19 — Barbara: Inverted Entropy", "word_count": 198, "has_canonical_conflict": False},
    {"id": "scene-047", "story_id": "tenet", "episode_number": 47, "title": "Scene 47 — INT. BOAT AT SEA", "word_count": 445, "has_canonical_conflict": True},
    {"id": "scene-055", "story_id": "tenet", "episode_number": 55, "title": "Scene 55 — INT. SATOR'S YACHT", "word_count": 312, "has_canonical_conflict": False},
    {"id": "scene-081", "story_id": "tenet", "episode_number": 81, "title": "Scene 81 — Stalsk-12 Briefing", "word_count": 267, "has_canonical_conflict": False},
    {"id": "scene-089", "story_id": "tenet", "episode_number": 89, "title": "Scene 89 — EXT. STALSK-12 (Final)", "word_count": 389, "has_canonical_conflict": False},
]

# ---------------------------------------------------------------------------
# Helper — try DB first, fall back to demo data
# ---------------------------------------------------------------------------

def _db_available() -> bool:
    return not settings.DEMO_MODE


# ===========================================================================
# Stories
# ===========================================================================

@router.get("/stories")
async def list_stories() -> list[dict]:
    return [DEMO_STORY]


@router.post("/stories", status_code=201)
async def create_story(body: dict[str, Any] = Body(...)) -> dict:
    title = body.get("title", "").strip()
    if not title:
        raise HTTPException(status_code=400, detail="'title' is required.")
    return {**DEMO_STORY, "id": str(_uuid_mod.uuid4()), "title": title}


# ===========================================================================
# Branches
# ===========================================================================

@router.get("/stories/{story_id}/branches")
async def list_branches(story_id: str) -> list[dict]:
    return [b for b in DEMO_BRANCHES if b["story_id"] == story_id or story_id == "tenet"]


@router.post("/stories/{story_id}/branches", status_code=201)
async def create_branch(story_id: str, body: dict[str, Any] = Body(...)) -> dict:
    name = body.get("name", "").strip()
    if not name:
        raise HTTPException(status_code=400, detail="'name' is required.")
    return {"id": str(_uuid_mod.uuid4()), "story_id": story_id, "name": name, "head_commit_id": None, "is_default": False, "created_at": "2024-03-01T00:00:00Z"}


# ===========================================================================
# Commits
# ===========================================================================

@router.get("/stories/{story_id}/branches/{branch_name}/commits")
async def list_commits(story_id: str, branch_name: str) -> list[dict]:
    branch_map = {b["name"]: b["id"] for b in DEMO_BRANCHES}
    branch_id = branch_map.get(branch_name)
    if branch_id:
        commits = [c for c in DEMO_COMMITS if c["branch_id"] == branch_id]
    else:
        commits = [c for c in DEMO_COMMITS if c["branch_id"] == "branch-main"]
    return sorted(commits, key=lambda x: x["created_at"], reverse=True)


@router.get("/commits/{commit_hash}/diff")
async def get_commit_diff(commit_hash: str) -> dict:
    for c in DEMO_COMMITS:
        if c["short_hash"] == commit_hash:
            return c
    raise HTTPException(status_code=404, detail=f"Commit '{commit_hash}' not found.")


@router.post("/commits/{commit_hash}/rollback")
async def rollback_to_commit(commit_hash: str) -> dict:
    for c in DEMO_COMMITS:
        if c["short_hash"] == commit_hash:
            return {"success": True, "new_head": commit_hash}
    raise HTTPException(status_code=404, detail=f"Commit '{commit_hash}' not found.")


# ===========================================================================
# Episodes
# ===========================================================================

@router.get("/stories/{story_id}/episodes")
async def list_episodes(story_id: str) -> list[dict]:
    return DEMO_EPISODES


@router.get("/episodes/{episode_id}")
async def get_episode(episode_id: str) -> dict:
    for ep in DEMO_EPISODES:
        if ep["id"] == episode_id:
            return {**ep, "content": f"TENET — {ep['title']}\n\n[Scene content for {ep['title']}]\n"}
    raise HTTPException(status_code=404, detail=f"Episode '{episode_id}' not found.")



# ---------------------------------------------------------------------------
# Helper
# ---------------------------------------------------------------------------

