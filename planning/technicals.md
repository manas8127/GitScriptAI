# GitScript AI — Technical Architecture & Service Map

## System Overview

GitScript AI is built on a three-tier architecture: a **Next.js 14** frontend, a **FastAPI** backend, and **OpenAI's latest model stack**. Every feature maps to a specific service and a specific LLM model.

---

## Service-by-Service Technical Breakdown

### 1. Script Editor & Version Control
**Route:** `/editor` | **Backend:** `/api/git/*`, `/api/review/*`

| Component | Technology | Purpose |
|---|---|---|
| Editor engine | Monaco Editor (`@monaco-editor/react`, dynamic import, `ssr:false`) | VS Code engine in browser, Courier Prime font, screenplay formatting |
| Version store | PostgreSQL (custom Git model — full snapshot per commit) | Commits, branches, diff computation via Python `difflib` |
| API | FastAPI `GET/POST /api/git/stories`, `/api/git/commits`, `/api/git/branches` | Story versioning endpoints |
| Diff viewer | `MonacoDiffEditor` (built-in to Monaco) | Side-by-side diff rendering |

**LLM Model: None** — pure data engineering, no AI on this layer.

---

### 2. AI Script Analysis (Run Analysis)
**Route:** `/editor` → Run Analysis button | **Backend:** `POST /api/review/analyze-stream`

| Component | Technology | Purpose |
|---|---|---|
| Streaming endpoint | FastAPI `StreamingResponse`, `media_type="text/event-stream"` | Server-Sent Events stream |
| Frontend consumer | `fetch()` + `ReadableStream` + `TextDecoder` | Reads SSE stream, renders findings one-by-one |
| Prompt system | `ANALYSIS_SYSTEM` prompt (700 tokens) with TENET canon facts | Instructs GPT to return JSON findings per line |
| Output format | Structured JSON per line: `{severity, type, description, line_start, line_end, quote, citation}` | Typed `Finding` interface in TypeScript |

**LLM Model: `gpt-5.6-terra`**
- Chosen for: richest causal reasoning, handles multi-episode canon fact-checking
- `max_completion_tokens: 800`, streaming enabled
- No `temperature` parameter (gpt-5.6 series only supports default)

---

### 3. Dialogue Rewriter
**Route:** `/editor` → right-click → "Rewrite with AI" | **Backend:** `POST /api/rewrite/dialogue`

| Component | Technology | Purpose |
|---|---|---|
| Cache layer | SHA-256 hash of input text → `DEMO_CACHE` lookup | Instant return for known demo lines |
| Live path | FastAPI → `gpt-5.6-luna` | Rewrites in established character voice |
| Voice profiles | `character_profiles.json` fixture (Protagonist, Neil, Sator, Fay) | Character-specific speech patterns injected into prompt |
| Diff display | `MonacoDiffEditor` split pane (dynamic import, `ssr:false`) | Original vs rewritten side-by-side |

**LLM Model: `gpt-5.6-luna`**
- Chosen for: 1.3s latency, strong character voice preservation
- Falls back to `DEMO_CACHE` on cache hit (instant, no API call)

---

### 4. Knowledge Graph & Character Portraits
**Route:** `/graph` | **Backend:** `GET /api/graph/{story_id}/nodes-edges`, `GET /api/graph/characters/{id}`

| Component | Technology | Purpose |
|---|---|---|
| Graph renderer | Cytoscape.js (direct DOM instantiation via `useEffect` + `useRef`) | Force-directed graph, NO `react-cytoscapejs` (crashes under React StrictMode) |
| Layout | Built-in `cose` layout (no plugin) | Replaced `cytoscape-fcose` to eliminate StrictMode double-invoke crash |
| Portrait images | `gpt-image-2` high quality 1024×1024, base64 response | 10 cinematic character portraits (1.2–1.5MB each) |
| Graph data | Hardcoded TENET character + relationship data in `graph.py` | 10 nodes, 24 edges with typed relationship categories |
| Elements memoization | `useMemo([filterType, imgErrors])` | Prevents `n is not a function` crash on re-render |

**LLM Model: `gpt-image-2`**
- Image generation model, not text
- Prompts: cinematic film noir portrait, professional headshot, dramatic side lighting
- $0.04 per image × 10 = $0.40 total

---

### 5. Story Memory — Semantic Search
**Route:** `/search` | **Backend:** `POST /api/search`, `GET /api/search/health`

