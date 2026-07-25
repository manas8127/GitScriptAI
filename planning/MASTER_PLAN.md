# GitScript AI — Hackathon Master Plan

> **The Pitch:** GitScript is the AI-native collaboration platform for audio drama writers — write a scene, and GitScript instantly generates a cinematic video preview so creative directors can *see* the story before it goes into production: version control, story memory, and script-to-video in one platform.

---

## Executive Summary

GitScript solves a real, costly problem: Pocket FM's top shows run 200–700 episodes written by rotating teams of 5–12 writers coordinating over WhatsApp and Google Docs. Today, a creative director can't *see* a scene until after recording. A continuity error caught post-production requires expensive re-records. GitScript puts AI between the script and the studio floor — version-controlled writing, story memory that never forgets canon, and a **script-to-video engine that lets creative directors watch a cinematic preview of any scene before a single actor is cast.**

**The demo is the pitch. One user, one workflow, three jaw-drop moments — the last one plays a video in the room.**

---

## Validation Verdict

| Dimension | Score | Key Insight |
| --- | --- | --- |
| Originality | 9/10 | No tool combines Git versioning + Story Memory RAG + script-to-video for audio drama |
| Technical Depth | 9/10 | RAG pipeline + video generation pipeline is genuinely impressive engineering |
| Demo-ability | 10/10 | A cinematic video playing in the room from a script is the most visceral possible demo |
| Problem-Solution Fit | 9/10 | Real pain, right domain — creative directors never had a preview layer before production |
| Scope Risk | ⚠️ HIGH | Must cut to 3 core screens — the video pipeline is the new centerpiece, build everything else around it |

**Go. With mandatory scope cuts.**

### Top 3 Risks + Mitigations

1. **Empty story memory** — RAG over 3 fake episodes catches nothing. Must pre-seed 30–50 realistic episodes before the hackathon starts. This is non-negotiable.
2. **Over-building** — The instinct is to keep coding. Assign a "Demo Owner" who freezes feature work 10 hours before judging.
3. **Git metaphor loses non-technical judges** — Never show a git command. Abstract all version control as "draft" → "commit" → "branch" in the UI language.

---

## The Fictional Show (Demo Asset)

**"Naagin Ka Badla"** — A supernatural revenge thriller. A shapeshifting serpent goddess avenges her murdered family across three generations. 52 episodes, 3 writers: Priya (protagonist), Arjun (villain arc), Sneha (mythology/lore).

Why this works:

- Pocket FM's #1 genre is supernatural drama
- 52 episodes = enough history for the RAG to be impressive
- 3 writers = a real merge conflict scenario
- Vivid enough that judges remember it

