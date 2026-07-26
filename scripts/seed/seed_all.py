#!/usr/bin/env python3
"""
seed_all.py — Complete runnable seed script for GitScript AI demo database.

Usage:
    python scripts/seed/seed_all.py

Requires:
    pip install asyncpg
    PostgreSQL running at DATABASE_URL with the gitscript database created.
"""
import asyncio
import hashlib
import json
import sys
import uuid
from collections import defaultdict
from datetime import datetime
from pathlib import Path

import asyncpg

# ---------------------------------------------------------------------------
# Allow imports from repo root's data/seed package
# ---------------------------------------------------------------------------
REPO_ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO_ROOT))

from data.seed.episodes_data import EPISODES      # noqa: E402
from data.seed.characters_data import CHARACTERS  # noqa: E402
from data.seed.git_history import COMMITS         # noqa: E402
# git_history.py does not export a BRANCHES list; branches are derived
# from the branch_name field on each COMMIT record.

DATABASE_URL = "postgresql://postgres:postgres@localhost:5432/gitscript"

# ---------------------------------------------------------------------------
# Inline schema — matches backend/app/models/
# ---------------------------------------------------------------------------
SCHEMA_SQL = """
-- pgvector extension needed for episode_chunks; safe if already installed
CREATE EXTENSION IF NOT EXISTS vector;

-- ── stories ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS stories (
    id              VARCHAR(36)  PRIMARY KEY,
    title           VARCHAR(512) NOT NULL,
    description     TEXT         DEFAULT '',
    genre           VARCHAR(100) DEFAULT 'supernatural-thriller',
    total_episodes  INTEGER      DEFAULT 0,
    created_at      TIMESTAMP    DEFAULT NOW()
);

-- ── branches ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS branches (
    id               VARCHAR(36)  PRIMARY KEY,
    story_id         VARCHAR(36)  NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
    name             VARCHAR(255) NOT NULL,
    head_commit_id   VARCHAR(36),
    is_default       BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at       TIMESTAMP    DEFAULT NOW(),
    UNIQUE (story_id, name)
);
CREATE INDEX IF NOT EXISTS ix_branches_story_id ON branches(story_id);

-- ── commits ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS commits (
    id               VARCHAR(36)  PRIMARY KEY,
    story_id         VARCHAR(36)  NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
    branch_id        VARCHAR(36)  NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
    short_hash       VARCHAR(7)   NOT NULL,
    message          TEXT         NOT NULL,
    author           VARCHAR(255) NOT NULL DEFAULT 'demo-user',
    parent_commit_id VARCHAR(36),
    diff_content     TEXT         DEFAULT '',
    created_at       TIMESTAMP    DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS ix_commits_story_id   ON commits(story_id);
CREATE INDEX IF NOT EXISTS ix_commits_branch_id  ON commits(branch_id);
CREATE INDEX IF NOT EXISTS ix_commits_short_hash ON commits(short_hash);

-- ── episodes ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS episodes (
    id                     VARCHAR(36)  PRIMARY KEY,
    story_id               VARCHAR(36)  NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
    episode_number         INTEGER      NOT NULL,
    title                  VARCHAR(512) NOT NULL,
    content                TEXT         DEFAULT '',
    word_count             INTEGER      DEFAULT 0,
    has_canonical_conflict BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at             TIMESTAMP    DEFAULT NOW(),
    UNIQUE (story_id, episode_number)
);
CREATE INDEX IF NOT EXISTS ix_episodes_story_id ON episodes(story_id);

-- ── characters ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS characters (
    id                  VARCHAR(36)  PRIMARY KEY,
    story_id            VARCHAR(36)  NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
    name                VARCHAR(255) NOT NULL,
    role                VARCHAR(100) NOT NULL DEFAULT 'supporting',
    bio                 TEXT         DEFAULT '',
    traits_json         JSONB        NOT NULL DEFAULT '[]',
    portrait_url        TEXT,
    first_appearance_ep INTEGER      DEFAULT 1,
    episode_ids         JSONB        NOT NULL DEFAULT '[]',
    created_at          TIMESTAMP    DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS ix_characters_story_id ON characters(story_id);

-- ── character_relationships ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS character_relationships (
    id                VARCHAR(36)  PRIMARY KEY,
    source_id         VARCHAR(36)  NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
    target_id         VARCHAR(36)  NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
    relationship_type VARCHAR(100) NOT NULL,
    evidence_episodes JSONB        NOT NULL DEFAULT '[]',
    created_at        TIMESTAMP    DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS ix_char_rel_source_id ON character_relationships(source_id);
CREATE INDEX IF NOT EXISTS ix_char_rel_target_id ON character_relationships(target_id);

-- ── episode_chunks ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS episode_chunks (
    id              VARCHAR(36)  PRIMARY KEY,
    episode_id      VARCHAR(36)  NOT NULL REFERENCES episodes(id) ON DELETE CASCADE,
    chunk_index     INTEGER      NOT NULL DEFAULT 0,
    chunk_text      TEXT         NOT NULL,
    scene_reference VARCHAR(512) DEFAULT '',
    embedding       vector(1536),
    created_at      TIMESTAMP    DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS ix_episode_chunks_episode_id ON episode_chunks(episode_id);

-- ── review_cache ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS review_cache (
    id            VARCHAR(36) PRIMARY KEY,
    episode_id    VARCHAR(36) NOT NULL REFERENCES episodes(id) ON DELETE CASCADE,
    findings_json JSONB       NOT NULL DEFAULT '[]',
    is_cached     BOOLEAN     NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMP   DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS ix_review_cache_episode_id ON review_cache(episode_id);

-- ── rewrite_cache ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS rewrite_cache (
    id             VARCHAR(36) PRIMARY KEY,
    episode_id     VARCHAR(36) NOT NULL REFERENCES episodes(id) ON DELETE CASCADE,
    original_text  TEXT        NOT NULL,
    rewritten_text TEXT        NOT NULL,
    context_text   TEXT        DEFAULT '',
    is_cached      BOOLEAN     NOT NULL DEFAULT TRUE
);
CREATE INDEX IF NOT EXISTS ix_rewrite_cache_episode_id ON rewrite_cache(episode_id);

-- ── search_cache ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS search_cache (
    id           VARCHAR(36) PRIMARY KEY,
    query_text   TEXT        NOT NULL,
    query_hash   VARCHAR(64) NOT NULL,
    results_json JSONB       NOT NULL DEFAULT '[]',
    created_at   TIMESTAMP   DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS ix_search_cache_query_hash ON search_cache(query_hash);

-- ── localizations ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS localizations (
    id                  VARCHAR(36)  PRIMARY KEY,
    episode_id          INTEGER      NOT NULL,
    language            VARCHAR(5)   NOT NULL,
    scene_number        INTEGER      NOT NULL,
    speaker             VARCHAR(255) NOT NULL,
    dialogue_original   TEXT         NOT NULL,
    dialogue_translated TEXT         NOT NULL,
    audio_url           TEXT,
    created_at          TIMESTAMP    DEFAULT NOW(),
    UNIQUE (episode_id, language, scene_number, speaker)
);
CREATE INDEX IF NOT EXISTS ix_localizations_episode_id ON localizations(episode_id);
CREATE INDEX IF NOT EXISTS ix_localizations_language   ON localizations(language);

-- ── merge_results ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS merge_results (
    id             VARCHAR(36)  PRIMARY KEY,
    story_id       VARCHAR(36)  NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
    branch_a       VARCHAR(255) NOT NULL,
    branch_b       VARCHAR(255) NOT NULL,
    merged_content TEXT         DEFAULT '',
    merge_summary  TEXT         DEFAULT '',
    conflict_count INTEGER      NOT NULL DEFAULT 0,
    created_at     TIMESTAMP    DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS ix_merge_results_story_id ON merge_results(story_id);
"""