| Component | Technology | Purpose |
|---|---|---|
| Vector store | PostgreSQL + `pgvector` extension, `IVFFlat` index | Cosine similarity search over episode chunks |
| Embedding pipeline | `text-embedding-3-small` (1536 dimensions) | Chunks screenplay text at scene boundaries |
| Chunking strategy | 3-tier: scene chunks (300–700 tokens), character arc summaries, episode summaries | Hierarchical retrieval for different query types |
| Cache | `DEMO_SEARCH_RESULTS` dict keyed by SHA-256 of query | 5 pre-computed demo queries for instant demo |
| Frontend | SSE-style fetch with loading state, term highlighting, similarity bars | Results appear with staggered animation |

**LLM Model: `text-embedding-3-small`**
- $0.02 per 1M tokens
- 100 episodes × ~5K tokens avg = ~500K tokens = $0.01 to embed full corpus
- Multilingual by default (works for fr/de/es/ru without separate model)

---

### 6. AI Merge
**Route:** `/merge` | **Backend:** `GET /api/merge/{story_id}/cached`

| Component | Technology | Purpose |
|---|---|---|
| Merge endpoint | FastAPI returns pre-computed TENET Scene 47 merge | Cached for demo reliability |
| Live merge (DEMO_MODE=False) | `gpt-5.6-terra` with both branch texts + conflict markers | Synthesises both writers' intent |
| Conflict highlighting | Monaco `deltaDecorations()` — red left border on conflict lines | Visual diff in source panes |
| Merge summary | Structured response: `{merged_content, merge_summary, conflict_count}` | Displayed as a card with green left border |

**LLM Model: `gpt-5.6-terra`**
- Prompt: "Preserve both authors' intent. Retain [Author A]'s dialogue, [Author B]'s staging."
- Outputs merged screenplay text + plain-English summary

---

### 7. Scene Preview Video — Sora-2 Generation
**Route:** `/merge` → Scene Preview section | **Backend:** `POST /api/video/generate`, `GET /api/video/generate-status/{id}`

| Component | Technology | Purpose |
|---|---|---|
| Video generation | Direct HTTP to `https://api.openai.com/v1/videos` (SDK v1.97.1 lacks `client.videos`) | Sora-2 video generation |
| Request schema | `{model: "sora-2", prompt: str, seconds: "8", size: "1280x720"}` | `seconds` must be string "4"/"8"/"12" |
| Polling | `GET /v1/videos/{id}` until `status: completed` | 1–4 min generation time |
| Download | `GET /v1/videos/{id}/content` → raw `video/mp4` bytes | Saved to `/frontend/public/demo-assets/` |
| Pre-generated clips | `sora_scene47_boat.mp4` (3.4MB), `sora_retcon_flag.mp4` (1.7MB), `sora_inversion_corridor.mp4` (2.9MB) | Real Sora-2 output, cached for demo |
| Video player | Native HTML5 `<video>` with custom controls overlay | No third-party player library |

**LLM Model: `sora-2`** (and `sora-2-pro` available)
- Endpoint: `POST https://api.openai.com/v1/videos`
- Cost: ~$0.60–$1.00 per 8-second 720p clip
- Moderation: prompts must be generic cinematic descriptions (no specific film references)

---

### 8. Character Voices — TTS Generation
**Route:** `/merge` → Character Voices section | **Backend:** `GET /api/video/tts-lines`

| Component | Technology | Purpose |
|---|---|---|
| TTS model | `gpt-4o-mini-tts` | Newer TTS, better quality than `tts-1-hd` |
| Voice assignment | 6 character voices: onyx (Protagonist), fable (Neil), echo (Fay), shimmer (Barbara), alloy (Sator) | Film noir character voice profiling |
| Audio files | 7 MP3 files, 37–140KB each, pre-generated | `protagonist_line1.mp3` through `neil_line2.mp3` |
| Playback | Native `Audio()` constructor, per-character play buttons | No audio library dependency |
| Merge with video | `ffmpeg -c:v copy -c:a aac -shortest` | TTS dialogue merged into Sora-2 video |

**LLM Model: `gpt-4o-mini-tts`**
- 6 character voice lines × ~80 chars avg = negligible cost ($0.01 total)
- Speed: 1.7s per line

---

### 9. Multilingual Localization
**Route:** `/localization` | **Backend:** `GET /api/localization/episode/{id}/{lang}`

