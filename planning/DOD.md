# GitScript AI — Definition of Done & Task List

---

## Final Demo Deliverable

The judges experience a live, deployed web application at a public Vercel URL demonstrating eight fully functional features over a continuous five-minute walkthrough. Every screen renders within two seconds. Every interaction completes within three seconds. Zero live OpenAI API calls are made on stage except for one: the GPT-4o-mini email stream in Feature 8. All other AI outputs are pre-generated and served from cache.

**The application demonstrates a single coherent story: "Naagin Ka Badla" — a 52-episode supernatural Bollywood thriller — with a planted canonical inconsistency: Episode 53 introduces a white serpent transformation that contradicts extinction established in Episodes 14, 27, and 38.**

The demo operator navigates through eight routes on a single browser window:

`/dashboard` — A git-style commit history for the story repository. Three branches are visible: `main`, `episode-53-draft`, and `merge-conflict-demo`. Fifteen commits are pre-seeded across branches with realistic messages. Clicking the "Introduce serpent extinction lore" commit shows a diff with lines containing "extinction" highlighted green. Clicking "Draft Ep 53" shows the contradicting white serpent lines. Rollback and branch creation both work via modals with success toasts.

`/editor` — A Monaco editor loaded with Episode 53 script. The operator clicks "Run AI Review" and within three seconds a panel expands showing exactly three findings: a Critical retcon (white serpent contradicts Eps 14/27/38), a Warning character inconsistency, and an Info plot hole. The critical finding has a red gutter decoration. Clicking it scrolls Monaco to the relevant line. Hovering shows a tooltip. "Clear Review" removes all decorations.

`/editor` (rewrite flow) — The operator selects a pre-known dialogue line from Ep 53, right-clicks, and chooses "Rewrite Dialogue." A MonacoDiffEditor split pane appears with the original on the left and a more dramatic AI rewrite on the right, with at least three highlighted change regions. Clicking "Accept" replaces the text in Monaco. Ctrl+Z restores the original.

`/knowledge-graph` — A Cytoscape.js force-directed graph renders all ten character nodes as circular DALL-E 3 portrait avatars with labeled directed edges. Hovering a character dims all non-neighbors. Clicking opens a detail panel showing bio, episode list, and relationships. A search box filters nodes in real time. An edge-type filter dropdown isolates relationship types.

`/search` — A search bar over the full 52-episode corpus. Typing "What happened to the white serpent race?" shows three to five result cards, the top citing Episode 14 with the extinction passage highlighted. Clicking "View in Editor" navigates to that episode.

`/merge` — A three-pane merge view. Conflict regions highlighted red in both source panes. Clicking "Run AI Merge" produces the merged text within three seconds with a "Merge Summary" block. Below, the pre-generated Sora 2 scene preview MP4 plays with character voices.

`/localization` — A split-pane view with Hindi source on the left and a language tab bar (Tamil, Telugu, Bengali, Marathi). Each tab switch renders the correct script with the correct Noto Sans font. Play buttons trigger pre-cached tts-1-hd audio. Export downloads a .txt file.

`/production-agent` — A three-column layout with Agent Task Feed, Gantt Chart, and Location Cards visible on load. Clicking "Run Production Plan" starts an SSE stream. At step 7, one real GPT-4o-mini call streams a professional email character-by-character. The Gantt shows eight color-coded production tasks. Four location cards show names, cities, and INR costs.

Every asset — ten character portraits, three scene preview MP4 files, twelve multilingual TTS audio files, six per-character voice line MP3s, one merged audio track, cached AI review findings, cached dialogue rewrites, cached merge result, cached search results, and the production agent email — is pre-generated, stored in Supabase Storage or `/public/`, and verified playable before the team enters the judging room.

---

## Feature Completion Criteria

### Feature 1: Story Repository Dashboard

- [ ] Render `/dashboard` route without console errors in Chrome at 1440×900
- [ ] Display branch selector dropdown with exactly three branches: `main`, `episode-53-draft`, `merge-conflict-demo`
- [ ] Show minimum five commits per branch — each row shows 7-char hash, message, author, and relative timestamp
- [ ] Update the diff panel on commit click without a full page reload
- [ ] Apply green/red syntax highlighting to added/removed diff lines (not plain text)
- [ ] Show "Rollback" button only when a non-HEAD commit is selected
- [ ] Display a confirmation modal with commit hash and message before executing rollback
- [ ] Show a success toast "Rolled back to [hash] successfully" that auto-dismisses in 3 seconds
- [ ] Visually move the HEAD label to the rolled-back commit after confirmation
- [ ] Open a "New Branch" modal with a text input on button click
- [ ] Show the new branch in the dropdown immediately after creation without page refresh
- [ ] Render a file tree with at minimum 10 episode filenames including `ep53.md`
- [ ] Respond on `GET /api/git/branches` with HTTP 200 and 3 branches in under 200ms
- [ ] Respond on `GET /api/git/commits?branch=main` with HTTP 200 and 5+ commits in under 200ms
- [ ] Respond on `GET /api/git/diff/{hash}` with HTTP 200 and a non-empty diff string in under 200ms
- [ ] Respond on `POST /api/git/rollback` with `{ success: true }` in under 300ms
- [ ] Seed the "Draft Ep 53" commit diff with at least one line containing "white serpent" as an added line
- [ ] Seed the "serpent extinction lore" commit diff with at least one line containing "extinction" as an added line

### Feature 2: Script Editor + AI Review