DEMO_FINDINGS = [
    {
        "severity": "critical",
        "type": "retcon",
        "description": "White serpent transformation in Ep 53 contradicts extinction established in Eps 14, 27, 38",
        "line_start": 47,
        "line_end": 49,
        "quote": "Vasuki shed her human form, the ivory-white scales of a white serpent emerging",
    },
    {
        "severity": "warning",
        "type": "character_consistency",
        "description": "Vasuki's tone shifts from cold calculation to vulnerability without narrative cause",
        "line_start": 23,
        "line_end": 25,
        "quote": "Mujhe darr lag raha hai",
    },
    {
        "severity": "info",
        "type": "plot_hole",
        "description": "The Blind Seer introduced here has no prior establishment in 52 episodes",
        "line_start": 61,
        "line_end": 63,
        "quote": "The Blind Seer stepped from the shadows",
    },
]

DEMO_REWRITES = [
    {
        "original": (
            "Vasuki shed her human form, the ivory-white scales of a white serpent emerging"
        ),
        "rewritten": (
            "Vasuki felt something ancient stir within her — not a transformation, "
            "but a memory surfacing; the Naagmani blazed white, casting her shadow "
            "in the shape of something vast and serpentine that was not yet, not quite, her."
        ),
        "context": "Ep 53 climax: reframed as partial awakening to preserve Eps 14/27/38 extinction lore.",
    },
    {
        "original": "Mujhe darr lag raha hai",
        "rewritten": (
            "Vasuki's jaw tightened. She had not allowed herself fear since Haridwar. "
            "She would not allow it now. The Naagmani pulsed cold at her throat — "
            "a reminder, not a comfort."
        ),
        "context": (
            "Ep 53 mid-scene: Vasuki facing Kaal Naag operative. "
            "Character established as controlled and strategic throughout series."
        ),
    },
]

