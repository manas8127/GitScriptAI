# GitScript AI — Project File Structure

## Repository Layout

```
gitscriptai/
├── frontend/                          # Next.js 14 App Router
│   ├── app/
│   │   ├── layout.tsx                 # Root layout (dark theme, fonts)
│   │   ├── page.tsx                   # Redirect to /dashboard
│   │   ├── dashboard/
│   │   │   └── page.tsx               # Story Repository list
│   │   ├── story/[id]/
│   │   │   ├── page.tsx               # Story overview
│   │   │   ├── editor/page.tsx        # Script editor (Monaco + commit sidebar)
│   │   │   ├── memory/page.tsx        # Story Memory RAG search
│   │   │   ├── graph/page.tsx         # Story Graph (Cytoscape.js)
│   │   │   └── pulls/
│   │   │       ├── page.tsx           # Pull request list
│   │   │       └── [prId]/page.tsx    # Single PR (diff + AI review)
│   │   └── api/                       # Next.js API routes (proxy to FastAPI)
│   │       └── [...proxy]/route.ts
│   ├── components/
│   │   ├── ui/                        # shadcn/ui components (auto-generated)
│   │   ├── editor/
│   │   │   ├── ScriptEditor.tsx       # Monaco editor with screenplay formatting
│   │   │   ├── CommitSidebar.tsx      # Version history timeline
│   │   │   ├── DiffViewer.tsx         # Side-by-side / inline diff (react-diff-view)
│   │   │   └── AIReviewPanel.tsx      # Inline flag annotations + flag cards
│   │   ├── memory/
│   │   │   ├── StoryMemorySearch.tsx  # Search input + results
│   │   │   └── EpisodeCitationCard.tsx # Single RAG result with episode/scene ref
│   │   ├── graph/
│   │   │   ├── StoryGraph.tsx         # Cytoscape.js force-directed graph
│   │   │   └── CharacterPanel.tsx     # Slide-in detail panel on node click
│   │   ├── pulls/
│   │   │   ├── PullRequestList.tsx    # PR cards list
│   │   │   ├── PullRequestReview.tsx  # Split-pane diff + AI commentary
│   │   │   └── AIMergeButton.tsx      # Triggers AI merge synthesis
│   │   ├── audio/
│   │   │   └── AudioPreviewPlayer.tsx # Play/pause + waveform for TTS output
│   │   ├── dashboard/
│   │   │   ├── StoryCard.tsx          # Story/series card
│   │   │   └── StatsBar.tsx           # Episodes, characters, branches, consistency score
│   │   └── layout/
│   │       ├── Navbar.tsx             # Top navigation
│   │       └── Sidebar.tsx            # Story navigation sidebar
│   ├── lib/
│   │   ├── api.ts                     # Typed API client (fetch wrappers)
│   │   └── utils.ts                   # cn(), formatDate(), etc.
│   ├── hooks/
│   │   ├── useStoryMemory.ts          # RAG search hook
│   │   └── useCommits.ts              # Commit history fetching
│   ├── store/
│   │   └── editorStore.ts             # Zustand: current episode, branch, unsaved changes
│   ├── package.json
│   ├── tailwind.config.ts
│   └── next.config.mjs
│
├── backend/                           # FastAPI (Python)
│   ├── app/
│   │   ├── main.py                    # FastAPI app, CORS, router registration
│   │   ├── database.py                # SQLAlchemy engine + session factory
│   │   ├── models/
│   │   │   ├── series.py              # Series (show) model
│   │   │   ├── episode.py             # Episode model
│   │   │   ├── commit.py              # Commit + script_content models
│   │   │   ├── branch.py              # Branch model
│   │   │   └── character.py          # Character + story_nodes/edges models
│   │   ├── schemas/
│   │   │   ├── commit.py              # Pydantic: CommitCreate, CommitResponse
│   │   │   ├── episode.py             # Pydantic: EpisodeCreate, EpisodeResponse
│   │   │   ├── ai.py                  # Pydantic: PlotHoleFlag, PRReview, etc.
│   │   │   └── graph.py               # Pydantic: GraphNode, GraphEdge
│   │   ├── api/
│   │   │   ├── commits.py             # GET/POST /commits, rollback
│   │   │   ├── branches.py            # GET/POST /branches, merge
│   │   │   ├── episodes.py            # CRUD for episodes
│   │   │   ├── ai.py                  # /ai/review, /ai/pr-review, /ai/merge
│   │   │   ├── memory.py              # /memory/search — RAG endpoint
│   │   │   ├── graph.py               # /graph/{series_id} — nodes + edges
│   │   │   └── audio.py               # /audio/preview — TTS generation
│   │   └── services/
│   │       ├── rag_service.py         # Chunking, embedding, pgvector search
│   │       ├── ai_review_service.py   # Plot hole / retcon / character consistency
│   │       ├── pr_review_service.py   # AI pull request generation
│   │       ├── merge_service.py       # AI merge synthesis
│   │       ├── tts_service.py         # OpenAI TTS, voice assignment, audio stitch
│   │       ├── diff_service.py        # Python difflib unified diff
│   │       └── databricks_service.py  # Delta Lake + Vector Search + MLflow
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
│
├── data/
│   ├── seed/
│   │   ├── generate_seed.py           # GPT-4 script to generate 52 episodes
│   │   ├── naagin_ka_badla.json       # The seed data (52 episodes, characters, graph)
│   │   └── embed_and_load.py          # Chunk, embed, insert to pgvector
│   └── databricks/
│       ├── setup_delta_lake.py        # Create Delta tables, Unity Catalog schema
│       ├── embed_pipeline.ipynb       # Databricks notebook: ingest → chunk → embed → vector search
│       └── story_analytics.sql        # Analytics query for the dashboard demo
│
├── planning/                          # This folder — all planning docs
│   ├── MASTER_PLAN.md                 # Full hackathon plan (this document's sibling)
│   └── FILE_STRUCTURE.md             # This file
│
└── docker-compose.yml                 # Postgres + pgvector + Redis (optional)
```

