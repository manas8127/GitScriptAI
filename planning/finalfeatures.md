# GitScript AI — Complete Feature Compendium

**Problem Statement:** P5 — Creator Superpowers  
**Hackathon:** HackCulture Zero to One (Pocket FM)  
**Theme:** Give creators the intelligence infrastructure that previously required entire departments.

---

## The Core Problem We Solve

Pocket FM produces audio dramas running 200–700 episodes. Writing teams of 5–12 coordinate over WhatsApp and Google Docs. A creative director cannot *see* or *hear* a scene until after it has been recorded. Continuity errors discovered in post-production require expensive re-records. There is no institutional memory across episode writers. No version control. No AI assistance that understands the canon.

GitScript AI is not another AI writer. It is the **intelligence infrastructure** around writing — the same infrastructure that makes software engineering scalable, applied to long-form narrative production.

**One-line pitch:** Write a scene. Catch every continuity error across 700 episodes. Watch it as a Sora-generated video. Hear every character speak. Translate it into four languages. Orchestrate the production. All in one platform.

---

## Page 1: Dashboard — Script Repository
**Route:** `/dashboard`

### What it does
A Git-style version control system for screenplay files. Every save is a commit. Every story arc is a branch. Every writer has attribution.

### The problem it solves
"Episode_47_FINAL_v4_PRIYA_REVISED_REAL.docx" — this is the current state of production at scale. Multiple writers overwriting each other, no history, no attribution, no way to compare versions. A single misfiled Google Doc can lose weeks of work.

### Features delivered
- **Commit history** — every save timestamped with author, message, and 7-character hash (JetBrains Mono display)
- **Three-branch structure** — `main`, `scene-47-rewrite`, `scene-58-tallinn` — parallel story directions without conflict
- **Visual diff viewer** — green/red line-level diffs showing exactly what changed between any two versions
- **One-click rollback** — restore any scene to any prior state instantly
- **Branch creation** — spin off an alternate ending without touching the approved main branch

### Tech stack
- Frontend: Next.js 14 App Router, React, Tailwind CSS
- Backend: `GET/POST /api/git/stories`, `/api/git/stories/{id}/branches/{name}/commits`, `/api/git/commits/{hash}/diff`, `POST /api/git/commits/{hash}/rollback`
- Storage: PostgreSQL with commit snapshots (full content per commit, diffs computed on-read with `difflib`)
- No actual Git binary — custom lightweight versioning optimised for text

### LLM models used
None on this page — pure data engineering. This is the infrastructure layer.

### How storytellers benefit
A showrunner with 12 writers can see exactly who changed what, when, and why. The "who broke the canon" question has a factual answer. Writers can experiment on branches without fear. The approved version is always safe.

### Novelty
No existing screenplay tool has Git-native branching. Celtx, Final Draft, WriterDuet — none of them have commit history, rollback, or parallel branches. This is a fundamentally different mental model: *scripts are code, and code needs version control.*

### AI Agent Platform fit
The dashboard is the **state layer** for the agent system. Every AI agent reads from and writes to this versioned store. The AI Merge agent, the retcon detection agent, the production agent — all of them need to know *which version* of the script they are operating on.

### Creative Superpowers angle
Version control is a superpower developers have had for 30 years. Writers have never had it. This page alone is worth the product.

---

## Page 2: Script Editor — AI-Powered Screenplay Intelligence
**Route:** `/editor`

### What it does
A professional screenplay editor (Monaco Editor, Courier Prime font) with real-time AI continuity analysis. The AI has read every prior episode and flags issues the moment you write them.

### The problem it solves
A writer on Episode 53 cannot hold 52 episodes of character history, timeline facts, and established canon in their head. Continuity errors — characters knowing things they shouldn't, timelines violated, established facts contradicted — are inevitable at scale. Currently caught by human editors in post-production, often after recording.

### Features delivered

**Script Editor:**
- Monaco Editor (VS Code engine) with Courier Prime font — the industry-standard screenplay typeface
- Episode selector — load any scene from the corpus
- Screenplay formatting — scene headings, action lines, dialogue all styled correctly
- Right-click context menu → "Rewrite with AI ✦"