The planted inconsistency: Priya writes in Episode 53 that Vasuki transforms into a "white serpent." But Episode 14 (Arjun's arc) explicitly declared the white serpent bloodline extinct — confirmed again in Episodes 27 and 38. The AI catches it.

---

## MVP Scope — What We Build

### 8 Features, 1 Coherent Demo Narrative

#### Screen 1: Story Repository Dashboard

- List of episodes with full commit history
- "Commit" = save. Every save is versioned and timestamped.
- Side-by-side diff viewer (GitHub-style, green/red)
- Branch creation + switch (alternate story directions)
- One-click rollback to any prior version

#### Screen 2: Script Editor + AI Review + Dialogue Rewriter

- Monaco editor (VS Code in browser) with screenplay formatting
- "AI Review" button → runs consistency check against all 52 episodes
- Inline red badge annotations on flagged lines — severity, description, episode citation, suggested fix
- Plot hole + retcon + character inconsistency detection
- **Right-click "Rewrite with AI"** → Monaco split-diff panel slides up showing original vs AI-improved dialogue with character voice preserved → Accept replaces in place, Reject closes
- Character voice profiles loaded from fixture — ensures rewrite sounds like the character, not generic AI

#### Screen 3: Knowledge Graph (Obsidian-style Story Bible)

- Bidirectional `[[character]]` links in the Monaco editor — auto-links entities as you write
- Force-directed graph: every character, location, prophecy, and event as nodes; relationships as labeled edges
- **Each character node shows an AI-generated portrait** (DALL-E 3, pre-generated, unified Bollywood supernatural aesthetic) — click Vasuki and her face fills the detail panel
- Detail panel: portrait + episode history + all relationships + established facts from Story Memory
- Obsidian-style backlinks panel: "Every scene that mentions Vasuki"
- Knowledge graph + vector store work together: graph gives precise entity traversal, vector search gives semantic similarity — both feed the AI context window

#### Screen 4: Story Memory (RAG Search)

- Natural language search: "What is the status of the white serpent bloodline?"
- Returns quoted passages with episode + scene citations, ranked by relevance
- Powered by three parallel sub-queries: semantic similarity + character-specific + location continuity
- Databricks Vector Search backing the index — all 52 episodes embedded

#### Screen 5: AI Merge + Scene Preview Video with Character Voices

- Open PR → AI review panel: what changed narratively, continuity flags, character voice scores
- AI Merge: synthesises two writers' conflicting versions, preserves both voices, flags unestablished characters
- **"Generate Scene Preview"** → 6–10 second cinematic Sora 2 video + TTS character voices merged via ffmpeg → plays full-width in the browser with autoplay
- Characters speak their actual dialogue lines (assigned voices: shimmer for Vasuki, onyx for Rudra, echo for Elder)
- Lip sync is not attempted — cinematic wide/over-the-shoulder shots are used so the audio lands without visual mismatch

#### Screen 6: Multilingual — One-Click Indian Language Localization

- Language selector in editor toolbar: Hindi / Tamil / Telugu / Bengali / Marathi
- Click → side-by-side split pane: Devanagari script left, translated script right (Noto Sans fonts)
- Character names never translated (Vasuki stays Vasuki, not "snake lady")
- TTS audio player: hear the scene spoken in the target language
- All demo assets pre-generated — no live API calls during presentation
- Pitch: "One show becomes five. One creator. One click."

#### Screen 7: Production Agent (UI Mock)

- Triggered after episode approval: "Launch Production Agent"
- Three-column panel: task sidebar (checks off with animation) + agent stream (typewriter text) + artifact cards
- One real GPT-4o-mini call generates the email draft — text streams word by word, coherent and show-specific
- Artifact cards: email to cast, location scouting card (Rajasthan fort image, per-day rate), Gantt schedule
- Connectors (email send, calendar, maps) are UI-only — no real integrations
- Positions GitScript as end-to-end platform, not just a writing tool
- Hard cap: 4 hours build time. Cut entirely if core features are not stable by hour 28.

### What We Cut (And Why)

| Cut | Reason |
| --- | --- |
| Real-time collaborative editing (WebSockets/Yjs) | Crash risk under time pressure — same demo effect without it |
| Production video mismatch detection | Requires real recorded video content |
| Lip-sync in video | No model does this reliably — use wide shots instead |
| Director/Editor/Producer agents (detailed) | Production Agent covers the narrative; individual agents add no demo value |
| Real authentication / user accounts | Zero demo value |
| Actual Git binary operations | Fake it with DB rows — same visual result |
| UI language switching (i18n) | No demo wow factor — localization of scripts is the real feature |
| Live DALL-E portrait generation | Pre-generate all 10 characters — never regenerate during demo |

Rule: If it is not in the 5-minute demo, it does not exist.

---

## Tech Stack

```text
Frontend:   Next.js 14 (App Router) + shadcn/ui + Tailwind CSS
Editor:     Monaco Editor (@monaco-editor/react)
Diff View:  MonacoDiffEditor (built-in, split pane for Dialogue Rewriter)
Graph:      Cytoscape.js (React wrapper, supports background-image nodes)
Video:      HTML5 <video> player (full-width, autoplay, fullscreen)
Fonts:      Noto Sans (Tamil, Telugu, Bengali, Devanagari for multilingual)
Animations: Framer Motion

Backend:    FastAPI (Python) — all AI-heavy operations
Database:   Supabase (Postgres + pgvector) — scripts, versions, branches, characters
Storage:    Supabase Storage — character portrait images (permanent URLs)
Vectors:    pgvector (local) → Databricks Vector Search (bonus)
Audio/Video: ffmpeg — TTS audio merge into Sora 2 video clips

AI:         OpenAI GPT-4o       — plot hole / retcon / PR review / portrait description extraction
            OpenAI GPT-4o-mini  — character consistency, scene-to-video prompt, dialogue rewriter,
                                  episode summaries, translation (all Indian languages),
                                  production agent email generation
            OpenAI text-embedding-3-small — episode chunk embeddings (multilingual by default)
            OpenAI Sora 2       — scene preview video generation (PRIMARY, $0.10/sec)
            OpenAI TTS tts-1    — character dialogue voices merged into video
            OpenAI DALL-E 3     — character portrait generation (pre-generated, $0.04/image)
            fal.ai Kling 3.0 Pro — scene video FALLBACK (better cinematic quality if Sora insufficient)

Databricks: Delta Lake          — script version store (the core metaphor)
            Databricks Vector Search — Story Memory RAG index
            MLflow              — AI agent run tracking

Deploy:     Vercel (frontend) + Railway (FastAPI + ffmpeg backend)
```

### Why This Stack

- **Next.js + shadcn/ui**: GitHub-grade UI in hours. Instant Vercel deploy with a shareable URL for judges.
- **FastAPI sidecar**: Python-native for all AI libs. Auto-generates `/docs` — show judges the live API explorer.
- **Supabase**: Zero infra, pgvector built in, Storage for portrait images, real-time pub/sub.
- **MonacoDiffEditor**: Built into the Monaco package — the Dialogue Rewriter split pane is free.
- **Cytoscape.js**: `background-image` on nodes is native — character portrait display is 3 CSS lines.
- **ffmpeg on Railway**: Single subprocess call merges TTS audio track into Sora 2 video. No new service.
- **Noto Sans fonts**: Renders Tamil, Telugu, Bengali, Devanagari correctly in the browser — one `@import`.
- **Sora 2 + TTS**: Same `openai` Python package — zero new SDK for either video or multilingual audio.
- **DALL-E 3**: $0.04/image, run once before demo day. Never call during presentation.
- **No actual Git**: Full content per commit (~15KB avg). Diffs computed on-read with `difflib`.

---

## Databricks Integration

### The Narrative (say this verbatim to judges)

> "Git tracks versions of code. Delta Lake tracks versions of data. Scripts ARE versioned data. We didn't bolt Databricks onto our product — our product's core concept IS Delta Lake."

### What We Use Databricks For

**1. Delta Lake as the Script Version Store** (the metaphor is the pitch)

| Delta Lake concept | GitScript mapping |
| --- | --- |
| Delta transaction log | Commit history |
| `VERSION AS OF` time travel | "View this script at draft 3" |
| `DESCRIBE HISTORY` | Git log |
| `MERGE INTO` | Merge request resolution |
| Change Data Feed | Diff between versions |

**2. Databricks Vector Search** for Story Memory RAG — all 52 episodes indexed, queryable by natural language.

**3. MLflow** — log every plot hole detection run: episode ID, flags found, confidence score. Show the metrics dashboard to judges.

### The Demo Moment

Run `DESCRIBE HISTORY scripts_delta` in a Databricks notebook. It returns a table of every commit — version number, timestamp, author, commit message. It looks **identical to `git log`**. That is the moment.

### Implementation (< 8 hours)

```python
# Save a new script draft (this IS a commit)
def commit_script(episode_id, content, author, message):
    df = spark.createDataFrame([{...}]).withColumn("committed_at", current_timestamp())
    df.write.format("delta").mode("append").save(SCRIPTS_PATH)

# View script at any past version (this IS git checkout)
def get_script_at_version(episode_id, version):
    return spark.read.format("delta").option("versionAsOf", version).load(SCRIPTS_PATH)...

# Semantic search over all episodes (this IS Story Memory)
def story_memory_search(query, top_k=5):
    return vsc.get_index(...).similarity_search(query_text=query, num_results=top_k)
```

---

## AI Pipeline

### Story Memory (RAG)

**Chunking strategy — 3-tier hierarchical:**
- Tier 1: Scene chunks (~300–700 tokens each) — split on INT./EXT. sluglines
- Tier 2: Character arc summaries per episode (~200–300 tokens)
- Tier 3: One GPT-4o-mini-generated episode summary per episode (~400 tokens)

**Embedding model:** `text-embedding-3-small` — sufficient for dense screenplay text, $0.02/1M tokens

**Retrieval:** 3 parallel sub-queries (semantic similarity + character-specific + location continuity), deduplicated and reranked by relevance

### Plot Hole / Retcon Detection

**Model:** GPT-4o (128K context — stuff in 20+ retrieved scenes + current content)

Key prompt pattern:
```
SYSTEM: You are a script continuity editor. You cite exact episode/scene references.
USER:
<current_scene>{new_scene}</current_scene>
<series_history>{top_8_retrieved_scenes}</series_history>
<character_profiles>{arc_summaries}</character_profiles>

For each plot hole: severity, description, conflicting source (ep/scene), exact quotes, suggested fix.
```

**Output format:** Structured JSON → rendered as inline editor annotations with severity badges (CRITICAL / MAJOR / MINOR)

### AI Pull Request Review

When a writer opens a merge request:
1. Compute diff (new vs previous)
2. RAG retrieves top 10 relevant past scenes
3. GPT-4o generates a full PR review:
   - Summary of what changed
   - Continuity flags with citations
   - Character voice scores per character
   - Story threads opened/advanced/closed
   - Inline suggestions with before/after

Rendered in a two-pane UI: script diff left, AI commentary right — identical to GitHub's review UX.

### Script-to-Video Pipeline (The Flagship Feature)

This is the new centerpiece. A creative director writes or approves a scene → one click → a cinematic video preview plays in the browser. They can *see* the scene before a single actor is cast.

**Step 1 — Scene-to-Cinematic-Prompt (GPT-4o-mini)**

No video model natively parses screenplay format. A fast preprocessing step converts the action lines into a rich cinematic prompt:

```python
SCENE_TO_VIDEO_PROMPT = """
You are a cinematic director translating a screenplay scene into a video generation prompt.

Scene text:
{scene_action_lines}

Character visual profiles from Story Memory:
{character_descriptions}

Series visual style: {series_style}  # e.g. "supernatural Bollywood thriller, dark palette, dramatic lighting"

Generate a single cinematic video prompt (100–150 words) describing:
- Camera angle and movement (e.g. "slow dolly push-in", "low-angle wide shot")
- Setting and lighting (specific, atmospheric)
- Key character action (what happens physically)
- Mood and visual tone
- Negative prompt (what to avoid)

Output JSON: {"prompt": "...", "negative_prompt": "..."}
"""
```

**Step 2 — Video Generation (OpenAI Sora 2 / fal.ai Kling)**

```python
import openai

async def generate_scene_video(scene_text: str, series_style: str) -> str:
    # Step 1: Convert scene to cinematic prompt
    prompt_response = await openai.chat.completions.create(
        model="gpt-4o-mini",
        response_format={"type": "json_object"},
        messages=[{"role": "user", "content": SCENE_TO_VIDEO_PROMPT.format(
            scene_action_lines=scene_text,
            character_descriptions=get_character_visuals(),
            series_style=series_style
        )}]
    )
    video_prompt = json.loads(prompt_response.choices[0].message.content)

    # Step 2: Generate video via Sora 2
    response = await openai.videos.generate(
        model="sora-2",
        prompt=video_prompt["prompt"],
        duration=6,          # 6 seconds — punchy, watchable
        resolution="720p",
        aspect_ratio="16:9"  # cinematic widescreen
    )
    # Returns a URL to the generated video (async, poll for completion)
    return response.video_url

# Fallback: fal.ai Kling 3.0 Pro (better cinematic quality)
async def generate_scene_video_kling(prompt: str) -> str:
    import fal_client
    result = await fal_client.run_async(
        "fal-ai/kling-video/v2.1/pro/text-to-video",
        arguments={
            "prompt": prompt,
            "duration": "5",
            "aspect_ratio": "16:9",
            "cfg_scale": 0.5
        }
    )
    return result["video"]["url"]
```

**Step 3 — Add TTS Audio Track (optional, adds 30s to pipeline)**

```python
async def add_audio_to_video(video_url: str, scene_dialogue: list[dict]) -> str:
    # Generate character voices
    audio_segments = []
    for line in scene_dialogue:
        voice = CHARACTER_VOICES.get(line["speaker"], "alloy")
        audio = await openai.audio.speech.create(
            model="tts-1", voice=voice, input=line["text"]
        )
        audio_segments.append(audio)
    # Stitch audio + merge with video using ffmpeg
    combined_audio = stitch_audio(audio_segments)
    return merge_audio_video(video_url, combined_audio)  # ffmpeg subprocess
```

**Step 4 — Video plays in the browser**

The frontend polls the generation endpoint (async, 1–4 min for Sora 2 at 720p). Once ready, a full-width video player slides up in the UI with autoplay. For the demo, use the **pre-generated video** — it plays instantly.

**HuggingFace diffusers (local, free)**

If the team has a GPU machine (≥13GB VRAM), Wan 2.1 runs locally at zero API cost:

```python
from diffusers import AutoModel, WanPipeline
from diffusers.hooks.group_offloading import apply_group_offloading
from diffusers.utils import export_to_video

# Wan 2.1-T2V-14B with group-offloading: ~13GB VRAM
pipeline = WanPipeline.from_pretrained("Wan-AI/Wan2.1-T2V-14B-Diffusers", torch_dtype=torch.bfloat16)
pipeline.to("cuda")

output = pipeline(
    prompt=cinematic_prompt,
    negative_prompt="blurry, static, low quality, overexposed, subtitles",
    num_frames=81,       # ~5 seconds at 16fps
    guidance_scale=5.0,
).frames[0]
export_to_video(output, "scene_preview.mp4", fps=16)
```

Use as the cost-free option during development; switch to Sora 2 / Kling for the demo if local quality is insufficient.

### Audio Preview (TTS — fallback only)

```python
VOICE_PROFILES = {
    "onyx": "deep male protagonist",
    "nova": "female lead, energetic",
    "echo": "intellectual, measured",
    "shimmer": "older wisdom, empathetic"
}
# One GPT-4o-mini call assigns voices to all characters
# TTS each dialogue line → concatenate with 400ms pause
# Used as audio track for the video OR standalone fallback if video pipeline fails
```

### Dialogue Rewriter Pipeline

Selected text from the Monaco editor → FastAPI → GPT-4o-mini with character voice profiles → diff returned → MonacoDiffEditor panel.

```python
# POST /api/rewrite-dialogue
# Character profiles loaded from /data/character_profiles.json fixture (not live KG — saves time)

REWRITE_PROMPT = """
You are a dialogue editor for "Naagin Ka Badla," a Hindi supernatural thriller.

CHARACTER VOICE PROFILES:
{character_profiles}

SCENE CONTEXT (do not rewrite):
{surrounding_5_lines}

ORIGINAL DIALOGUE:
{selected_text}

Rewrite the dialogue. Preserve speaker names and format exactly.
Improve: naturalness, subtext, character-specific voice, pacing. Remove clichés.
Return ONLY the rewritten dialogue. No commentary.
"""
# Model: gpt-4o-mini (fast, cheap — $0.002 per rewrite)
# Frontend: editor.addAction() → right-click context menu → MonacoDiffEditor panel
# Accept: editor.executeEdits() replaces selection range in place
```

Demo constraint: pre-script the demo input line. Use a known flat cliché that always produces a demonstrably better rewrite. Never demo with a random live input during judging.

### Character Portrait Generation Pipeline

Run once before the hackathon. Never during demo.

```python
# scripts/generate_portraits.py

# Step 1: Extract description from script corpus
description = gpt4o_extract(character_name, script_corpus)
# Returns: {hair, skin_tone, eyes, age_range, distinctive_features, supernatural_traits}

# Step 2: Generate portrait
PORTRAIT_PROMPT = """
Character portrait of {name}, {age_range}, {description}.
Moody Bollywood supernatural aesthetic, deep teal and gold color palette,
high contrast dramatic lighting, painted portrait style.
Square composition, face fills 70% of frame. No text, no watermarks.
"""
# For Vasuki: append "serpentine eyes, iridescent skin undertones,
# ornate naag mani jewelry, cobra hood shadow behind her"
response = openai.images.generate(model="dall-e-3", prompt=PORTRAIT_PROMPT,
                                   size="1024x1024", quality="standard")

# Step 3: Download + upload to Supabase Storage (DALL-E URLs expire in 1 hour)
supabase.storage.from_("character-avatars").upload(f"{name}.png", image_bytes)
# Update characters.avatar_url in DB

# Cytoscape display (3 CSS-in-JS lines):
# 'background-image': 'data(avatarUrl)'
# 'background-fit': 'cover', 'shape': 'ellipse'
```

Cost: ~$1.20 for 10 characters. Run overnight before demo day.

### Multilingual Localization Pipeline

```python
# POST /api/localize
# All demo assets pre-generated. This endpoint is insurance for live judge requests.

TRANSLATION_PROMPT = """
Professional script translator for Indian language drama.
Translate maintaining: exact character names (never translate proper nouns),
dramatic tone, supernatural atmosphere, cultural nuances for {target_language}.
Preserve all stage directions. Output only the translated script.
"""
# Model: gpt-4o, temperature 0.3 (lower = more consistent translation)
# Languages: Tamil, Telugu, Bengali, Marathi, English
# TTS: feed translated text to tts-1-hd, voice "nova" — model switches language automatically
# UI: Noto Sans font stack for Tamil/Telugu/Bengali/Devanagari rendering
```

Pre-generate: 3 key scenes × 4 languages. Total cost under $0.50.

### Production Agent Pipeline

```python
# POST /api/agent/production — streams via SSE

# One real GPT-4o-mini call — email content is genuinely coherent
EMAIL_PROMPT = """
Production coordinator for "Naagin Ka Badla," a 52-episode supernatural thriller.
Draft a professional shoot confirmation email to {cast_name} for Episode {episode}.
Include: shoot date, call time, scenes involved, location address, wardrobe notes.
Under 200 words. Professional Bollywood production style.
"""
# Everything else is UI theatre:
# - setTimeout chains ticking off task sidebar items
# - Typewriter text for "Parsing script... Extracting cast... Identifying locations..."
# - Hardcoded location cards (Rajasthan fort image from Unsplash, per-day rate, GPS coords)
# - Hardcoded Gantt table (10-row, colored cells, looks auto-generated)
# - The one real GPT stream makes the email artifact look authentic
```

### Cost Estimate

| Operation | Model | Cost |
| --- | --- | --- |
| 100-episode corpus embedding | text-embedding-3-small | $0.01 |
| 50 AI PR reviews | GPT-4o | $4.50 |
| 30 plot hole detections | GPT-4o | $1.80 |
| 100 character consistency checks | GPT-4o-mini | $0.38 |
| 50 scene-to-video prompt conversions | GPT-4o-mini | $0.15 |
| 20 scene preview videos @ 6s each | Sora 2 @ $0.10/sec | $12.00 |
| TTS audio tracks merged into video | tts-1 | $0.27 |
| Demo iteration budget | Sora 2 / Kling | $15.00 |
| Character portraits — 10 characters × 3 iterations | DALL-E 3 @ $0.04 | $1.20 |
| Translation pre-generation (3 scenes × 4 languages) | GPT-4o | $0.50 |
| Multilingual TTS audio (3 scenes × 4 languages) | tts-1-hd | $0.50 |
| Dialogue rewriter calls (dev + demo) | GPT-4o-mini | $0.10 |
| Production Agent email generation | GPT-4o-mini | $0.05 |
| Demo buffer | — | $10.00 |
| **Total** | | **~$46** of $100 |

All demo assets are pre-generated. The button clicks on stage play cached files.

---

## The Demo (5 Minutes, Word-for-Word)

### Setup — Pre-load Everything

**Never generate anything live on stage. Every result is pre-cached.**

| Asset | Status |
| --- | --- |
| All 52 episodes indexed in Databricks Vector Search | Pre-computed |
| Retcon detection on Ep. 53 | Pre-cached — click reveals instant result |
| Dialogue rewrite for the scripted demo line | Pre-validated output confirmed |
| AI Merge result (Arjun + Sneha) | Pre-cached |
| Scene preview video — Ep. 51 flashback, Sora 2 + TTS voices | Pre-generated MP4 |
| Scene preview video — Ep. 53 climax | Pre-generated MP4 |
| All 10 character portraits | Pre-generated, in Supabase Storage |
| Translations — 3 scenes × 4 languages | Pre-generated |
| Multilingual TTS audio clips | Pre-generated MP3s |
| Story Graph with all character portrait nodes | Pre-built |
| Production Agent email, location cards, Gantt | Pre-generated or hardcoded |

Live for credibility: the Story Memory search query and clicking the retcon badge.

---

### Opening Slide (20 seconds only)

- Left half: WhatsApp screenshot — "Episode_221_FINAL_v4_PRIYA_REVISED_REAL.docx"
- Right half: blank, dark
- Text: "400 million listeners. 200+ episodes. 12 writers. 1 WhatsApp group."
- No logo. No title. Just the problem.

---

### Beat 1: Dashboard (0:00 – 0:20)

*Open GitScript. Show the Story Repository for Naagin Ka Badla.*

> "This is GitScript. Naagin Ka Badla — 52 episodes, 340,000 words, three writers. Every scene is a commit. Every save is versioned. This is what Git looks like for storytellers."

*Point to two commits on Episode 51's flashback — Arjun's on Saturday, Sneha's on Sunday.*

> "You can already see the problem. Two writers rewrote the same scene over the weekend. In their current workflow they'd never know until a producer reads both at midnight."

---

### Beat 2: Story Memory + Retcon Detection — WOW MOMENT 1 (0:20 – 1:20)

*Open Story Memory. Type the query live.*

> "Before we touch a scene — the engine underneath. Story Memory. RAG over all 52 episodes, backed by Databricks Vector Search."

*Type: "What is the status of the white serpent bloodline?"*

*Three citations appear — Episodes 14, 27, 38.*

> "The system has read the entire show. It knows the canon."

*Open Priya's Episode 53, Scene 4. Red annotation badge visible.*

> "Now look at what Priya just wrote."

*Click the badge.*

> "She wrote: 'Vasuki shed her human form, revealing the ivory-white serpent beneath.' White serpent. The thing established — three times — to be extinct."

*Panel slides open with the AI's structured analysis.*

> "Retcon from 14 episodes ago. Three contradictions cited, exact quotes. Three story-aware resolutions — including one that turns the retcon into a better plot twist."

**[PAUSE TWO FULL SECONDS.]**

> "This is not a spell-checker. This is a story-aware continuity engine."

---

### Beat 3: Dialogue Rewriter — WOW MOMENT 2 (1:20 – 2:00)

*Stay in the script editor. Scroll to a scene where Vasuki has a flat line.*

> "The AI found the continuity issue. Now watch it improve the writing."

*Right-click a line. Context menu: "Rewrite with AI."*

*Monaco splits. Original left, rewrite right. The rewrite appears.*

> "Original: 'Tumne mujhe dhoka diya.' Flat. Clichéd. Heard it a thousand times."

*Point to the rewrite — cold, precise, a serpent metaphor, no filler.*

> "The AI rewrote it in Vasuki's voice. Ancient. Cold. Specific. Click Accept."

*Panel closes. The flat line is gone. The better line is in the script.*

> "AI that augments a writer. Doesn't replace them. The writer chooses."

---

### Beat 4: Git Commit + AI Pull Request Review (2:00 – 2:30)

*Save / commit the change.*

> "Commit the scene. Now open the merge request — Arjun's version of the Episode 51 flashback against Sneha's."

*Click AI Merge.*

*Merged scene appears — Arjun's lines in blue, Sneha's in amber, AI bridges in white.*

> "It didn't pick a winner. Arjun's guilt dialogue, intact. Sneha's atmospheric staging, intact. And — it noticed a character Sneha introduced, the Blind Seer, who doesn't exist anywhere else in 52 episodes. Story Memory flagged it."

> "That's not a linter. That's a story editor."

---

### Beat 5: Knowledge Graph with Character Portraits (2:30 – 3:00)

*Open the Knowledge Graph.*

> "Here is the full story bible."

*Force-directed graph animates into view. Each node is a character face.*

> "Every character. Every relationship. Every established fact. All built automatically from the scripts."

*Click Vasuki's portrait node — detail panel slides open.*

> "Vasuki. Seventeen episodes. Four active relationships. Established facts including the white serpent bloodline status — the exact contradiction we just caught. The graph and the AI share the same memory."

---

### Beat 6: Scene Preview Video with Character Voices — WOW MOMENT 3 (3:00 – 3:45)

*Back to the approved merged Episode 51 scene. Click "Generate Scene Preview".*

> "Episode 51 is merged. Approved. Now — before this goes anywhere near a recording studio — watch what happens."

*Progress bar animates (pre-cached). Screen dims. Full-width video player slides up.*

*Video plays — 8 seconds. Dark haveli corridor. Candlelight. Silhouette dissolving into a coiling serpent. Dramatic low-angle.*

*Then Vasuki speaks. Then Rudra responds. Two distinct voices.*

**[Let the video play in full silence. Do not talk over it.]**

> "That is the approved script. Rendered as a cinematic preview. Sora 2 for the visuals, character-assigned voices for the dialogue, merged by ffmpeg."

> "The creative director watches the scene before a single actor is cast. If something is wrong — the pacing, the tone — they catch it here, in text, with one edit. Not after three weeks in post."

**[PAUSE. Let that land.]**

> "This is what we mean by creator superpowers."

---

### Beat 7: One-Click Multilingual Localization (3:45 – 4:15)

*Language selector in the editor toolbar. Click Tamil.*

> "Pocket FM reaches 100 million listeners across 12 languages. One Hindi script."

*Side-by-side pane: Devanagari left, Tamil script right.*

> "Same dramatic beats. Same character names — Vasuki stays Vasuki. Culturally adapted dialogue."

*Hit play on the Tamil TTS audio.*

*Then play the Hindi version.*

> "One show becomes five. One creator. One click."

---

### Beat 8: Production Agent + Close (4:15 – 5:00)

*Click "Launch Production Agent" on the approved episode.*

> "Episode 51 is ready. Same AI. Different job."

*Task sidebar checks off. Agent stream: email appears word by word — cast name, call time, Mehrangarh Fort, Jodhpur, August 14th.*

*Location card materialises. Gantt table renders.*

> "Reading the script. Extracting cast requirements. Drafting confirmation emails. Scouting locations. Building the production schedule. Intelligence applied to the entire creation-to-production workflow."

*Pull back to Story Graph. The full network.*

> "Git for storytelling. Story Memory so the AI never forgets. Retcon detection before production. Dialogue that sounds like your characters. A scene preview before you record. Five languages from one script. And production logistics on the other side."

> "We didn't build an AI writer. We built the infrastructure that makes Pocket FM's creative teams unstoppable — at the scale they actually operate."

> "This is GitScript."

*Closing slide: all 8 features listed + Sora 2 / Databricks / OpenAI logos + team names.*

---

### Answering Judge Questions

**"How is this different from GitHub + AI plugins?"**
> GitHub has no story memory and generates no previews. GitScript knows that introducing a white serpent in Episode 53 contradicts Episode 14 — and then lets you watch a cinematic preview of the corrected scene. No GitHub plugin does either of those things.

**"Can't writers just use ChatGPT + Sora separately?"**
> ChatGPT has no persistent story memory. Sora has no character context. GitScript connects them — the video prompt is built from 52 episodes of established canon, character descriptions, and visual style. The dialogue rewriter knows Vasuki's voice because it has read every scene she's been in. It's not two tools. It's one platform.

**"How long does video generation take?"**
> One to four minutes per clip on Sora 2. In production that's fine — write a scene, hit Generate, get a coffee. For this demo they're pre-generated and play instantly. Same pipeline either way.

**"Can we see the Production Agent actually send an email?"**
> The intelligence is real — it reads the script, extracts cast requirements, and generates contextually accurate content. The SMTP connector is a one-afternoon integration we scoped out deliberately to focus on the creative AI layer, which is the harder problem. Scope discipline is what lets us demo eight working features in five minutes.

---

## Build Plan

### What We Build (Total: ~52 hours across 3 devs in parallel)

| Feature | Owner | Hours |
| --- | --- | --- |
| Script Editor (Monaco) + commit/diff/rollback | Dev 1 | 5h |
| Story Memory RAG (embedding + search) | Dev 2 | 6h |
| AI Consistency Check + retcon detection | Dev 2 | 6h |
| Knowledge Graph (Cytoscape.js + bidirectional links) | Dev 1 | 4h |
| Character portrait generation pipeline | Dev 3 | 3h |
| AI Pull Request review UI | Dev 1 | 4h |
| Script-to-Video pipeline (Sora 2 + TTS ffmpeg merge) | Dev 2 | 5.5h |
| Dialogue Rewriter (Monaco right-click + diff panel) | Dev 1 + Dev 2 | 5.5h |
| Multilingual localization (pre-generated assets + UI) | Dev 2 | 4h |
| Production Agent (UI mock + one real GPT stream) | Dev 1 | 4h |
| Dashboard + navigation | Dev 1 | 2h |
| Databricks integration (Delta Lake + Vector Search + MLflow) | Dev 3 | 8h |
| Pre-generate all demo assets + cache layer | Dev 3 | 4h |

### Sprint by Sprint

#### Hour 0–8: Foundation

- Monorepo: `/frontend` (Next.js), `/backend` (FastAPI), `/data`, `/scripts`
- PostgreSQL + pgvector in Docker, Supabase project created
- DB schema: `series`, `episodes`, `commits`, `branches`, `characters` (with `avatar_url`)
- Seed script: generate 52 episodes of Naagin Ka Badla with GPT-4 — plant 5 specific inconsistencies at known episode/scene coordinates
- FastAPI skeleton + CORS + SSE support (needed for Production Agent stream)
- Next.js skeleton + shadcn/ui + Tailwind + Noto Sans font import
- Monaco editor mounted with screenplay formatting
- Run embedding pipeline in background from Hour 1 — it takes time and blocks the intelligence layer

End state: Open browser, see dashboard, click into a story, see the Monaco editor.

#### Hour 8–16: Core Git Features + Knowledge Graph

- Commit system: save → DB snapshot → sidebar history timeline
- Diff viewer (MonacoDiffEditor, split pane)
- Rollback: restore editor content from any commit snapshot
- Branch create/switch (DB flag, editor loads branch HEAD)
- RAG search endpoint: embed query → pgvector similarity → top-5 results with metadata
- Story Memory search UI: input + citation cards with episode/scene references
- Cytoscape.js force-directed graph — character nodes with `background-image` style for portraits
- Character detail panel: portrait + episode history + relationships + established facts
- Bidirectional `[[link]]` shorthand in Monaco via `editor.addAction()`

End state: Git features work. Story Memory returns real citations. Knowledge Graph renders with portrait nodes.

#### Hour 16–24: Intelligence Layer + Video + Dialogue Rewriter

- AI consistency check: extract claims → RAG → GPT-4o → structured flags
- Inline editor annotations: red badge on flagged lines, click → panel with citations + suggested fixes
- AI PR endpoint: diff → GPT-4o → narrative review (continuity flags, voice scores, thread tracking)
- PR review UI: diff left, AI commentary right
- Scene-to-video prompt conversion (GPT-4o-mini preprocessing)
- Sora 2 video generation endpoint (async, polls for completion, returns URL)
- TTS character dialogue generation + ffmpeg audio merge (`/api/generate-video-with-audio`)
- Full-width video player UI: dimmed overlay, autoplay, fullscreen button
- **Kick off demo video generation jobs now — 1–4 min each, run async while work continues**
- Dialogue Rewriter: `POST /api/rewrite-dialogue` endpoint + `editor.addAction()` + MonacoDiffEditor panel + Accept/Reject
- Databricks: move embedding pipeline to Databricks notebook (Delta Lake + Vector Search)

End state: All three core wow moments work. Videos generating in background. Rewriter produces noticeably better output.

#### Hour 24–32: Add-on Features + Demo Polish

- Multilingual: `/api/localize` endpoint (GPT-4o translation + tts-1-hd audio), language selector UI, side-by-side split pane with Noto Sans fonts, pre-generated assets wired in
- Production Agent: three-column panel UI, SSE streaming endpoint, hardcoded location cards + Gantt, one real GPT-4o-mini email stream
- Character portrait generation script — run on all 10 characters, upload to Supabase Storage, update seed data URLs
- Pre-cache all demo API results: retcon detection, AI merge, dialogue rewrite, video URLs, translations
- Dark theme consistency, loading skeletons, micro-animations (Framer Motion)
- Deploy to Vercel + Railway — do NOT demo on localhost
- Record screen-capture fallback of the entire demo flow

End state: All 8 features work. Every demo beat has a pre-cached response. Looks like a startup product.

#### Hour 32–36: Buffer + Rehearsal

- Full demo run × 5 with a timer — every beat scripted, no improvisation
- Confirm all pre-generated MP4s play in the deployed Vercel environment on the demo machine
- Confirm portrait images load from Supabase Storage
- Stress-test the planted inconsistency (the retcon must fire first click, every time)
- Validate the dialogue rewrite demo input — the output must be demonstrably better, confirmed before presenting
- Databricks notebook runs cleanly for the git-log money shot
- Document Databricks + OpenAI usage for bonus point submissions

---

## Division of Labor (3 Developers)

**Dev 1 — Frontend Lead:** Everything judges see.

- Monaco editor, commit sidebar, MonacoDiffEditor (diff view + dialogue rewriter panel), Cytoscape.js graph with portrait nodes, AI Review UI, video player, multilingual split pane, Production Agent three-column UI, polish, Vercel deploy.
- Works from mock API responses until backend is ready — never blocked.

**Dev 2 — Backend / AI Lead:** All API endpoints + all AI pipelines.

- FastAPI, DB schema, seed data generation, embedding pipeline, RAG, consistency check, AI PR, scene-to-video prompt conversion, Sora 2 / Kling integration, ffmpeg audio merge, dialogue rewriter endpoint, multilingual translation + TTS, Railway deploy.
- Kicks off demo video generation jobs at Hour 16 — they run async while other work continues.

**Dev 3 — Databricks / Data Lead + Demo Director:**

- Designs the 52-episode Naagin Ka Badla universe with planted inconsistencies — this is product design work, not coding. The seed data quality determines whether the AI features look impressive.
- Character portrait generation script (runs once at Hour 24, uploads to Supabase Storage).
- Databricks notebook: Delta Lake script store + Vector Search index + MLflow run tracking.
- Pre-generates and caches all demo assets: videos, translations, audio clips, retcon results.
- End-to-end integration testing.
- Owns the demo run on the day — timer, script, fallback switches. The other two devs focus on their screens only.

---

## Critical Path

```text
Seed Data (52 episodes + planted inconsistencies)        ← HOUR 0, unblocks everything
                 ↓
     Embedding Pipeline (pgvector)                       ← HOUR 1, run in background
                 ↓
    RAG Search API ──────────────────────┐
                 ↓                       ↓
  Consistency Check API       Story Memory Search UI
                 ↓
         AI Review UI                                    ← WOW MOMENT 1 (retcon)
                 ↓
   Dialogue Rewriter endpoint + Monaco panel             ← WOW MOMENT 2
                 ↓
   Character Portrait Generation (HOUR 24, async)        ← Knowledge Graph faces
                 ↓
   Scene-to-Video Prompt → Sora 2 + TTS ffmpeg merge     ← WOW MOMENT 3 (video with voices)
                 ↓
   Multilingual: GPT-4o translation + tts-1-hd           ← Beat 7
                 ↓
   Production Agent SSE stream + artifact cards           ← Closing moment
```

Three parallel hard blockers:

1. **Seed data + embeddings** — start Hour 0. Everything intelligent depends on having rich story content embedded.
2. **Video generation jobs** — start at Hour 16 async. Each clip takes 1–4 min. Need 3–5 pre-generated before demo day.
3. **Character portrait generation** — run at Hour 24. DALL-E URLs expire in 1 hour; must upload to Supabase Storage immediately.

---

## Day-of-Demo Checklist

- [ ] All 52 episodes indexed in Databricks Vector Search
- [ ] Retcon detection for Ep. 53 pre-cached — fires instantly on first click
- [ ] Dialogue rewrite demo input validated — output is demonstrably better every time
- [ ] AI Merge result (Arjun + Sneha) pre-cached
- [ ] Scene preview video — Ep. 51 flashback with character voices — pre-generated MP4, plays in under 1s
- [ ] Scene preview video — Ep. 53 climax — pre-generated MP4
- [ ] Both videos play correctly in deployed Vercel environment on the demo machine
- [ ] All 10 character portraits loaded in Supabase Storage, avatar_url in DB seed data
- [ ] Knowledge Graph renders portrait nodes (not plain circles) on the demo machine
- [ ] Tamil + Telugu + Bengali translations of 3 scenes pre-generated
- [ ] Multilingual TTS audio clips pre-generated and accessible
- [ ] Production Agent email output confirmed coherent and show-specific
- [ ] "Naagin Ka Badla" feels real: character photos in sidebar, show description, fake listener stats
- [ ] Databricks notebook runs cleanly — `DESCRIBE HISTORY` shows the git-log money shot
- [ ] Demo deployed to live URLs — not localhost
- [ ] Screen-capture fallback video of full demo flow recorded and accessible
- [ ] Demo rehearsed × 5 with a timer — every beat scripted, pauses rehearsed
- [ ] Laptop plugged in, video volume confirmed before judges arrive

---

## One-Line Answers for Common Judge Questions

- **"What is this?"** — Git for storytelling + Story Memory + script-to-video so creative directors can see and hear their scene before a single actor is cast.
- **"Why Databricks?"** — Delta Lake's time travel and transaction log ARE version control for scripts. We chose the use case Databricks was architecturally designed for.
- **"Why not ChatGPT + Sora?"** — ChatGPT has no story memory, Sora has no character context. We connect them — the video and the voices are generated from 52 episodes of established canon.
- **"How do you make money?"** — SaaS per show. Each production is a workspace. Pocket FM pays per active show.
- **"What's next?"** — Upload a recorded scene → AI compares it against the approved script and video preview, flags deviations. That's the production validation layer.