DEMO_SEARCH_QUERIES = [
    {
        "query": "white serpent extinction 1847 purge",
        "results": [
            {
                "episode_number": 14,
                "episode_title": "The Great Purge",
                "score": 0.97,
                "snippet": (
                    "The white serpent bloodline was extinguished in the Great Purge "
                    "of 1847. No white serpent has walked this earth for five generations."
                ),
            },
            {
                "episode_number": 27,
                "episode_title": "The Ancient Scroll",
                "score": 0.94,
                "snippet": (
                    '"The Naag Panchami massacre of 1847 ended the white serpent '
                    'lineage forever. This scroll is the only record."'
                ),
            },
            {
                "episode_number": 38,
                "episode_title": "Meera's Discovery",
                "score": 0.91,
                "snippet": (
                    '"Historical records confirm: the last white serpent perished '
                    'in 1847. The bloodline is extinct."'
                ),
            },
        ],
    },
    {
        "query": "Vasuki Naagmani first appearance temple",
        "results": [
            {
                "episode_number": 1,
                "episode_title": "The Last Naagmani",
                "score": 0.98,
                "snippet": (
                    "She reaches out. The moment her fingers close around the stone, "
                    "the temperature drops ten degrees."
                ),
            },
            {
                "episode_number": 2,
                "episode_title": "Shadows in the City",
                "score": 0.85,
                "snippet": "The Naagmani glows blue in the morning light.",
            },
        ],
    },
    {
        "query": "Arjun Vasuki council meeting trust",
        "results": [
            {
                "episode_number": 5,
                "episode_title": "The Nagavanshi Council",
                "score": 0.93,
                "snippet": "Arjun says nothing. But his eyes do not leave Vasuki's face.",
            },
            {
                "episode_number": 14,
                "episode_title": "The Great Purge",
                "score": 0.81,
                "snippet": (
                    "Wahi sawaal mujhe raat ko neend nahin aane deta. "
                    "(That is the same question that does not let me sleep at night.)"
                ),
            },
        ],
    },
    {
        "query": "Blind Seer prophecy episode 51",
        "results": [
            {
                "episode_number": 51,
                "episode_title": "The Confrontation",
                "score": 0.99,
                "snippet": (
                    "Do sadi. Do sadi ka intezaar khatam ho raha hai. Darr mat. "
                    "(Two centuries. Two centuries of waiting is ending. Do not be afraid.)"
                ),
            },
        ],
    },
    {
        "query": "Kaal Naag betrayal Devraj safe house",
        "results": [
            {
                "episode_number": 40,
                "episode_title": "Betrayal at the Threshold",
                "score": 0.96,
                "snippet": "And behind him, four Kaal Naag operatives step into the doorway.",
            },
            {
                "episode_number": 38,
                "episode_title": "Meera's Discovery",
                "score": 0.78,
                "snippet": (
                    "Informant ka code name tha — Kaal Naag Pramukh. "
                    "Chief of the Kaal Naag."
                ),
            },
        ],
    },
]