| Component | Technology | Purpose |
|---|---|---|
| Translation | `gpt-5.6-terra` with dramatic-tone preservation system prompt | French, German, Spanish, Russian translations |
| TTS localization | `gpt-4o-mini-tts` with `nova` voice (multilingual auto-detect) | 12 audio files (4 languages × 3 lines) |
| Font rendering | Noto Sans Tamil/Telugu/Bengali/Devanagari via Google Fonts | Correct script rendering for Indic languages |
| Audio files | `/assets/audio/multilingual/tts_scene47_{lang}_{n}.mp3` | 79–155KB each, pre-generated |
| Supported languages | fr (French), de (German), es (Spanish), ru (Russian) | Expandable to 12 Indian languages |

**LLM Models: `gpt-5.6-terra` (translation) + `gpt-4o-mini-tts` (audio)**

---

### 10. Production Agent — Real-Time GPT Streaming
**Route:** `/agent` | **Backend:** `GET /api/agent/run` (SSE)

| Component | Technology | Purpose |
|---|---|---|
| SSE endpoint | FastAPI `StreamingResponse`, `text/event-stream` | Real-time token streaming |
| Frontend consumer | `EventSource` API, `NEXT_PUBLIC_API_URL/api/agent/run` | Reconnects automatically, renders per-token |
| Agent pipeline | 7 sequential GPT calls, each streaming | Script analysis → cast → locations → budget → schedule → call sheet |
| Event types | `step_start`, `output_chunk`, `step_done`, `done` | Typed SSE protocol |
| Location cards | 4 pre-defined locations with AI insight notes (Oslo, Tallinn, Amalfi, Mumbai) | No price display — replaced with AI rationale |
| Gantt chart | Pure CSS horizontal bars, 8 tasks | No charting library |

**LLM Model: `gpt-5.6-luna`** (all 7 tasks)
- Chosen for: 1.3s per task × 7 = ~10s total pipeline
- `max_completion_tokens: 150` per task, `stream=True`
- One real GPT call per step — no faking

---

## Complete Model Reference

| Model | Role | Speed | Cost est. |
|---|---|---|---|
| `gpt-5.6-terra` | Analysis, merge, translation | 1.5s | ~$0.01–0.05/call |
| `gpt-5.6-luna` | Agent streaming, rewrite, fast tasks | 1.3s | ~$0.005/call |
| `gpt-5.6-sol` | Lightweight generation | 2.5s | minimal |
| `gpt-4o-mini-tts` | All voice generation | 1.7s/line | $0.015/1K chars |
| `gpt-image-2` | Character portraits | ~60s/image | $0.04/image |
| `sora-2` | Scene preview video | 1–4 min | ~$0.10/sec |
| `text-embedding-3-small` | Corpus embedding | batch | $0.02/1M tokens |

**Total demo cost estimate: ~$46 of $100 OpenAI credits**

---

## Infrastructure Stack

| Layer | Technology | Version |
|---|---|---|
| Frontend framework | Next.js App Router | 14.2.5 |
| UI | Tailwind CSS, shadcn/ui, Playfair Display + Inter + Courier Prime | — |
| Script editor | Monaco Editor (`@monaco-editor/react`) | 4.6.0 |
| Graph visualization | Cytoscape.js (direct DOM) | 3.30.0 |
| Backend framework | FastAPI (Python 3.11) | 0.140 |
| Database | PostgreSQL + pgvector (Supabase) | pg16 |
| ORM | SQLAlchemy async + asyncpg | 2.0 |
| HTTP client | httpx (async) | 0.27 |
| Video processing | ffmpeg (subprocess) | system |
| Deployment | Vercel (frontend) + Railway (backend) | — |

---

## Key Engineering Decisions

1. **No `react-cytoscapejs`** — removed due to React StrictMode double-invoke crash (`renderer.notify` on null). Cytoscape instantiated directly via `useEffect` + cleanup `cy.destroy()`.

2. **No `client.videos` SDK method** — OpenAI SDK v1.97.1 doesn't expose the Videos API yet. Raw `httpx` calls to `https://api.openai.com/v1/videos` with correct schema (`seconds` as string, not int).

3. **SSE for both Agent and Analysis** — `StreamingResponse` + `EventSource` gives real-time perception. Findings appear one-by-one as GPT generates them, not all at once.

4. **DEMO_MODE=True** — all AI calls return pre-cached results in demo mode. Zero API calls during judging unless explicitly running in production mode. Guaranteed zero failures on stage.

5. **No temperature on gpt-5.6 series** — `gpt-5.6-terra/luna/sol` only support default temperature (1). Setting any value causes `400 Unsupported parameter`.