---

## Key API Endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/series` | List all story series |
| GET | `/series/{id}` | Series detail + stats |
| GET | `/series/{id}/episodes` | All episodes |
| GET | `/episodes/{id}/commits` | Commit history for episode |
| POST | `/episodes/{id}/commits` | Save new version (commit) |
| GET | `/commits/{id}/diff` | Diff between two commits |
| POST | `/commits/{id}/rollback` | Restore episode to this commit |
| GET | `/branches/{series_id}` | All branches |
| POST | `/branches` | Create branch |
| POST | `/branches/{id}/merge` | Merge branch into main |
| POST | `/memory/search` | RAG search over all episodes |
| POST | `/ai/review` | Run consistency check on episode text |
| POST | `/ai/pr-review` | Generate AI pull request review |
| POST | `/ai/merge` | AI merge synthesis for two conflicting versions |
| GET | `/graph/{series_id}` | Story graph nodes + edges |
| POST | `/audio/preview` | Generate TTS audio from scene text |

---

## Database Schema

```sql
-- Core tables
CREATE TABLE series (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    genre TEXT,
    total_episodes INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE episodes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    series_id UUID REFERENCES series(id),
    episode_number INT NOT NULL,
    title TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE branches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    series_id UUID REFERENCES series(id),
    name TEXT NOT NULL,            -- "main", "arjun/flashback-rewrite"
    head_commit_id UUID,           -- FK to commits, set after first commit
    created_by TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE commits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id UUID REFERENCES branches(id),
    episode_id UUID REFERENCES episodes(id),
    parent_id UUID REFERENCES commits(id),   -- singly linked list
    author TEXT NOT NULL,
    message TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE script_content (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    commit_id UUID REFERENCES commits(id) UNIQUE,
    content TEXT NOT NULL,
    word_count INT,
    metadata JSONB              -- scene count, characters present, etc.
);

-- Story graph
CREATE TABLE characters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    series_id UUID REFERENCES series(id),
    name TEXT NOT NULL,
    description TEXT,
    first_episode_number INT
);

CREATE TABLE story_nodes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    series_id UUID REFERENCES series(id),
    node_type TEXT,             -- 'character', 'location', 'event', 'object'
    label TEXT NOT NULL,
    properties JSONB
);

CREATE TABLE story_edges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    series_id UUID REFERENCES series(id),
    source_node_id UUID REFERENCES story_nodes(id),
    target_node_id UUID REFERENCES story_nodes(id),
    relationship TEXT,          -- 'betrays', 'is_sibling_of', 'appears_in'
    episode_number INT          -- when this relationship was established
);

-- Vector embeddings (pgvector)
CREATE TABLE episode_chunks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    series_id UUID REFERENCES series(id),
    episode_id UUID REFERENCES episodes(id),
    episode_number INT,
    chunk_type TEXT,            -- 'scene', 'character_arc', 'summary'
    chunk_index INT,
    content TEXT,
    metadata JSONB,             -- characters_present, location, scene_heading
    embedding VECTOR(1536)      -- text-embedding-3-small
);

CREATE INDEX ON episode_chunks USING ivfflat (embedding vector_cosine_ops);
```