# ---------------------------------------------------------------------------
# Story constant
# ---------------------------------------------------------------------------
STORY_ID = "naagin-ka-badla"

# Runtime lookup tables built during seeding
_branch_id: dict[str, str] = {}    # branch_name -> UUID string
_episode_id: dict[int, str] = {}   # episode_number -> UUID string
_character_id: dict[str, str] = {} # character_name -> UUID string


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _gen_id() -> str:
    return str(uuid.uuid4())


def _sha256(text: str) -> str:
    return hashlib.sha256(text.encode()).hexdigest()


# ---------------------------------------------------------------------------
# Insert functions
# ---------------------------------------------------------------------------

async def _insert_story(conn: asyncpg.Connection) -> None:
    await conn.execute(
        """
        INSERT INTO stories (id, title, description, genre, total_episodes, created_at)
        VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (id) DO NOTHING
        """,
        STORY_ID,
        "Naagin Ka Badla",
        (
            "A shapeshifting serpent goddess seeks revenge against the bloodline that "
            "massacred her kind in 1847 — weaving through mythology, colonial history, "
            "and contemporary India."
        ),
        "supernatural thriller",
        53,
        datetime.utcnow(),
    )
    print("  ✓ story: Naagin Ka Badla")


async def _insert_branches(conn: asyncpg.Connection) -> None:
    branch_names = sorted({c["branch_name"] for c in COMMITS})
    for name in branch_names:
        bid = _gen_id()
        _branch_id[name] = bid
        await conn.execute(
            """
            INSERT INTO branches (id, story_id, name, is_default, created_at)
            VALUES ($1, $2, $3, $4, $5)
            ON CONFLICT (story_id, name) DO NOTHING
            """,
            bid,
            STORY_ID,
            name,
            name == "main",
            datetime.utcnow(),
        )
        # Re-read in case ON CONFLICT skipped and a real UUID is already there
        row = await conn.fetchrow(
            "SELECT id FROM branches WHERE story_id=$1 AND name=$2", STORY_ID, name
        )
        if row:
            _branch_id[name] = str(row["id"])
    print(f"  ✓ branches: {', '.join(branch_names)}")


async def _insert_commits(conn: asyncpg.Connection) -> None:
    by_branch: dict[str, list[dict]] = defaultdict(list)
    for c in COMMITS:
        by_branch[c["branch_name"]].append(c)

    for branch_name, branch_commits in by_branch.items():
        branch_commits.sort(key=lambda x: x["created_at"])
        branch_id = _branch_id.get(branch_name)
        if branch_id is None:
            continue

        prev_commit_id: str | None = None
        for commit in branch_commits:
            await conn.execute(
                """
                INSERT INTO commits
                    (id, story_id, branch_id, short_hash, message, author,
                     parent_commit_id, diff_content, created_at)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
                ON CONFLICT (id) DO NOTHING
                """,
                commit["id"],
                STORY_ID,
                branch_id,
                commit["short_hash"],
                commit["message"],
                commit["author"],
                prev_commit_id,
                commit.get("diff_content", ""),
                datetime.fromisoformat(commit["created_at"].replace("Z", "+00:00")),
            )
            prev_commit_id = commit["id"]

        await conn.execute(
            "UPDATE branches SET head_commit_id = $1 WHERE id = $2",
            prev_commit_id,
            branch_id,
        )

    print(f"  ✓ commits: {len(COMMITS)} records")