- [ ] Mount a Monaco Editor instance (not a textarea) at `/editor` with Ep 53 content editable on load
- [ ] Populate episode selector with at minimum Ep 01, Ep 14, Ep 27, Ep 38, and Ep 53
- [ ] Load correct episode content into Monaco when a different episode is selected
- [ ] Enter a visible loading state (spinner or "Analyzing...") when "Run AI Review" is clicked
- [ ] Display exactly 3 findings for Ep 53 within 3 seconds from cache
- [ ] Display Finding 1 with a "Critical" severity badge styled in red at the top of the list
- [ ] Include "white serpent" AND at least one of "Ep 14", "Ep 27", or "Ep 38" in Finding 1's description
- [ ] Apply Monaco gutter decorations or inline underlines on at minimum 1 line after review loads
- [ ] Scroll Monaco to the annotated line when a finding is clicked in the review panel
- [ ] Show a tooltip with at minimum 10 characters of description when hovering annotated text
- [ ] Remove all Monaco decorations when "Clear Review" is clicked
- [ ] Return `cached: true` from `POST /api/review/analyze` for Ep 53 with zero calls to `api.openai.com`
- [ ] Seed `episodes` table with 53 rows, all with content exceeding 300 words
- [ ] Seed Eps 14, 27, and 38 content with at least one line referencing white serpent extinction
- [ ] Seed Ep 53 content with at least one line introducing a white serpent character

### Feature 3: Dialogue Rewriter

- [ ] Display a context menu on right-click when text is selected in Monaco
- [ ] Include "Rewrite Dialogue" in the context menu only when text is selected
- [ ] Show a loading state within 100ms of clicking "Rewrite Dialogue"
- [ ] Render a MonacoDiffEditor with two side-by-side panes labeled "Original" and "Rewrite" within 3 seconds from cache
- [ ] Display at minimum 3 distinct highlighted change regions in the diff view
- [ ] Replace the selected range in Monaco with rewritten text when "Accept" is clicked without altering surrounding text
- [ ] Show a "Rewrite applied" toast that auto-dismisses after Accept
- [ ] Leave Monaco text unchanged after "Reject" is clicked
- [ ] Restore original text via Ctrl+Z native Monaco undo after Accept
- [ ] Return `cached: true` from `POST /api/rewrite/dialogue` for both demo cache entries with zero OpenAI calls
- [ ] Return HTTP 422 with `{ error: "...", cached: false }` for uncached inputs (not 500)
- [ ] Seed `rewrite_cache` with at least 2 rows; each `rewritten_text` differs from `original_text` in at least 3 words

### Feature 4: Knowledge Graph

- [ ] Load `/knowledge-graph` with all 10 character nodes visible and no overlapping nodes within 2 seconds
- [ ] Display each node as a circular avatar with a pre-generated DALL-E 3 portrait (no broken image icons)
- [ ] Show at minimum 20 labeled directed relationship edges with arrowheads
- [ ] Dim non-neighbor nodes to 30% opacity or less within 100ms of hovering a node
- [ ] Open the Detail Panel within 200ms of clicking a node with no console errors
- [ ] Populate the Detail Panel with portrait, name, role, bio, episode list, and relationships — all five sections non-empty
- [ ] Filter nodes in real time without page reload when text is typed in the search box
- [ ] Hide non-matching edge types when a filter is selected and restore all on "Show All"
- [ ] Return `GET /api/graph/nodes-edges` with nodes array length = 10 and edges array length >= 20 in under 300ms
- [ ] Make zero live DALL-E or OpenAI calls during the graph navigation demo flow
- [ ] All 10 portrait image URLs return HTTP 200 when fetched directly

### Feature 5: Story Memory / RAG Search

- [ ] Show a search bar with placeholder text referencing the episode corpus on page load at `/search`
- [ ] Display a loading indicator between submit and results render
- [ ] Display each result card with episode number, title, excerpt, and "View in Editor" button
- [ ] Visually highlight matched keyword(s) in the excerpt
- [ ] Return Episode 14 as the top result for the query "white serpent extinction" with similarity score >= 0.80
- [ ] Return at least 4 distinct episodes in results for the query "Seraphina transformation"
- [ ] Navigate to the correct episode without a 404 when "View in Editor" is clicked
- [ ] Seed `episode_chunks` table with 200–700 rows with zero null embeddings
- [ ] Serve all 5 demo queries from `GET /api/search/cached` with zero live OpenAI embedding calls
- [ ] Return cached query results in under 500ms

### Feature 6: AI Merge + Scene Preview Video

- [ ] Display three panes labeled "Branch A: main", "Branch B: feature/ep53-rewrite", and "AI Merged Result"
- [ ] Highlight at least one conflict region in red/orange in both source panes
- [ ] Populate the merged result pane within 3 seconds of clicking "Run AI Merge" from cache
- [ ] Display a "Merge Summary" block containing the words "conflict" or "resolved" and a continuity reference
- [ ] Show a toast with a fake commit hash when "Accept Merge" is clicked
- [ ] Confirm the MP4 file at `/public/demo-assets/scene-preview-ep53.mp4` is playable (ffprobe exits 0)
- [ ] Confirm the MP4 has video duration between 8 and 60 seconds at minimum 720p resolution
- [ ] Confirm an audio stream exists in the MP4 (ffprobe confirms audio track present)
- [ ] Auto-play the pre-generated video within 2 seconds of clicking "Generate Preview"
- [ ] Play the correct individual TTS line audio when its play button is clicked (no HTTP 404)
- [ ] Play the full ffmpeg-merged audio track when "Play Full Scene Audio" is clicked
- [ ] Return `"source": "cached"` from `POST /api/video/generate` confirming no live Sora call

### Feature 7: Multilingual Localization

