# GitScript AI — Demo Cheat Sheet

## The One-Liner

> "GitScript is the AI-native collaboration platform for audio drama writers — write a scene, get a cinematic video preview with your characters' voices, in five languages, before a single actor is cast."

## The Problem (20 seconds)

- Pocket FM: 400M listeners, shows running 200–700 episodes
- Writing teams of 5–12 coordinating over WhatsApp + Google Docs
- Creative directors can't see or hear a scene until after recording
- Continuity errors caught in post = expensive re-records
- "FINAL_v4_PRIYA_REVISED_REAL.docx" — every judge knows this pain

## The 3 Wow Moments

1. **Retcon caught from 14 episodes ago** — AI finds contradiction, cites exact quotes from Episodes 14, 27, 38. PAUSE 2 seconds after.
2. **Dialogue rewriter** — right-click a flat clichéd line, diff appears, Vasuki's voice emerges in the rewrite. Every judge understands this instantly.
3. **Scene preview video with character voices** — Sora 2 visuals + TTS dialogue merged. DO NOT TALK OVER IT. Let it play in full silence.

## Demo Flow (5 minutes, 8 beats)

| Time | Beat | Feature |
| --- | --- | --- |
| 0:00–0:20 | Dashboard — two conflicting commits visible | Git versioning |
| 0:20–1:20 | Story Memory search → retcon badge → citation panel | Story Memory + AI Review |
| 1:20–2:00 | Right-click flat line → diff → Accept | Dialogue Rewriter |
| 2:00–2:30 | Commit + AI Merge (Blind Seer flagged) | Git + AI PR Review |
| 2:30–3:00 | Knowledge Graph opens — portrait nodes | Knowledge Graph + Character Portraits |
| 3:00–3:45 | Scene preview video — visuals + voices play | Sora 2 + TTS |
| 3:45–4:15 | Click Tamil — Devanagari becomes Tamil script, TTS plays | Multilingual |
| 4:15–5:00 | Launch Production Agent — email streams, Gantt renders | Production Agent |

## The 3 Sacred Rules

1. After the retcon reveal — **STOP TALKING FOR 2 FULL SECONDS**
2. When the video plays — **DO NOT TALK. LET IT PLAY IN FULL.**
3. Never show a terminal, a git command, or a localhost URL

## Everything Is Pre-Generated

- Retcon detection result: cached
- Dialogue rewrite output: validated and confirmed better
- AI Merge result: cached
- Scene preview MP4s (×2): pre-generated Sora 2 + TTS merged
- Character portraits (×10): in Supabase Storage
- Translations (3 scenes × 4 languages): pre-generated
- Multilingual TTS audio: pre-generated MP3s
- Production Agent email: one real GPT-4o-mini stream (coherent, show-specific)

## Judge Q&A

**"How is this different from GitHub + AI plugins?"**
GitHub has no story memory and generates no previews. GitScript catches that a white serpent in Episode 53 contradicts Episode 14 — and lets you watch a cinematic preview of the corrected scene. No plugin does either.

**"Can't writers just use ChatGPT + Sora?"**
ChatGPT has no persistent story memory. Sora has no character context. We connect them — the video prompt is built from 52 episodes of canon, the voices are assigned from character profiles, the rewrite knows Vasuki's voice because it has read every scene she appears in. Not two tools. One platform.

**"How long does video generation take?"**
1–4 minutes per clip. Writer finishes a scene, hits Generate, gets a coffee. Pre-generated for this demo — same pipeline either way.

**"Can we see the Production Agent actually send an email?"**
The intelligence is real — it reads the script and generates contextually accurate content. The SMTP connector is a one-afternoon integration scoped out deliberately to focus on the harder creative AI layer.

**"Why Databricks?"**
Delta Lake's time travel IS version control for scripts. `DESCRIBE HISTORY` looks identical to `git log`. We chose the use case Databricks was architecturally designed for — not bolted on.

**"How do you make money?"**
SaaS per show. Each production is a workspace. Pocket FM pays per active show.

**"What's next?"**
Upload a recorded scene → AI compares against the approved script and video preview, flags deviations. Production validation layer. Not in today's MVP — that's the roadmap.

## Technology Badges (closing slide)

- OpenAI: Sora 2 (video) + GPT-4o (intelligence + translation) + TTS (character voices) + DALL-E 3 (portraits) + embeddings
- Databricks: Delta Lake + Vector Search + MLflow
- Next.js + FastAPI + Supabase + pgvector + ffmpeg