async def _insert_episodes(conn: asyncpg.Connection) -> None:
    for ep in EPISODES:
        eid = _gen_id()
        await conn.execute(
            """
            INSERT INTO episodes
                (id, story_id, episode_number, title, content,
                 word_count, has_canonical_conflict, created_at)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            ON CONFLICT (story_id, episode_number) DO NOTHING
            """,
            eid,
            STORY_ID,
            ep["episode_number"],
            ep["title"],
            ep["content"],
            ep.get("word_count", 0),
            ep.get("has_canonical_conflict", False),
            datetime.utcnow(),
        )
        # Read back the actual UUID (may differ if row already existed)
        row = await conn.fetchrow(
            "SELECT id FROM episodes WHERE story_id=$1 AND episode_number=$2",
            STORY_ID,
            ep["episode_number"],
        )
        if row:
            _episode_id[ep["episode_number"]] = str(row["id"])
    print(f"  ✓ episodes: {len(EPISODES)} records")


async def _insert_characters(conn: asyncpg.Connection) -> None:
    for char in CHARACTERS:
        cid = _gen_id()
        _character_id[char["name"]] = cid
        await conn.execute(
            """
            INSERT INTO characters
                (id, story_id, name, role, bio, traits_json,
                 first_appearance_ep, episode_ids, created_at)
            VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8::jsonb, $9)
            ON CONFLICT (id) DO NOTHING
            """,
            cid,
            STORY_ID,
            char["name"],
            char.get("role", "supporting"),
            char.get("bio", ""),
            json.dumps(char.get("traits", [])),
            char.get("first_appearance_ep", 1),
            json.dumps(char.get("episode_ids", [])),
            datetime.utcnow(),
        )
    print(f"  ✓ characters: {len(CHARACTERS)} records")


async def _insert_character_relationships(conn: asyncpg.Connection) -> None:
    count = 0
    for char in CHARACTERS:
        source_id = _character_id.get(char["name"])
        if source_id is None:
            continue
        for rel in char.get("relationships", []):
            target_id = _character_id.get(rel.get("target_name", ""))
            if target_id is None:
                continue  # target not in this seed set
            await conn.execute(
                """
                INSERT INTO character_relationships
                    (id, source_id, target_id, relationship_type,
                     evidence_episodes, created_at)
                VALUES ($1, $2, $3, $4, $5::jsonb, $6)
                ON CONFLICT (id) DO NOTHING
                """,
                _gen_id(),
                source_id,
                target_id,
                rel.get("type", "unknown"),
                json.dumps([]),
                datetime.utcnow(),
            )
            count += 1
    print(f"  ✓ character_relationships: {count} records")


async def _insert_episode_chunks(conn: asyncpg.Connection) -> None:
    """One ~500-char chunk per chunk-sized slice of each episode (embedding=NULL)."""
    count = 0
    chunk_size = 500
    for ep in EPISODES:
        ep_db_id = _episode_id.get(ep["episode_number"])
        if ep_db_id is None:
            continue
        content = ep.get("content", "")
        chunks = [content[i: i + chunk_size] for i in range(0, len(content), chunk_size)]
        for idx, chunk_text in enumerate(chunks):
            await conn.execute(
                """
                INSERT INTO episode_chunks
                    (id, episode_id, chunk_index, chunk_text, scene_reference, created_at)
                VALUES ($1, $2, $3, $4, $5, $6)
                ON CONFLICT (id) DO NOTHING
                """,
                _gen_id(),
                ep_db_id,
                idx,
                chunk_text,
                f"Ep {ep['episode_number']} chunk {idx}",
                datetime.utcnow(),
            )
            count += 1
    print(
        f"  ✓ episode_chunks: {count} records "
        "(embeddings NULL — run embed job separately)"
    )


async def _insert_review_cache(conn: asyncpg.Connection) -> None:
    ep53_id = _episode_id.get(53)
    if ep53_id is None:
        print("  ! review_cache: ep 53 not in episode map, skipping")
        return
    await conn.execute(
        """
        INSERT INTO review_cache (id, episode_id, findings_json, is_cached, created_at)
        VALUES ($1, $2, $3::jsonb, $4, $5)
        ON CONFLICT (id) DO NOTHING
        """,
        _gen_id(),
        ep53_id,
        json.dumps(DEMO_FINDINGS),
        True,
        datetime.utcnow(),
    )
    print("  ✓ review_cache: 1 record (Ep 53 canonical-conflict findings)")