- [ ] Render `/localization` without crashing at the production Vercel URL
- [ ] Show all four language tabs (Tamil, Telugu, Bengali, Marathi) as clickable elements
- [ ] Update the right pane content without a full page reload when a language tab is clicked
- [ ] Render Hindi source text in Noto Sans Devanagari with no tofu or boxes in Chrome
- [ ] Render Tamil translation in Noto Sans Tamil with no tofu or boxes
- [ ] Render Telugu translation in Noto Sans Telugu with no tofu or boxes
- [ ] Render Bengali translation in Noto Sans Bengali with no tofu or boxes
- [ ] Show audio play buttons on at least the first 3 dialogue lines in all 4 languages
- [ ] Play the correct-language audio when any play button is clicked (no 404, no CORS)
- [ ] Download a non-empty `.txt` file containing translated text when the Export button is clicked
- [ ] Return JSON with `scenes` array length >= 3 from `/api/localization/episode/1/{lang}` for all four language codes
- [ ] Confirm `localizations` table has at least 60 rows total (15 per language)
- [ ] Confirm zero live OpenAI TTS calls during the demo sequence

### Feature 8: Production Agent

- [ ] Render `/production-agent` without crashing at the production Vercel URL
- [ ] Show the three-column layout at 1280×720 without a horizontal scrollbar
- [ ] Render a Gantt chart with at least 8 task rows as actual colored horizontal bars
- [ ] Show at least 4 location cards each displaying name, city, and INR cost on page load
- [ ] Start the SSE connection and begin streaming agent steps when "Run Production Plan" is clicked
- [ ] Display agent steps sequentially with at least 600ms delay between each step
- [ ] Show a spinner-to-checkmark transition on each step card
- [ ] Fire exactly one real GPT-4o-mini API call at the "Drafting executive email" step
- [ ] Stream the email output character-by-character (not a single batch append)
- [ ] Include a Subject line, at least 100 words of body text, and a reference to "Naagin Ka Badla" in the streamed email
- [ ] Show a "Copy Email" button after the stream completes that copies to clipboard without error
- [ ] Reset the feed cleanly and replay when "Run Production Plan" is clicked a second time
- [ ] Return Content-Type `text/event-stream` from `GET /api/agent/run`
- [ ] Confirm the GPT-4o-mini model is used; single email call costs under $0.01

---

## Master Task List

### T1 — Environment & Setup