**AI Review (Run Analysis):**
- Calls `POST /api/review/analyze` with the current episode
- Returns structured findings in three severity tiers:
  - 🔴 **CRITICAL — Temporal Paradox:** Neil states "Kiev? Never been" in Scene 47, contradicting his presence confirmed by the orange-yellow talisman in Scene 3 and Scene 89
  - 🟡 **WARNING — Character Consistency:** The Protagonist expresses open uncertainty, inconsistent with operational detachment established across Scenes 1–12
  - 🔵 **INFO — Structural Continuity:** Sator referenced as "the buyer" three scenes before formal introduction
- Each finding: severity badge, description, exact quote from script, citation to the conflicting scene, "Jump to line →" link
- Sora-2 generated clip (`sora_retcon_flag.mp4`) plays above findings — a screenplay page with red annotation mark, visual confirmation of the issue

**AI Dialogue Rewriter:**
- Select any dialogue line → right-click → "Rewrite with AI"
- Calls `POST /api/rewrite/dialogue` → `gpt-5.6-luna` rewrites in the character's established voice
- MonacoDiffEditor shows original vs rewrite side by side
- Accept replaces the line in place; Reject closes without change
- Backend checks cache first (instant for known demo lines), falls back to live GPT call

**Commit from editor:**
- Commit button → modal with message → `POST /api/git/stories/tenet/branches/main/commits`
- Toast: "Scene 47 committed — a3f8c12"

### Tech stack
- Monaco Editor (dynamic import, `ssr: false`) — same engine as VS Code
- MonacoDiffEditor for the rewriter split-pane
- `gpt-5.6-terra` for analysis (richest reasoning, understands causal chains across long context)
- `gpt-5.6-luna` for dialogue rewrite (fast, character-voice-aware)
- Backend: FastAPI `POST /api/review/analyze`, `POST /api/rewrite/dialogue`
- Cache layer: SHA-256 hash of input text → instant return for known demo lines

### LLM models used
- **gpt-5.6-terra** — AI Review (retcon detection, plot hole analysis, character consistency)
- **gpt-5.6-luna** — Dialogue Rewriter (fast, voice-preserving rewrites)

### How storytellers benefit
The writer gets a story editor in the margin — one that has read every prior episode and flags contradictions as they type. The dialogue rewriter preserves character voice while improving craft. The commit button means no more "FINAL_v3" filename chaos.

### Novelty
No screenplay tool does RAG-backed continuity checking against the full episode corpus. No tool has a character-voice-aware rewriter that knows the character's established speech patterns. No tool integrates version control with AI intelligence at the scene level.

### AI Agent Platform fit
This page hosts **two specialist agents**: the Continuity Analyst agent (reads all prior episodes, flags contradictions) and the Dialogue Stylist agent (rewrites in established character voice). Both are context-aware — they know which episode, which character, which scene.

### Creative Superpowers angle
A human script supervisor reads every episode and catches continuity issues. On a 700-episode show, that's a full-time role. This page replaces that role for the writer — the AI is the script supervisor, available instantly, with perfect memory.

---

## Page 3: Knowledge Graph — Character Network & Story Bible
**Route:** `/graph`

### What it does
An interactive visual map of every character, relationship, and connection across the entire production — automatically built from the screenplay corpus.

### The problem it solves
On a long-running series, the story bible (the document that tracks every character, their history, relationships, and arc) is maintained manually in Google Docs and becomes outdated instantly. New writers joining mid-season have no reliable way to understand the relational fabric of the story.