async def _insert_rewrite_cache(conn: asyncpg.Connection) -> None:
    ep53_id = _episode_id.get(53)
    if ep53_id is None:
        print("  ! rewrite_cache: ep 53 not in episode map, skipping")
        return
    for pair in DEMO_REWRITES:
        await conn.execute(
            """
            INSERT INTO rewrite_cache
                (id, episode_id, original_text, rewritten_text, context_text, is_cached)
            VALUES ($1, $2, $3, $4, $5, $6)
            ON CONFLICT (id) DO NOTHING
            """,
            _gen_id(),
            ep53_id,
            pair["original"],
            pair["rewritten"],
            pair.get("context", ""),
            True,
        )
    print(f"  ✓ rewrite_cache: {len(DEMO_REWRITES)} records")


async def _insert_merge_results(conn: asyncpg.Connection) -> None:
    records = [
        {
            "branch_a": "main",
            "branch_b": "episode-53-draft",
            "merged_content": (
                "INT. STEPWELL CHAMBER — RAJASTHAN — CONTINUOUS WITH EP 51\n\n"
                "The Kaal Naag operatives pour down the tiers of the stepwell. "
                "Twelve of them.\n\n"
                "Vasuki felt something ancient stir within her — not a "
                "transformation, but a memory surfacing; the Naagmani blazed "
                "white, casting her shadow in the shape of something vast and "
                "serpentine that was not yet, not quite, her.\n\n"
                "[CANONICAL CONFLICT RESOLVED: White serpent transformation "
                "reframed as partial awakening / vision consistent with "
                "Eps 14/27/38 extinction lore.]\n"
            ),
            "merge_summary": (
                "Detected 1 critical canonical conflict: white serpent "
                "transformation in Ep 53 contradicts bloodline extinction "
                "established in Eps 14, 27, 38. AI rewrite reframes the scene "
                "as a partial awakening / Naagmani vision rather than physical "
                "transformation, preserving established lore. Also flagged The "
                "Blind Seer (no prior establishment — recommend introducing in "
                "Eps 45-50)."
            ),
            "conflict_count": 3,
        },
        {
            "branch_a": "main",
            "branch_b": "merge-conflict-demo",
            "merged_content": (
                "VIKRAM\n(almost smiling)\nNoted.\n\n"
                "VIKRAM (V.O.)\n"
                "She means it. Every word. That is what makes her dangerous —\n"
                "not the power she carries, but the fact that she has decided\n"
                "exactly what she will and will not do with it. I have spent\n"
                "my entire life in the grey. She lives in the light and walks\n"
                "into darkness anyway. I do not know whether to admire that\n"
                "or fear it. Both, perhaps.\n\n"
                "He slides the map across the table. She takes it without\n"
                "breaking eye contact.\n\n"
                "MEERA\nWe leave at dawn.\n\n"
                "VIKRAM\nBefore dawn. The Shadow Serpent does not sleep.\n\n"
                "He turns away. MEERA watches him go.\n\n"
                "MEERA (V.O.)\n"
                "My mother trusted the wrong person once. She paid for it with\n"
                "everything she was. I will not make the same mistake. But I\n"
                "will make every mistake that is uniquely mine.\n"
                "(beat)\nStarting now.\n"
            ),
            "merge_summary": (
                "Merged Arjun's Vikram V.O. (after 'Noted') with Sneha's Meera "
                "V.O. (closing scene). Retained both internal monologues; placed "
                "Vikram's reflection mid-scene and Meera's at the episode close "
                "as the stronger thematic beat. Resolved 1 ordering conflict, "
                "0 content conflicts."
            ),
            "conflict_count": 1,
        },
    ]
    for rec in records:
        await conn.execute(
            """
            INSERT INTO merge_results
                (id, story_id, branch_a, branch_b,
                 merged_content, merge_summary, conflict_count, created_at)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            ON CONFLICT (id) DO NOTHING
            """,
            _gen_id(),
            STORY_ID,
            rec["branch_a"],
            rec["branch_b"],
            rec["merged_content"],
            rec["merge_summary"],
            rec["conflict_count"],
            datetime.utcnow(),
        )
    print(f"  ✓ merge_results: {len(records)} records")