**T1-001** Initialize Next.js 14 App Router project with TypeScript using `create-next-app`
**T1-002** Install and configure shadcn/ui; add Button, Card, Badge, Dialog, Tabs, Tooltip, ScrollArea, DropdownMenu, Select, Skeleton, Toast components
**T1-003** Install Monaco Editor (`@monaco-editor/react`), Cytoscape.js with `cytoscape-fcose`, `react-cytoscapejs`, and Framer Motion
**T1-004** Configure `next.config.js` with Supabase and OpenAI CDN image domains, `experimental.serverActions`, and `ssr: false` dynamic import aliases
**T1-005** Add Noto Sans, Noto Sans Tamil, Noto Sans Telugu, Noto Sans Bengali, and Noto Sans Devanagari to `globals.css` via Google Fonts `@import`
**T1-006** Initialize FastAPI project with `uv`; create `app/` package with `routers/`, `services/`, `models/`, `db/`, `utils/` subdirectories
**T1-007** Write `.env.example` listing all required keys: `OPENAI_API_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `DATABRICKS_HOST`, `DATABRICKS_TOKEN`, `DATABRICKS_WAREHOUSE_ID`, `DATABRICKS_VECTOR_INDEX`, `FFMPEG_PATH`, `ASSETS_DIR`, `ALLOWED_ORIGINS`
**T1-008** Create singleton client modules: `app/clients/openai_client.py` (AsyncOpenAI), `app/clients/supabase_client.py`, `app/clients/databricks_client.py` (WorkspaceClient)
**T1-009** Add `CORSMiddleware` to FastAPI app accepting `localhost:3000` and the Vercel production domain
**T1-010** Create `/lib/api.ts` base fetch wrapper with typed responses and error handling; create `/lib/constants.ts` with story ID, episode count, and character list
**T1-011** Create `/types/index.ts` with TypeScript interfaces for Commit, Branch, Character, Episode, GraphNode, GraphEdge, Translation, FindingAnnotation, RewriteCache, and SearchResult
**T1-012** Create `/public/cache/` directory structure for offline demo JSON files: `commits.json`, `characters.json`, `graph.json`, `episodes_index.json`, `translations.json`, `video_url.json`, `merge_diff.json`, `search_results.json`

---

### T2 — Database & Schema

**T2-001** Enable `pgvector` extension in Supabase: `CREATE EXTENSION IF NOT EXISTS vector;`
**T2-002** Create `stories` table: `id uuid PK`, `title text`, `genre text`, `created_at timestamptz`
**T2-003** Create `branches` table: `id uuid PK`, `story_id uuid FK`, `name text`, `head_commit_id uuid`, `is_default bool`, `created_at timestamptz`
**T2-004** Create `commits` table: `id uuid PK`, `story_id uuid FK`, `branch_id uuid FK`, `short_hash char(7)`, `message text`, `author text`, `parent_commit_id uuid`, `created_at timestamptz` — use static timestamps (not `now()`)
**T2-005** Create `episodes` table: `id uuid PK`, `story_id uuid FK`, `episode_number int`, `title text`, `content text`, `word_count int`, `created_at timestamptz`
**T2-006** Create `review_cache` table: `id uuid PK`, `episode_id uuid FK`, `findings jsonb`, `model_used text`, `is_cached bool DEFAULT true`, `created_at timestamptz`
**T2-007** Create `rewrite_cache` table: `id uuid PK`, `episode_id uuid FK`, `original_text text`, `rewritten_text text`, `tone text`, `is_cached bool DEFAULT true`
**T2-008** Create `characters` table: `id uuid PK`, `story_id uuid FK`, `name text`, `role text`, `bio text`, `traits_json jsonb`, `portrait_url text`, `first_appearance_ep int`, `episode_ids int[]`
**T2-009** Create `character_relationships` table: `id uuid PK`, `source_character_id uuid FK`, `target_character_id uuid FK`, `relationship_type text`, `evidence_episode_ids int[]`
**T2-010** Create `episode_chunks` table: `id uuid PK`, `episode_id uuid FK`, `chunk_index int`, `chunk_text text`, `scene_reference text`, `embedding vector(1536)`
**T2-011** Create `search_cache` table: `id uuid PK`, `query_text text`, `query_hash text`, `results_json jsonb`, `created_at timestamptz`
**T2-012** Create `localizations` table: `id uuid PK`, `episode_id int FK`, `language varchar(5)`, `scene_number int`, `speaker text`, `dialogue_original text`, `dialogue_translated text`, `audio_url text`
**T2-013** Create `merge_results` table: `id uuid PK`, `branch_a text`, `branch_b text`, `merged_content text`, `merge_summary text`, `conflict_count int`, `created_at timestamptz`
**T2-014** Create IVFFlat index on `episode_chunks.embedding`: `CREATE INDEX ON episode_chunks USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);`
**T2-015** Write `migrations/001_initial_schema.sql` combining all DDL; write `migrations/002_seed_indexes.sql` for all FK and performance indexes

---

### T3 — Seed Data & Story Universe

**T3-001** Write `/data/seed/universe.md` defining serpent mythology rules, Naag Lok geography, transformation conditions, and the Great Purge that extinguished white serpents
**T3-002** Write 10 character JSON profiles in `/data/seed/characters/*.json` with: name, role, age, physical description (for consistent DALL-E prompts), bio, powers, arc summary, key episodes
**T3-003** Write `/data/seed/inconsistencies/retcon_white_serpent.md` documenting the exact sentences in Eps 14, 27, 38 establishing extinction and the exact sentence in Ep 53 that contradicts them
**T3-004** Write `/data/seed/git/commits.json` with 15+ simulated commits across three branches — each with 7-char hex hash, author (Arjun or Sneha), static timestamp, plausible message
**T3-005** Write episode content for Eps 1–13 (minimum 300 words each) in plain-text screenplay format
**T3-006** Write Eps 14, 27, 38 — each must contain at least one sentence explicitly establishing white serpent extinction
**T3-007** Write episode content for Eps 15–26, 28–37, 39–52 (minimum 300 words each)
**T3-008** Write Ep 53 manually — include the contradicting line; mark file with `canonical_conflict: true` in metadata
**T3-009** Write `/data/seed/graph/nodes.json` (10 character nodes + 8 location nodes + 3 faction nodes) and `/data/seed/graph/edges.json` (minimum 60 relationship edges)
**T3-010** Write `/data/seed/dialogue/demo_input_line.json` with the specific Ep 53 dialogue line used for the Dialogue Rewriter demo, plus 5 lines of surrounding context
**T3-011** Write `scripts/seed/seed_all.py` master seed script inserting all data into Supabase in dependency order

---

### T4 — Embedding Pipeline & RAG

**T4-001** Write `scripts/pipeline/chunk_episodes.py` — flatten all 53 episode content strings into 500-token overlapping chunks with 50-token overlap; output `/data/seed/rag/corpus.jsonl`
**T4-002** Write `scripts/pipeline/embed_corpus.py` — read `corpus.jsonl`, call OpenAI `text-embedding-3-small` in batches of 100 with retry/backoff; write `/data/seed/rag/embeddings.jsonl`
**T4-003** Run `embed_corpus.py` — verify all chunk IDs have embeddings; log total token usage and cost
**T4-004** Write `scripts/pipeline/upsert_embeddings_supabase.py` — bulk upsert into `episode_chunks` in batches of 200
**T4-005** Run upsert script — confirm `SELECT COUNT(*) FROM episode_chunks WHERE embedding IS NULL` returns 0
**T4-006** Write `scripts/pipeline/cache_demo_search_results.py` — run 5 demo queries through live vector search; save each result to `search_cache`; verify Episode 14 is top result for "white serpent extinction"
**T4-007** Implement `app/services/rag_service.py` — `embed_query()`, `vector_search_supabase()`, `format_citations()`, `get_cached_results()`
**T4-008** Write `scripts/pipeline/validate_rag.py` — run test queries for each of the 5 demo queries; assert top results match expected episode numbers; output PASS/FAIL

---

### T5 — Backend API Endpoints

**T5-001** Implement `GET /health` returning status, version, and service connection states
**T5-002** Implement `GET /api/git/branches` — return 3 branches with commit counts in under 200ms
**T5-003** Implement `GET /api/git/commits?branch={name}` — ordered newest-first; return 400 if branch param missing
**T5-004** Implement `GET /api/git/diff/{commit_hash}` — return commit metadata + unified diff string; 404 for unknown hash
**T5-005** Implement `POST /api/git/rollback` — update `branches.head_commit_id`; return 400 for missing fields
**T5-006** Implement `POST /api/git/branches` — insert new branch row; return created branch object
**T5-007** Implement `GET /api/episodes` — return all 53 episodes index (id, episode_number, title, word_count)
**T5-008** Implement `GET /api/episodes/{id}` — return full episode content; 404 for unknown ID
**T5-009** Implement `POST /api/review/analyze` — check `review_cache` first; return with `cached: true` and zero OpenAI calls if cached
**T5-010** Implement `POST /api/rewrite/dialogue` — exact string match against `rewrite_cache`; return `cached: true` on hit; return 422 on miss
**T5-011** Implement `GET /api/graph/nodes-edges` — return Cytoscape-formatted nodes and edges in under 300ms
**T5-012** Implement `GET /api/characters/{id}` — full character detail with relationships; 404 for unknown ID
**T5-013** Implement `POST /api/search` and `GET /api/search/cached` — cached path reads from `search_cache` with zero embedding call
**T5-014** Implement `GET /api/merge/cached` — return pre-computed merge from `merge_results` table
**T5-015** Implement `POST /api/video/generate` — return pre-cached video URL with `"source": "cached"` for Ep 53; never call Sora live during demo
**T5-016** Implement `GET /api/video/tts-lines?episode={n}` — return list of speaker/text/audio_url objects
**T5-017** Implement `GET /api/localization/episode/{episode_id}/{lang}` — return scene-by-scene translation in under 300ms
**T5-018** Implement `POST /api/agent/run` as SSE endpoint streaming pre-cached step events with 800–1200ms delays, then making one real GPT-4o-mini call for the email step
**T5-019** Implement `GET /api/agent/locations` returning JSON with at least 4 location objects
**T5-020** Implement `GET /api/agent/gantt` returning JSON with at least 8 task objects

---

### T6 — AI Services & Pipelines

**T6-001** Implement `app/services/review_service.py` — `detect_retcons()`, `detect_plot_holes()`, `check_character_consistency()` — all check cache before calling GPT-4o
**T6-002** Write GPT-4o system prompt for script review in `prompts/review_system.txt` — includes character sheet, white serpent extinction canon, instruction to output structured JSON with severity, type, line_start, line_end, quote
**T6-003** Implement `app/services/rewrite_service.py` — `rewrite_dialogue(text, context, tone, model="gpt-4o-mini")` with few-shot prompt for Bollywood supernatural tone preservation
**T6-004** Implement `app/services/graph_service.py` — `extract_wikilinks()`, `build_graph_from_episodes()`, `generate_portrait_prompt()`, `generate_portrait()`
**T6-005** Implement `app/services/merge_service.py` — `detect_branch_conflicts()`, `merge_conflicting_scenes()` using GPT-4o; write merge system prompt in `prompts/merge_system.txt`
**T6-006** Implement `app/services/localization_service.py` — `translate_episode(text, target_language)` with GPT-4o; write language-specific prompts in `prompts/translation_{lang}.txt`
**T6-007** Implement `app/services/tts_service.py` — `generate_tts_voice(text, voice, output_path)` saving MP3; `generate_multilingual_tts(text, language)` mapping language code to voice
**T6-008** Implement `app/utils/ffmpeg.py` — `concat_audio(input_files_with_offsets, output_path)`, `mux_video_audio(video_path, audio_path, output_path)` using subprocess + shlex
**T6-009** Implement `app/services/agent_service.py` — `run_production_agent()` asyncio SSE coroutine; `draft_production_email()` real GPT-4o-mini call; `get_hardcoded_location_cards()`, `get_hardcoded_gantt_data()`
**T6-010** Implement `app/utils/asset_cache.py` — `get_cached_asset(key)` checks cache first; patch all AI service entry points to call this first

---

### T7 — Databricks Integration

**T7-001** Create Unity Catalog schema: `CREATE SCHEMA IF NOT EXISTS gitscript_ai.naagin_story;`
**T7-002** Write and run `/databricks/notebooks/01_create_tables.py` — creates Delta tables: `episodes`, `characters`, `rag_chunks`, `commits`, `translations`
**T7-003** Upload seed data to DBFS and run ingestion notebooks; verify row counts with `SELECT COUNT(*)` for each table
**T7-004** Run `OPTIMIZE gitscript_ai.naagin_story.rag_chunks ZORDER BY (episode_id);` after ingestion
**T7-005** Create Vector Search endpoint named `gitscript_ai_vs` (type STANDARD); wait for `ONLINE` status
**T7-006** Create Vector Search index `rag_chunks_vs_index` on `rag_chunks.embedding`, primary key `chunk_id`, sync mode `TRIGGERED`; wait for `READY` status
**T7-007** Write and run `/databricks/notebooks/07_test_vector_search.py` — similarity search for "white serpent extinction" must return Ep 14 or Ep 27 or Ep 38 in top 3 results
**T7-008** Create MLflow experiment `gitscript-rag-search`; log params and metrics; take screenshot for demo fallback
**T7-009** Implement `app/services/databricks_service.py` with `search_rag(query_text)` calling embed then VS SDK
**T7-010** Save all Databricks env vars to Railway; confirm `/health` returns `"databricks": "connected"`

---

### T8 — Pre-Generation Scripts (run before demo day)

**T8-001** Write and run `scripts/pregen/generate_portraits.py` — DALL-E 3 for all 10 characters; save to `/public/assets/portraits/{character_id}.png`; manually review all 10
**T8-002** Write `portraits/manifest.json` mapping character_id to portrait_path and generation timestamp
**T8-003** Write and run `scripts/pregen/generate_videos.py` — submit Sora 2 jobs for 3 demo scenes; poll until complete; download to `/public/assets/videos/scene_{id}.mp4`; verify with ffprobe
**T8-004** Write and run `scripts/pregen/generate_tts.py` — per-character voice TTS for all three demo scenes; save to `/public/assets/audio/tts_{scene_id}_{character_id}_{line_idx}.mp3`
**T8-005** Write and run `scripts/pregen/concat_audio.py` — ffmpeg concatenate individual TTS MP3s per scene with 0.3s silence gaps; output `dialogue_{scene_id}.mp3`
**T8-006** Write and run `scripts/pregen/merge_av.py` — ffmpeg mux each scene MP4 with its dialogue MP3; output `/public/assets/final_videos/preview_{scene_id}.mp4`; manually play each final MP4
**T8-007** Write and run `scripts/pregen/translate_scenes.py` — GPT-4o translate 3 demo scenes into Tamil, Telugu, Bengali, Marathi (12 total calls); save to `/data/pregen/translations/{scene_id}_{lang}.json`; spot-check one per language
**T8-008** Write and run `scripts/pregen/generate_multilingual_tts.py` — tts-1-hd for all 12 translated scene files; save to `/public/assets/audio/multilingual/tts_{scene_id}_{lang}.mp3`; verify all 12 with ffprobe
**T8-009** Write and run `scripts/pregen/cache_retcon_detection.py` — GPT-4o review of Ep 53 against canon; save to `/data/pregen/cache/retcon_ep53.json`; verify white serpent finding has severity "critical"
**T8-010** Write and run `scripts/pregen/cache_merge_result.py` — GPT-4o merge of both Ep 53 branch versions; cache to `/data/pregen/cache/merge_ep53.json`; verify coherent output
**T8-011** Write and run `scripts/pregen/cache_dialogue_rewrite.py` — GPT-4o-mini rewrite of demo input line; cache to `/data/pregen/cache/dialogue_rewrite_demo.json`; upsert both demo lines into `rewrite_cache` table
**T8-012** Write and run `scripts/pregen/cache_production_email.py` — GPT-4o-mini production email generation; cache to `/data/pregen/cache/production_email.json`
**T8-013** Write `scripts/pregen/run_all_pregen.sh` — master shell script invoking all pregen scripts in dependency order with `set -e`
**T8-014** Write `scripts/pregen/verify_all_assets.py` — assert every required file exists and is non-zero bytes; exit non-zero on any missing file

---

### T9 — Frontend: Layout & Navigation

**T9-001** Build root layout `app/layout.tsx` with font class injection, ThemeProvider wrapper, and global providers
**T9-002** Build `<Sidebar>` with logo, nav links for all 8 feature routes, active link highlight, and collapse toggle
**T9-003** Build `<TopBar>` with story title, episode count badge, theme toggle, and Demo Mode indicator
**T9-004** Create all page route files: `dashboard`, `editor`, `graph`, `search`, `merge`, `localization`, `agent`
**T9-005** Implement `useDemoCache` custom hook — when `NEXT_PUBLIC_DEMO_MODE=true`, return data from `/public/cache/*.json` files instead of fetching from Railway
**T9-006** Wire all API fetch calls through `useDemoCache`; populate `/public/cache/` with all pre-generated JSON so the full demo works offline
**T9-007** Build `<PageTransition>` Framer Motion wrapper; wrap root layout children in `<AnimatePresence>` for fade + slide on route change
**T9-008** Build `app/not-found.tsx` 404 page; add `metadata` exports to all page files

---

### T10 — Frontend: Script Editor & Git Features

**T10-001** Build `DashboardPage` two-column layout; build `<BranchSelector>` dropdown wired to `GET /api/git/branches` with `useDemoCache` fallback
**T10-002** Build `<CommitList>` and `<CommitCard>` — each card shows 7-char monospace hash, author, message, relative timestamp; wire to `GET /api/git/commits?branch={name}`
**T10-003** Build `<DiffModal>` dialog using `MonacoDiffEditor` in read-only mode; wire to `GET /api/git/diff/{hash}` on "View Diff" click
**T10-004** Build `<RollbackButton>` with `<AlertDialog>` confirmation; wire to `POST /api/git/rollback`; update HEAD label in commit list on success
**T10-005** Build `<CreateBranchButton>` with name input dialog; wire to `POST /api/git/branches`; add new branch to dropdown without page refresh
**T10-006** Build `EditorPage` full-height layout; configure Monaco with `theme: "vs-dark"`, `wordWrap: "on"`, `fontSize: 14`; dynamically import with `ssr: false`
**T10-007** Build `<EpisodeSelector>` tabs/dropdown; wire to `GET /api/episodes/{id}` and call Monaco `setValue()` on selection
**T10-008** Build `<AIReviewPanel>` with "Run AI Review" button and `<ReviewAnnotationList>`; apply Monaco `deltaDecorations()` for gutter icons; implement Monaco hover provider for annotation tooltips
**T10-009** Build `<TextSelectionContextMenu>` capturing Monaco right-click; add "Rewrite Dialogue" option shown only when text is selected
**T10-010** Build Rewriter flow with `MonacoDiffEditor` (side-by-side, `renderSideBySide: true`); wire "Rewrite Dialogue" to `POST /api/rewrite/dialogue`; Accept wires to `editor.executeEdits()` replacing selection

---

### T11 — Frontend: Knowledge Graph & Story Memory

**T11-001** Build `GraphPage` with Cytoscape canvas (75% width) and `<NodeDetailPanel>` sidebar (25%); dynamically import Cytoscape with `ssr: false`
**T11-002** Initialize Cytoscape with `cytoscape-fcose` layout; define stylesheet with circular nodes using `background-image` for portrait URLs; color edges by relationship type
**T11-003** Load graph data from `GET /api/graph/nodes-edges` with `useDemoCache` fallback; implement node click handler populating `<NodeDetailPanel>` via `GET /api/characters/{id}`
**T11-004** Build `<GraphToolbar>` with Search input wired to Cytoscape `cy.filter()`, Filter dropdown hiding edges by type, "Show All" button, zoom controls
**T11-005** Build `MemoryPage` with centered `<SearchInput>` and `<SearchResultList>`; wire to `GET /api/search/cached` for 5 demo queries; pre-load "white serpent extinction" result on mount
**T11-006** Build `<SearchResultCard>` with episode number badge, title, similarity score, excerpt with highlighted query terms, and "View in Editor" link

---

### T12 — Frontend: Video Player & Asset Generation

**T12-001** Build `MergePage` three-pane layout — left/right source panes (Monaco read-only) and center merged pane (Monaco editable); highlight conflict regions red in source panes
**T12-002** Wire "Run AI Merge" to `GET /api/merge/cached`; populate merged pane; apply green highlight to resolved regions; show `<MergeSummary>` block
**T12-003** Build `<VideoPlayer>` using native HTML5 `<video>` with custom controls overlay: Play/Pause, seek bar, time display, volume, fullscreen; wire `src` to `/public/demo-assets/scene-preview-ep53.mp4`
**T12-004** Build `<TTSAudioPlayer>` with character speaker labels and individual play buttons per line; wire audio URLs to pre-cached TTS files
**T12-005** Wire "Generate Preview" button to `POST /api/video/generate`; auto-play on response within 2 seconds; show "Download MP4" button with HTML `download` attribute

---

### T13 — Frontend: Multilingual & Production Agent

**T13-001** Build `LocalizationPage` with `<LanguageTabs>` (Tamil, Telugu, Bengali, Marathi) and `<LocalizationSplitPane>`
**T13-002** Apply correct Noto Sans font class per language tab selection; set correct `lang` and `dir` HTML attributes on translation pane
**T13-003** Wire tab selection to `GET /api/localization/episode/{id}/{lang}` with `useDemoCache` fallback; build `<AudioPreviewButton>` per dialogue line playing pre-cached TTS MP3
**T13-004** Build `AgentPage` three-column grid layout — Column 1: task checklist with spinner→checkmark transitions; Column 2: hardcoded `<GanttChart>` as CSS/SVG horizontal bars with 8 tasks; Column 3: hardcoded `<LocationCard>` grid with 4+ entries visible on page load
**T13-005** Implement `<SSEStreamPanel>` using `EventSource` connecting to `GET /api/agent/run`; render each event as a new line with auto-scroll; show blinking cursor while active
**T13-006** Wire the "Drafting executive email" SSE step to expand an inline email card rendering GPT-4o-mini token stream character-by-character; show "Copy Email" button after stream completes

---

### T14 — Deployment & Infrastructure

**T14-001** Write `Dockerfile` for FastAPI: Python 3.11-slim base, `apt-get install ffmpeg`, copy app, `uvicorn` entrypoint
**T14-002** Write `railway.toml` with build/deploy stanzas, health check path `/health`, restart policy `always`
**T14-003** Set all Railway environment variables from `.env.example`
**T14-004** Configure Supabase Storage bucket `tts-audio` with public read access; upload all TTS MP3s; verify each URL returns HTTP 200
**T14-005** Configure Vercel project with framework Next.js, Node 20.x; set `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
**T14-006** Add `vercel.json` with `rewrites` proxying `/api/*` to Railway backend URL to avoid CORS in production
**T14-007** Commit all pre-generated assets to repo or upload to Vercel CDN: portraits, videos, audio, cache JSON files
**T14-008** Confirm production Vercel URL returns HTTP 200 for all 8 feature routes; confirm Railway URL returns HTTP 200 on `/health`; tag final commit `git tag demo-day-v1.0`

---

### T15 — Demo Verification & Rehearsal

**T15-001** Write `scripts/demo_prep/smoke_test.sh` — curl all 10 major API endpoints; assert HTTP 200; assert `cached: true` on review, rewrite, merge, and search endpoints
**T15-002** Run smoke test against Railway production URL; fix any 4xx/5xx before proceeding
**T15-003** Run `scripts/demo_prep/verify_asset_urls.sh` — HTTP 200 check on all 10 portrait URLs, 3 video URLs, 12 multilingual TTS URLs, and 6 character voice line URLs
**T15-004** Run `ffprobe` on `scene-preview-ep53.mp4`: confirm duration 8–60s, resolution >= 720p, audio stream present
**T15-005** Run the complete 8-feature demo flow in one continuous pass on the demo machine and browser; time the total; document any step taking over 3 seconds
**T15-006** Disconnect WiFi and repeat the full demo flow; confirm all 8 features work from cached assets without network calls
**T15-007** Prepare `/docs/demo_cheat_sheet.md`: exact text of both dialogue rewrite cache entries, exact search queries to type, which episode to select per feature
**T15-008** Prepare fallback assets: screenshot of each feature in working state saved to `/docs/fallbacks/feature_{1-8}.png`; record full demo screen-capture to `/docs/fallbacks/full_demo_recording.mp4`

---

## Pre-Demo Asset Checklist

Every item must exist and be verified before entering the judging room.

### Character Portraits (11 files)

- [ ] `/public/assets/portraits/priya_sharma.png` (512×512, non-zero, visually reviewed)
- [ ] `/public/assets/portraits/vikram_malhotra.png`
- [ ] `/public/assets/portraits/arjun_nair.png`
- [ ] `/public/assets/portraits/sneha_desai.png`
- [ ] `/public/assets/portraits/naagin_devi.png`
- [ ] `/public/assets/portraits/inspector_rahul.png`
- [ ] `/public/assets/portraits/dr_meera.png`
- [ ] `/public/assets/portraits/rajan_seth.png`
- [ ] `/public/assets/portraits/kavya_iyer.png`
- [ ] `/public/assets/portraits/white_serpent.png`
- [ ] `/public/assets/portraits/manifest.json` (maps all character IDs to URLs)

### Scene Preview Video and Audio (8 files)

- [ ] `/public/demo-assets/scene-preview-ep53.mp4` (8–60s, 720p+, audio stream present, plays in Chrome)
- [ ] `/public/demo-assets/scene-audio-ep53.mp3` (10s+ duration, ffprobe exits 0)
- [ ] `/public/demo-assets/tts/seraphina_line1.mp3`
- [ ] `/public/demo-assets/tts/seraphina_line2.mp3`
- [ ] `/public/demo-assets/tts/seraphina_line3.mp3`
- [ ] `/public/demo-assets/tts/arjun_line1.mp3`
- [ ] `/public/demo-assets/tts/arjun_line2.mp3`
- [ ] `/public/demo-assets/tts/antagonist_line1.mp3`

### Multilingual TTS Audio (12 files)

- [ ] `tts_scene1_ta.mp3`, `tts_scene1_te.mp3`, `tts_scene1_bn.mp3`, `tts_scene1_mr.mp3`
- [ ] `tts_scene2_ta.mp3`, `tts_scene2_te.mp3`, `tts_scene2_bn.mp3`, `tts_scene2_mr.mp3`
- [ ] `tts_scene3_ta.mp3`, `tts_scene3_te.mp3`, `tts_scene3_bn.mp3`, `tts_scene3_mr.mp3`

### Pre-Cached AI Outputs (5 files)

- [ ] `/data/pregen/cache/retcon_ep53.json` — contains "critical" severity white serpent finding with references to Eps 14/27/38
- [ ] `/data/pregen/cache/merge_ep53.json` — contains merged_content, merge_summary mentioning "2 conflicts"
- [ ] `/data/pregen/cache/dialogue_rewrite_demo.json` — rewritten text differs from original in 3+ words
- [ ] `/data/pregen/cache/production_email.json` — contains subject and 200-300 word body referencing "Naagin Ka Badla"
- [ ] `/public/cache/search_results.json` — 5 demo queries; Ep 14 is top result for extinction query

### Demo Cache JSON (offline mode)

- [ ] `/public/cache/commits.json` — 15 commits across 3 branches with correct messages and static timestamps
- [ ] `/public/cache/characters.json` — 10 characters with portrait URLs and relationship data
- [ ] `/public/cache/graph.json` — Cytoscape-formatted nodes and edges
- [ ] `/public/cache/episodes_index.json` — 53 episodes with id, number, title, word_count
- [ ] `/public/cache/translations.json` — 3 scenes in 4 languages with audio_url per line
- [ ] `/public/cache/video_url.json` — `{ "video_url": "/demo-assets/scene-preview-ep53.mp4", "source": "cached" }`
- [ ] `/public/cache/merge_diff.json` — merged Ep 53 content with conflict and resolution highlights

### Database State (verify via Supabase SQL editor)

- [ ] `SELECT COUNT(*) FROM episodes` = 53
- [ ] `SELECT COUNT(*) FROM characters` = 10
- [ ] `SELECT COUNT(*) FROM branches` = 3
- [ ] `SELECT COUNT(*) FROM commits` >= 15
- [ ] `SELECT COUNT(*) FROM episode_chunks WHERE embedding IS NULL` = 0
- [ ] `SELECT COUNT(*) FROM episode_chunks` between 200 and 700
- [ ] `SELECT COUNT(*) FROM review_cache WHERE is_cached = true` >= 1
- [ ] `SELECT COUNT(*) FROM rewrite_cache WHERE is_cached = true` >= 2
- [ ] `SELECT COUNT(*) FROM localizations` >= 60
- [ ] `SELECT COUNT(*) FROM search_cache` >= 5

### Infrastructure State

- [ ] Railway `/health` returns HTTP 200 with `{ "status": "ok" }`
- [ ] Vercel production URL returns HTTP 200 on all 8 feature routes
- [ ] Databricks Vector Search index status = ONLINE
- [ ] Databricks SQL Warehouse is not in Terminated state
- [ ] Supabase Storage bucket `tts-audio` has public read access enabled
- [ ] OpenAI account has >= $5 remaining credits
- [ ] No Railway deployment in progress
- [ ] No Vercel build in progress

### Documentation

- [ ] `/docs/demo_cheat_sheet.md` — exact dialogue line text for rewrite demo, exact search queries, step-by-step click sequence
- [ ] `/docs/fallbacks/feature_1.png` through `feature_8.png` — 8 screenshots of working features
- [ ] `/docs/fallbacks/full_demo_recording.mp4` — screen-captured full demo run

---

## Risk Register

### Risk 1: Sora 2 video job fails or API is unavailable

Likelihood: High. Sora 2 is in limited access and jobs can fail.
Mitigation: Run Sora jobs 12+ hours before the demo. If unavailable, substitute a royalty-free Bollywood-style stock clip stored at the same file path. The audio pipeline still works. Narrate: "This is where Sora generates the scene; we have a placeholder clip while we await full API access."
Fallback file: `/docs/fallbacks/scene_preview_fallback.mp4`

### Risk 2: Demo WiFi drops mid-presentation

Likelihood: Medium. Conference venue WiFi is unreliable.
Mitigation: Implement `NEXT_PUBLIC_DEMO_MODE=true` routing every API call through `/public/cache/*.json` files. Test offline mode 24 hours before the demo. Pre-load all 8 tabs before entering the room. Keep a hotspot as backup. The one live GPT call in Feature 8 can also fall back to the cached email.

### Risk 3: Monaco Editor or Cytoscape.js fails to mount in production build

Likelihood: Medium. SSR incompatibility is a common Next.js issue.
Mitigation: Both must use `next/dynamic` with `ssr: false` — verify this during T14 deployment. Test the production Vercel build (not dev server) at least 6 hours before the demo. If Monaco fails, fall back to a styled `<textarea>` with a screenshot overlay. If Cytoscape fails, serve a pre-rendered static graph screenshot.

### Risk 4: OpenAI API credits exhausted or key rate-limited during demo

Likelihood: Low but catastrophic.
Mitigation: Check remaining credits 30 minutes before the demo; document in `/docs/demo_day_budget.md`. The one email call costs under $0.001. If the call fails live, the pre-cached email in `/data/pregen/cache/production_email.json` is returned instead, rendered from cache.

### Risk 5: Databricks Vector Search index is cold or in degraded state

Likelihood: Medium. Hackathon workspaces may auto-suspend.
Mitigation: Run a warm-up query against the VS endpoint no more than 10 minutes before the demo. All 5 demo search queries are pre-cached in `search_cache` — the demo UI calls `GET /api/search/cached`, not the live VS endpoint. If VS is terminated, cached results still display correctly.