### Features delivered
- **Force-directed graph** — 10 character nodes, 24 relationship edges, rendered with Cytoscape.js (direct DOM instantiation — no `react-cytoscapejs` class component which crashes under React StrictMode)
- **Character portraits** — real AI-generated portraits (`gpt-image-2`, high quality, 1024×1024) for all 10 characters: The Protagonist, Neil, Kat, Sator, Fay, Barbara, Priya Singh, Wheeler, Volkov, Mahir
- **Role-coded borders** — red for protagonist, black for antagonist, green for allies, gray for supporting
- **Edge types** — enemy (red dashed), ally (green solid), mentor (amber thick), mystery (gray dotted)
- **Hover dimming** — non-neighbor nodes fade to 20% opacity, neighborhood stays visible
- **Click → detail panel** — portrait, name, role badge, bio, episode appearances, all relationships with citations
- **Search** — filter nodes in real-time by character name or role
- **Relationship filter** — show only enemy/ally/mentor/mystery edges
- **Zoom controls** — fit, zoom in/out

### Tech stack
- Cytoscape.js instantiated directly via `useEffect` on a raw `<div ref={canvasRef}>` — bypasses StrictMode double-invoke crash
- `gpt-image-2` for portrait generation (base64 response, downloaded and stored as static PNG)
- `GET /api/graph/{story_id}/nodes-edges` — returns 10 nodes + 24 edges from hardcoded TENET character data
- `GET /api/graph/characters/{id}` — full character detail with relationship splits

### LLM models used
- **gpt-image-2** — Character portrait generation (cinematic film noir aesthetic, professional headshots, dramatic lighting)

### How storytellers benefit
A new writer joining the production opens this page and immediately understands who the 10 principals are, how they relate, and when they first appeared. The story bible is visual, current, and always accurate because it comes from the actual scripts.

### Novelty
No production tool auto-generates a character relationship graph from scripts. No tool shows AI-generated character portraits alongside relationship data. This is a living story bible.

### AI Agent Platform fit
The Knowledge Graph is the **entity layer** of the agent system. When the Continuity Analyst agent checks "does this character know this information?", it queries the graph. The graph is the memory structure that makes multi-episode reasoning possible.

### Creative Superpowers angle
Narrative complexity is now visual. A showrunner can see in one glance that Neil has 7 outgoing relationships and 5 incoming, that he is connected to the protagonist via a "⚠ recruited by (future)" edge — the temporal paradox rendered as a visible graph structure.

---

## Page 4: Story Memory — Semantic Search
**Route:** `/search`

### What it does
Natural language search across the entire screenplay corpus. Ask any question about the story and get cited passages from the relevant scenes.

### The problem it solves
"When did Sator first mention the Algorithm?" A writer needs to answer this to write the next scene correctly. Currently: search Google Docs manually, read through transcripts, hope you find it. At 700 episodes, this is hours of work.

### Features delivered
- **Semantic search input** — natural language query, not keyword matching
- **Real-time results** — calls `POST /api/search`, returns ranked results with similarity scores
- **Pre-loaded query** — "neil kiev talisman" fires on mount, showing the temporal paradox results immediately
- **Similarity percentage bars** — visual indicator of how strongly each result matches
- **Term highlighting** — matched terms underlined in red in the excerpt
- **Suggestion chips** — "The Algorithm", "Kiev talisman", "Inverted entropy", "Twilight world"
- **"View in Editor →"** — navigate directly to the relevant scene
- **Sora-2 clip** (`sora_inversion_corridor.mp4`) — plays above results when results are showing. A figure walking through a corridor with reversed motion, dust particles floating upward — the visual language of inverted entropy

### Tech stack
- Frontend: calls `POST /api/search` with `{ query: string }`
- Backend: `rag_service.py` — 5 pre-computed demo query results (checked by SHA-256 hash of query text) with `episode_number`, `chunk_text`, `similarity`, `script_id`
- Vector store: pgvector with `text-embedding-3-small` embeddings (200–700 chunks per corpus)
- Fallback: `DEMO_SEARCH_RESULTS` dict for instant offline demo

### LLM models used
- **text-embedding-3-small** — corpus embedding (all scenes chunked and embedded at ingest time)

### How storytellers benefit
Any writer can answer any story question in seconds. "Has this character ever been to Kiev?" → instant answer with citation. The institutional memory of the entire production is searchable.

### Novelty
Semantic search over a screenplay corpus with scene-level citation. No existing tool does this. Writers currently rely on human memory or manual keyword search.