---

## Key Data Models (Python)

```python
# schemas/ai.py
class PlotHoleFlag(BaseModel):
    severity: Literal["CRITICAL", "MAJOR", "MINOR"]
    description: str
    conflicting_episode: int
    conflicting_scene: str
    quote_from_history: str
    quote_from_current: str
    suggested_fix: str

class AIReviewResponse(BaseModel):
    episode_id: str
    flags: list[PlotHoleFlag]
    character_scores: dict[str, int]   # character_name → 0-100
    verdict: Literal["CLEAN", "ISSUES_FOUND"]

class PRReview(BaseModel):
    branch_name: str
    verdict: Literal["APPROVE", "APPROVE_WITH_SUGGESTIONS", "REQUEST_CHANGES"]
    confidence: int
    summary: str
    continuity_flags: list[PlotHoleFlag]
    story_threads_opened: list[str]
    story_threads_advanced: list[str]
    story_threads_closed: list[str]
    inline_suggestions: list[dict]

class MergeResult(BaseModel):
    merged_content: str
    contributions: dict[str, list[int]]  # author → line ranges
    ai_notes: str
    unresolved_flags: list[str]
```

---

## Environment Variables

```bash
# .env.example
DATABASE_URL=postgresql://user:pass@localhost:5432/gitscript
OPENAI_API_KEY=sk-...
DATABRICKS_HOST=https://xxx.azuredatabricks.net
DATABRICKS_TOKEN=dapi...
DATABRICKS_WAREHOUSE_ID=...
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## Seed Data Schema (naagin_ka_badla.json)

```json
{
  "series": {
    "title": "Naagin Ka Badla",
    "genre": "supernatural thriller",
    "description": "A shapeshifting serpent goddess avenges her murdered family across three generations of a royal bloodline.",
    "total_episodes": 52
  },
  "characters": [
    { "name": "Vasuki", "role": "protagonist", "description": "The serpent goddess, last of her bloodline" },
    { "name": "Rudra Pratap Singh", "role": "antagonist", "description": "Descendant of the family who murdered the serpent clan" },
    { "name": "The Elder", "role": "mentor", "description": "Ancient guardian of serpent lore" }
  ],
  "planted_inconsistencies": [
    {
      "established_in": { "episode": 14, "scene": 3, "fact": "White serpent bloodline declared extinct" },
      "contradicted_in": { "episode": 53, "scene": 4, "text": "Vasuki reveals ivory-white serpent form" }
    }
  ],
  "episodes": [
    {
      "number": 1,
      "title": "The Massacre at Mahabaleshwar",
      "content": "..."
    }
  ]
}
```