async def _insert_search_cache(conn: asyncpg.Connection) -> None:
    for entry in DEMO_SEARCH_QUERIES:
        query_text = entry["query"]
        await conn.execute(
            """
            INSERT INTO search_cache (id, query_text, query_hash, results_json, created_at)
            VALUES ($1, $2, $3, $4::jsonb, $5)
            ON CONFLICT (id) DO NOTHING
            """,
            _gen_id(),
            query_text,
            _sha256(query_text),
            json.dumps(entry["results"]),
            datetime.utcnow(),
        )
    print(f"  ✓ search_cache: {len(DEMO_SEARCH_QUERIES)} records")


async def _insert_localizations(conn: asyncpg.Connection) -> None:
    """Sample Hindi dialogue lines from Eps 1, 5, 14."""
    demo_lines = [
        {
            "episode_id": 1,
            "language": "hi",
            "scene_number": 1,
            "speaker": "VASUKI",
            "dialogue_original": "Something is here... professor said this was the place.",
            "dialogue_translated": "Yahan kuch toh hai... professor ne kaha tha yahi jagah hai.",
        },
        {
            "episode_id": 1,
            "language": "hi",
            "scene_number": 1,
            "speaker": "VASUKI",
            "dialogue_original": "What is happening to me?",
            "dialogue_translated": "Kya ho raha hai mujhe?",
        },
        {
            "episode_id": 5,
            "language": "hi",
            "scene_number": 1,
            "speaker": "VASUKI",
            "dialogue_original": "What is my purpose here? No consent was taken.",
            "dialogue_translated": "Mujhe yahan kya kaam hai? Koi consent nahin liya gaya.",
        },
        {
            "episode_id": 5,
            "language": "hi",
            "scene_number": 1,
            "speaker": "NAGESHWARI",
            "dialogue_original": (
                "Being the last Naagmani heir means both necessity and responsibility."
            ),
            "dialogue_translated": (
                "Antim Naagmani waarish hone ka matlab hai zarooriyat aur zimmedaari dono."
            ),
        },
        {
            "episode_id": 14,
            "language": "hi",
            "scene_number": 1,
            "speaker": "ARJUN",
            "dialogue_original": (
                "The white serpent bloodline was extinguished in the Great Purge of 1847. "
                "No white serpent has walked this earth for five generations."
            ),
            "dialogue_translated": (
                "Safed naag ka khandaan 1847 ke Mahapurge mein khatam ho gaya. "
                "Paanch peedhiyon se koi safed naag dharti par nahin chala."
            ),
        },
    ]
    for line in demo_lines:
        await conn.execute(
            """
            INSERT INTO localizations
                (id, episode_id, language, scene_number, speaker,
                 dialogue_original, dialogue_translated, created_at)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            ON CONFLICT (episode_id, language, scene_number, speaker) DO NOTHING
            """,
            _gen_id(),
            line["episode_id"],
            line["language"],
            line["scene_number"],
            line["speaker"],
            line["dialogue_original"],
            line["dialogue_translated"],
            datetime.utcnow(),
        )
    print(f"  ✓ localizations: {len(demo_lines)} records (Hindi — Eps 1, 5, 14)")


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

async def main() -> None:
    print(f"\nConnecting to: {DATABASE_URL}")
    conn: asyncpg.Connection = await asyncpg.connect(DATABASE_URL)
    print("Connected.\n")

    print("Creating schema ...")
    await conn.execute(SCHEMA_SQL)
    print("Schema ready.\n")

    print("Seeding data ...")
    await _insert_story(conn)
    await _insert_branches(conn)
    await _insert_commits(conn)
    await _insert_episodes(conn)
    await _insert_characters(conn)
    await _insert_character_relationships(conn)
    await _insert_episode_chunks(conn)
    await _insert_review_cache(conn)
    await _insert_rewrite_cache(conn)
    await _insert_merge_results(conn)
    await _insert_search_cache(conn)
    await _insert_localizations(conn)

    print("\n✓ Seed complete")
    await conn.close()


if __name__ == "__main__":
    asyncio.run(main())