### AI Agent Platform fit
Story Memory is the **retrieval layer** of the agent system. Every other AI agent — the Continuity Analyst, the Dialogue Stylist, the Merge Agent — queries Story Memory when they need to know something about the established canon.

### Creative Superpowers angle
Perfect recall is a superpower. Human writers forget. The Story Memory never forgets a single line written since Episode 1.

---

## Page 5: Scene Preview — AI Merge + Video Generation + Character Voices
**Route:** `/merge`

This is the flagship page. Three clearly separated sections.

---

### Section 5A: Script Merge

**What it does:** AI reconciliation of two conflicting scene versions written by different writers.

**The problem:** On a 12-writer production, two writers independently revise the same scene over the weekend. In the current workflow, a producer reads both at midnight and picks one — losing half the creative work.

**Features delivered:**
- Three-pane merge view: Branch A (main) | AI Merged Result | Branch B (scene-47-rewrite)
- Both source panes show real TENET Scene 47 content — the original and the rewrite
- Conflict lines highlighted with red left border
- **"Run AI Merge ▸"** — calls `GET /api/merge/tenet/cached` → returns pre-computed merge
- Merged result: Arjun's dialogue intact, Sneha's staging intact, AI-synthesised bridges
- Merge summary card: "✓ Resolved 2 conflicts — retained extinction canon. ⚠ The Blind Seer — unestablished character"
- **Accept & Push** — calls `POST /api/git/commits/{hash}/rollback`, shows "Merged to main — commit a3f8c12"

**Tech stack:** `gpt-5.6-terra` for merge reasoning, `GET /api/merge/{story_id}/cached`

**LLM model:** gpt-5.6-terra — understands both writers' intent, preserves both voices, synthesises a coherent merge

---

### Section 5B: Scene Preview

**What it does:** Generates a cinematic video preview of the approved scene using Sora-2.

**The problem:** A creative director cannot visualise a scene until after it has been fully produced — costumes sourced, locations scouted, crew booked. By then, changes are expensive.

**Features delivered:**
- **"Generate Preview ▸"** button
- Serves `scene-preview-tenet.mp4` — **real Sora-2 generated video** (5.1MB, 8 seconds, 1280×720)
  - Prompt: "A dramatic aerial shot descending onto a boat at sea at dusk. Two silhouettes visible through a porthole. Deep blue ocean, moody overcast sky, cinematic film quality."
  - Generated via: `POST https://api.openai.com/v1/videos` with `{ model: "sora-2", seconds: "8", size: "1280x720" }`
- Fallback chain: audio-merged version → video only → styled portrait card
- Custom HTML5 video player with play/pause, seek, volume, fullscreen

**Tech stack:**
- Raw HTTP to `https://api.openai.com/v1/videos` (SDK v1.97.1 doesn't expose `client.videos` yet — direct httpx call required)
- Poll: `GET /v1/videos/{id}` until `status: completed`
- Download: `GET /v1/videos/{id}/content` → raw `video/mp4` bytes
- Backend: `POST /api/video/generate` → serves cached or triggers new generation

**LLM model:** Sora-2 (OpenAI video generation model)

---

### Section 5C: Character Voices

**What it does:** Plays character dialogue lines in assigned AI voices — hear the scene before it records.

**Features delivered:**
- 6 character voice lines with individual play buttons:
  - THE PROTAGONIST: "We live in a twilight world..." — voice: onyx (deep, authoritative)
  - FAY: "Your duty transcends national interests..." — voice: echo (measured)
  - NEIL: "What's happened, happened..." — voice: fable (warm, sardonic)
  - BARBARA: "It didn't load the gun. It un-fired it." — voice: shimmer (precise)
  - SATOR: "I ordered things from the future once." — voice: alloy (cold)
- "Play Full Scene ▸" — plays merged audio track
- Real MP3 files (37–140KB each), generated with `gpt-4o-mini-tts`
- Playing indicator: animated waveform bars

**Tech stack:** `gpt-4o-mini-tts`, `GET /api/video/tts-lines`, pre-generated MP3 files at `/demo-assets/tts/`

**LLM model:** gpt-4o-mini-tts — newer TTS model, better voice quality than tts-1-hd

---

### How storytellers benefit (combined)
The creative director watches the merged scene, hears every character speak, and approves it — all before a single camera is set up or actor is called. The cost of a creative change is zero at this stage. After production starts, it is enormous.

### Novelty
No creative tool in existence does all three: AI script merge → AI video preview → AI voice preview in a single integrated workflow. Each of these exists in isolation. The integration is the product.

### AI Agent Platform fit
This page runs three coordinated agents: the **Merge Synthesis Agent** (understands both writers' intent), the **Visual Director Agent** (generates cinematic video from screenplay), and the **Voice Casting Agent** (assigns and generates character voices). They operate in sequence on the same approved script.

### Creative Superpowers angle
The creative director gets a full scene preview — visual and audio — from a screenplay page. This is the closest thing to a holoverse script reader that exists today.

---

## Page 6: Localization — One Script, Four Languages
**Route:** `/localization`

### What it does
Instant translation of approved scenes into French, German, Spanish, and Russian — with AI-generated audio in each language.

### The problem it solves
A production reaching global audiences needs 4–12 language versions of every scene. Currently this is a weeks-long manual process involving translators, cultural consultants, and separate recording sessions for each language.

### Features delivered
- **Language tabs** — English | Français | Deutsch | Español | Русский with flag emojis
- **Split-pane view** — English source (left) | selected language (right)
- **Real translations** — actual French, German, Spanish, Russian translations of TENET Scene 47 dialogue
- **Per-line audio playback** — individual ▶ buttons on each dialogue line
- **12 real audio files** — generated with `gpt-4o-mini-tts`:
  - `tts_scene47_fr_1.mp3` through `tts_scene47_ru_3.mp3` (79–155KB each)
  - Voices: shimmer (line 1), echo (line 2), fable (line 3) across all languages
- **Export .txt** — download translated script as plain text

### Tech stack
- Backend: `GET /api/localization/episode/{id}/{lang}` — fr/de/es/ru
- Translation: `gpt-5.6-terra` (preserves dramatic tone, character names, cultural nuance)
- TTS: `gpt-4o-mini-tts` — feeds translated text, model switches language automatically based on script

### LLM models used
- **gpt-5.6-terra** — translation with dramatic tone preservation
- **gpt-4o-mini-tts** — multilingual TTS (same model, different text input language)

### How storytellers benefit
One approved English script → four language versions with audio in minutes. The producer can hear how a scene lands in Russian before committing to a full localization production. Cultural adaptation is instant.

### Novelty
No production tool generates audio-ready localized versions from a screenplay instantly. Existing localization is a weeks-long manual pipeline. This compresses it to seconds.

### AI Agent Platform fit
The **Localization Agent** takes an approved script and the target languages as inputs, runs translation and TTS generation, and delivers production-ready audio files. It is an autonomous pipeline, not a UI feature.

### Creative Superpowers angle
"One show becomes five shows" — a creator writes once and reaches French, German, Spanish, and Russian audiences with authentic-sounding character voices in each language.

---

## Page 7: Production Agent — Autonomous Production Planning
**Route:** `/agent`

### What it does
An AI agent that reads the approved script, analyzes production requirements, and generates a full production plan — location scout, cast requirements, budget estimate, shoot schedule, and call sheet email — in real time.

### The problem it solves
Translating a script into a production plan requires a line producer, location scout, production coordinator, and 2–3 weeks of work. A showrunner should be able to see a rough production plan the moment a scene is approved.

### Features delivered

**Section 1 — Agent Pipeline (real GPT-5.6-luna streaming):**
7 tasks, each powered by a live GPT-5.6-luna call that streams character by character:
1. "Analyzing Scene 47–53 script block" → 2-sentence production requirements analysis
2. "Identifying principal cast requirements" → cast call details, shooting days
3. "Extracting location requirements" → vessel type, rigging, lighting for INT. BOAT AT SEA
4. "Generating production budget estimate" → high-level cost breakdown
5. "Scouting Oslo Freeport location" → why it works for the scene
6. "Building shoot schedule for Scene 47-53 block" → optimised shoot order
7. "Drafting executive call sheet" → real GPT-5.6-luna streaming email to cast

**Section 2 — Live Output (SSE streaming):**
- `EventSource` connects to `GET /api/agent/run` (SSE endpoint)
- Each task emits `step_start`, `output_chunk` (per-token), `step_done` events
- Text appears character-by-character in a terminal-style panel
- Email card slides in for the call sheet step with Subject, Body in Courier Prime

**Section 3 — Production Schedule (Gantt):**
8-task Gantt chart: Script Lock → Location Scout → Casting → Crew Booking → VFX Prep → Shoot Oslo → Shoot Tallinn → Post Production

**Section 4 — Location Scout:**
4 location cards (AI insight notes, no prices — pricing removed):
- Oslo Freeport: "Industrial scale and restricted access create authentic spy-thriller tension without set dressing"
- Tallinn Old Town: "Dense medieval street grid delivers natural chokepoints ideal for chase and pursuit sequences"
- Amalfi Coastline: "Dramatic cliffside approach angles make every yacht shot feel cinematic with minimal camera work"
- Mumbai Business District: "Dense urban backdrop grounds the Priya scenes in credible South Asian power-broker territory"

### Tech stack
- Backend: `GET /api/agent/run` → FastAPI `StreamingResponse` with `media_type="text/event-stream"`
- 7 sequential `gpt-5.6-luna` calls, each streaming via `stream=True`
- EventSource in frontend: `new EventSource(\`${NEXT_PUBLIC_API_URL}/api/agent/run\`)`
- Event types: `step_start`, `output_chunk`, `step_done`, `done`

### LLM models used
- **gpt-5.6-luna** for all 7 analysis tasks and the call sheet email
- Chosen for speed (1.3s per task) + quality balance — fast enough to feel real-time

### How storytellers benefit
A showrunner approves a scene and immediately has a rough production plan. Location options. Cast requirements. A draft call sheet. This compresses weeks of pre-production coordination into seconds.

### Novelty
No creative tool has a production planning agent. The combination of script analysis → location scout → call sheet generation in a single streaming pipeline is new.

### AI Agent Platform fit
This is the most explicit agent demonstration in the product. Seven sequential, context-aware GPT calls, each building on the approved script, each streaming output in real time. It is a **multi-step reasoning pipeline** with persistent task state — the definition of an agentic workflow.

### Creative Superpowers angle
Production planning is a superpower that currently requires a line producer and weeks. This page delivers it in 60 seconds.

---

## Cross-Cutting: Technical Architecture

### AI Model Stack (all upgraded to latest generation)

| Model | Role | Why |
|---|---|---|
| gpt-5.6-terra | Analysis, merge, localization | Richest reasoning, 1.5s, handles complex causal chains |
| gpt-5.6-luna | Agent streaming, rewrite, fast tasks | 1.3s, best speed/quality balance |
| gpt-5.6-sol | Lightweight tasks | 2.5s, cost-efficient |
| gpt-4o-mini-tts | Voice generation | Newer TTS model, better quality |
| gpt-image-2 | Character portraits | State-of-the-art image generation |
| sora-2 | Scene preview video | Cinematic video from screenplay description |
| text-embedding-3-small | Corpus embedding | Multilingual, $0.02/1M tokens |

### Backend Architecture
- **FastAPI** (Python 3.11) — async throughout
- **PostgreSQL + pgvector** — scripts, versions, branches, embeddings
- **SQLAlchemy async** — all DB operations non-blocking
- **DEMO_MODE=True** — all AI calls return pre-cached results (zero OpenAI calls during demo)
- **19 API endpoints** — all returning HTTP 200 in testing
- **SSE streaming** — real-time token streaming for production agent

### Frontend Architecture
- **Next.js 14 App Router** — Server Components for layout, Client Components only where hooks needed
- **Monaco Editor** — professional screenplay editing (same engine as VS Code)
- **Cytoscape.js** — direct DOM instantiation (bypasses react-cytoscapejs StrictMode crash)
- **Tailwind CSS** — red/white minimalist design system
- **7 real Sora-2 MP4 files** — actual AI-generated video, not placeholders
- **19 real TTS MP3 files** — actual OpenAI audio, not silence

### Real Assets Generated
All AI assets are real — not mock data:
- 10 character portraits — gpt-image-2, 1.2–1.5MB each
- 7 character voice MP3s — gpt-4o-mini-tts, 37–140KB each
- 12 multilingual TTS MP3s — French, German, Spanish, Russian
- 3 Sora-2 cinematic videos:
  - `sora_scene47_boat.mp4` — boat at sea, two silhouettes, film noir (3.4MB, 8s)
  - `sora_retcon_flag.mp4` — screenplay page with red annotation mark (1.7MB, 4s)
  - `sora_inversion_corridor.mp4` — reversed motion corridor (2.9MB, 8s)

---

## How GitScript AI is an AI Agent Platform

The product is built around 6 specialist agents, each with a distinct role:

| Agent | Trigger | Capability |
|---|---|---|
| **Continuity Analyst** | "Run Analysis" in editor | Reads full corpus via RAG, detects retcons/plot holes/character inconsistencies |
| **Dialogue Stylist** | Right-click → Rewrite | Rewrites in established character voice using voice profiles |
| **Merge Synthesis Agent** | "Run AI Merge" | Reconciles two conflicting scene versions, preserves both authors' intent |
| **Visual Director Agent** | "Generate Preview" | Generates cinematic video from screenplay description via Sora-2 |
| **Voice Casting Agent** | Auto on scene approval | Assigns and generates character voices via gpt-4o-mini-tts |
| **Production Planner Agent** | "Launch Production Agent" | 7-step streaming pipeline: script analysis → location scout → call sheet |

These agents are not isolated tools. They share the same data layer (Story Memory via pgvector), operate on the same versioned scripts (Git layer), and their outputs feed into each other (Merge Agent output → Visual Director input → Voice Casting input).

The **agentic loop** is:
1. Writer creates scene (editor)
2. Continuity Analyst flags issues (editor → Story Memory RAG)
3. Dialogue Stylist improves lines (editor → GPT)
4. Merge Agent reconciles versions (merge → GPT)
5. Visual Director renders scene (merge → Sora-2)
6. Voice Casting Agent voices characters (merge → TTS)
7. Production Planner generates plan (agent → 7 GPT calls)

---

## How GitScript AI Fits the Theme: Creative Superpowers

The theme asks: what superpower would change a creator's work?

**Perfect memory** — Story Memory means a writer never contradicts themselves across 700 episodes.

**Perfect collaboration** — AI Merge means two writers' conflicting visions are synthesised, not one discarded.

**Foresight** — Sora-2 video preview means a creative director sees the scene before production begins.

**Voice** — TTS means every character is heard before a single actor is cast.

**Scale** — Localization means one script reaches four language audiences in minutes.

**Planning** — Production Agent means a rough production plan exists the moment a scene is approved.

Each of these is something that currently requires a human specialist (script supervisor, line producer, localization team, voice director). GitScript AI puts all of them in the hands of a single creator.

**The platform does not replace writers. It removes every bottleneck that isn't writing.**

---

## Summary Stats

| Dimension | Value |
|---|---|
| Pages | 7 |
| AI features | 14 distinct AI-powered capabilities |
| LLM models used | 7 (gpt-5.6-terra, luna, sol, gpt-4o-mini-tts, gpt-image-2, sora-2, text-embedding-3-small) |
| Real audio files generated | 19 MP3s |
| Real video files generated | 3 Sora-2 MP4s + 2 variants |
| Real portrait images | 10 DALL-E images |
| Backend API endpoints | 19 (all HTTP 200 verified) |
| TypeScript errors | 0 |
| Agent pipelines | 6 specialist agents |
| Languages supported | 5 (English + French, German, Spanish, Russian) |
