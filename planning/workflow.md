# GitScript AI — UX/UI Workflow Document

> **Purpose:** This document describes every screen, interaction, state transition, data flow, and
> user journey in GitScript AI. It is written for diagram-generation tools (Google Stitch, Whimsical,
> Miro AI, Figma AI, Lucidchart) to interpret and render as flowcharts, wireframe maps, and sequence diagrams.

---

## 1. APP NAVIGATION MAP

```
Root (/)
  └── Dashboard (/dashboard)
        ├── Story Card → Story Overview (/story/[id])
        │     ├── Script Editor (/story/[id]/editor)
        │     │     ├── [Panel] Commit Sidebar (slide-in, right)
        │     │     ├── [Panel] AI Review Panel (slide-in, right)
        │     │     ├── [Overlay] Dialogue Rewriter Diff (bottom slide-up)
        │     │     └── [Overlay] Scene Preview Video Player (full-width slide-up)
        │     │
        │     ├── Story Memory (/story/[id]/memory)
        │     │     └── [Results] Episode Citation Cards (inline)
        │     │
        │     ├── Knowledge Graph (/story/[id]/graph)
        │     │     └── [Panel] Character Detail Panel (slide-in, right)
        │     │
        │     └── Pull Requests (/story/[id]/pulls)
        │           ├── PR List
        │           └── PR Detail (/story/[id]/pulls/[prId])
        │                 ├── [Left] Script Diff Viewer
        │                 ├── [Right] AI Commentary Panel
        │                 ├── [Action] AI Merge Button → Merged Scene View
        │                 └── [Action] Generate Scene Preview → Video Player
        │
        └── [Global] Language Selector (editor toolbar) → Multilingual Split Pane
              └── [Panel] TTS Audio Player (bottom bar)
```

---

## 2. FULL USER JOURNEY — PRIMARY DEMO FLOW (8 Beats, 5 Minutes)

```
[START] User opens GitScript in browser (deployed Vercel URL)
  │
  ▼
[BEAT 1] Dashboard — Story Repository
  User sees: "Naagin Ka Badla" story card
  Sees: 52 episodes · 3 writers · stats bar (episodes, branches, consistency score)
  Action: Clicks into the story
  │
  ▼
[BEAT 1 cont.] Story Overview
  User sees: Episode list with commit history timeline
  Sees: Episode 51 — TWO commits visible (Arjun: Saturday, Sneha: Sunday)
  Sees: Conflict indicator badge between two commits
  Narration trigger: "Two writers rewrote the same scene. They'd never know."
  │
  ▼
[BEAT 2] Story Memory Search
  Navigation: Clicks "Story Memory" tab in story sidebar
  User sees: Search input box + empty results area
  Action: Types "What is the status of the white serpent bloodline?"
  System: RAG fires (pre-cached), 3 parallel sub-queries
  User sees: 3 Episode Citation Cards appear — Episodes 14, 27, 38
  Each card shows: episode number, scene heading, quoted passage, relevance score
  PAUSE MOMENT: User reads the citations. Judges absorb the depth.
  │
  ▼
[BEAT 2 cont.] Retcon Detection
  Navigation: Clicks into Episode 53, Scene 4 in the editor
  User sees: Script in Monaco editor
  User sees: RED BADGE annotation glowing on one specific line
  Action: Clicks the red badge
  System: AI Review Panel slides in from the right
  User sees:
    - [CRITICAL] badge in crimson
    - Retcon description text
    - Source quote from Episode 14 ("white serpent bloodline extinct")
    - Current quote from Episode 53 ("ivory-white serpent")
    - 3 story-aware fix suggestions
  PAUSE MOMENT: 2 full seconds of silence after reading the flag.
  │
  ▼
[BEAT 3] Dialogue Rewriter
  User stays in Monaco editor, same scene
  User sees: Flat dialogue line — "Tumne mujhe dhoka diya."
  Action: Right-clicks the line → context menu appears
  User sees: Context menu item "Rewrite with AI →"
  Action: Clicks "Rewrite with AI"
  System: API call fires (pre-cached), MonacoDiffEditor panel slides up from bottom
  User sees:
    - LEFT panel (red-tinted): Original flat line
    - RIGHT panel (green-tinted): AI-rewritten line with Vasuki's voice
    - [Accept] button (teal) · [Reject] button (gray)
  Action: Clicks [Accept]
  System: Diff panel closes, editor.executeEdits() replaces line in place
  User sees: The better line is now in the script. Clean. Final.
  │
  ▼
[BEAT 4] Git Commit + AI Pull Request Review
  Action: Clicks [Commit] button in editor toolbar
  User sees: Commit modal — message input, author tag, timestamp
  Action: Types commit message, confirms
  System: Commit saved to DB (Delta Lake sync in background)
  User sees: New commit appears in Commit Sidebar timeline
  Navigation: Clicks "Pull Requests" tab
  User sees: PR card — "Arjun/flashback-rewrite → main"
  Action: Opens the PR
  User sees:
    - LEFT panel: Side-by-side diff (Arjun's lines vs Sneha's)
    - RIGHT panel: AI Commentary (loading skeleton → content appears)
    - AI commentary shows: summary, continuity flags, character voice scores
    - NEW FLAG: "Blind Seer — character not found in 52 episodes of story memory"
  Action: Clicks [AI Merge]
  System: Merged scene synthesized (pre-cached)
  User sees:
    - Merged content in editor: Arjun lines in blue, Sneha lines in amber, AI bridges in white
    - AI Notes: "Preserved both voices. Flagged: Blind Seer (unestablished)."
  │
  ▼
[BEAT 5] Knowledge Graph
  Navigation: Clicks "Knowledge Graph" tab in story sidebar
  User sees: Force-directed graph animates into view
  Each character node: circular, AI-generated portrait as background image
  Nodes: character (teal border), location (gold border), event (purple), prophecy (white)
  Edges: labeled relationships ("betrays", "is_sibling_of", "appears_in")
  Action: Clicks Vasuki's portrait node
  System: Character Detail Panel slides in from the right
  User sees:
    - Vasuki's portrait (full width of panel)
    - Stats: 17 episodes · 4 active relationships
    - Established facts list (from Story Memory)
    - "White serpent bloodline" fact highlighted in crimson — the same contradiction
    - Backlinks: "Every scene that mentions Vasuki"
  │
  ▼
[BEAT 6] Scene Preview Video
  Navigation: Returns to approved merged scene (Episode 51)
  User sees: [Generate Scene Preview] button in editor toolbar
  Action: Clicks button
  System: Progress bar animates (pre-cached result — plays instantly in demo)
  System: Screen dims slightly
  User sees: Full-width video player slides up from bottom
  Video plays: 8 seconds — dark haveli corridor, candlelight, serpent silhouette
  Audio: Vasuki speaks (shimmer voice) · Rudra responds (onyx voice)
  DO NOT TALK OVER VIDEO — let it play in full silence
  After video ends:
  User sees: Video player shrinks to side panel, script remains in editor
  │
  ▼
[BEAT 7] Multilingual Localization
  User sees: Language selector buttons in editor toolbar: HI · TA · TE · BN · MR
  Action: Clicks [TA] (Tamil)
  System: Split pane opens (pre-cached)
  User sees:
    - LEFT half: Original Devanagari script
    - RIGHT half: Tamil script (Noto Sans font rendering)
    - BOTTOM bar: TTS Audio Player with two buttons [▶ Tamil] [▶ Hindi]
  Action: Clicks [▶ Tamil]
  User hears: Scene spoken in Tamil (nova voice, pre-generated MP3)
  Action: Clicks [▶ Hindi]
  User hears: Scene spoken in Hindi
  Character names never translated — Vasuki stays Vasuki in both columns.
  │
  ▼
[BEAT 8] Production Agent
  User sees: [Launch Production Agent] button on approved episode card
  Action: Clicks button
  System: Three-column panel opens (full-width overlay)
  User sees:
    - LEFT column: Agent Task checklist (items tick off with animation via setTimeout)
    - CENTER column: Agent stream (typewriter text scrolling)
    - RIGHT column: Artifact cards materializing one by one
  Task ticks: Parse Script ✓ · Extract Cast ✓ · Draft Emails ⟳ · Scout Locations · Build Schedule
  Stream shows: Real GPT-4o-mini SSE stream — email to Priya Sharma appearing word by word
  Artifacts: Email card · Location card (Mehrangarh Fort image + ₹45,000/day) · Gantt table
  │
  ▼
[BEAT 8 cont.] Closing — Story Graph
  System: Three-column panel closes
  Navigation: Returns to Knowledge Graph full view
  User sees: Full network — all characters, all relationships, the complete story universe
  Narration: "Git for storytelling. Story Memory. Preview before recording. Five languages. Production on the other side."
  [END]
```

---

## 3. SCREEN-BY-SCREEN BREAKDOWN

### SCREEN 1: Dashboard

```
┌─────────────────────────────────────────────────────────────────────────┐
│  NAVBAR: GitScript AI [logo]                          [Writer: Priya ▼] │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Your Stories                                    [+ New Story]          │
│                                                                         │
│  ┌───────────────────────────────────────────────────────────────────┐  │
│  │  STORY CARD: "Naagin Ka Badla"                                    │  │
│  │  ──────────────────────────────────────────                       │  │
│  │  [Show thumbnail / atmospheric art]                               │  │
│  │                                                                   │  │
│  │  STATS BAR:                                                       │  │
│  │  52 Episodes · 3 Writers · 4 Branches · Consistency: 94%         │  │
│  │                                                                   │  │
│  │  Last commit: "Ep 53 Scene 4 — Vasuki reveal draft" · 2h ago     │  │
│  │                                                        [Open →]  │  │
│  └───────────────────────────────────────────────────────────────────┘  │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘

STATE: idle
ACTIONS: Click story card → navigate to /story/[id]
         Click [+ New Story] → create story modal
DATA SHOWN: series.title, series.total_episodes, branches count, 
            latest commit message, consistency_score (from AI review runs)
```

---

### SCREEN 2: Script Editor (Core Writing Surface)

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│  NAVBAR: GitScript AI > Naagin Ka Badla > Episode 53              [Writer: Priya ▼]     │
├──────────────────┬──────────────────────────────────────────────────────────────────────┤
│  STORY SIDEBAR   │  EDITOR TOOLBAR                                                      │
│  ─────────────   │  [Episode 53 ▼] [Branch: main ▼] [HI ▼] [AI Review] [Commit] [···]  │
│  📂 Episodes     ├──────────────────────────────────────────────────────────────────────┤
│  📚 Memory       │                                                                      │
│  🕸  Graph       │  MONACO EDITOR (full height)                                         │
│  ⤵  Pull Reqs   │                                                                      │
│                  │  INT. ANCIENT TEMPLE — NIGHT                                          │
│  BRANCH          │                                                                      │
│  main ●          │  The moonlight catches the curve of VASUKI's spine as she rises.     │
│  arjun/flash..   │                                                                      │
│                  │  VASUKI                                  ← [RED BADGE ●] (clickable) │
│                  │    Tumne mujhe dhoka diya.              (retcon flag on this line)    │
│                  │                                                                      │
│                  │  RUDRA                                                               │
│                  │    I did what had to be done.                                        │
│                  │                                                                      │
└──────────────────┴──────────────────────────────────────────────────────────────────────┘

ACTIVE STATES (panels, never all open at once):
  A) DEFAULT: editor full width, no panels
  B) COMMIT SIDEBAR OPEN: editor 65%, commit timeline 35% (right)
  C) AI REVIEW PANEL OPEN: editor 55%, AI flags panel 45% (right)  
  D) DIALOGUE REWRITER OPEN: editor top 55%, diff panel bottom 45% (slide-up)
  E) VIDEO PLAYER OPEN: editor dimmed, full-width video player center overlay
  F) MULTILINGUAL SPLIT: left 50% original script, right 50% translated script

INTERACTIVE ELEMENTS:
  - Right-click on any text → context menu: [Rewrite with AI] [Add to Story Memory] [Comment]
  - Click red badge → opens AI Review Panel (State C)
  - [AI Review] button → runs consistency check, renders badge annotations
  - [Commit] button → opens commit modal
  - Branch selector → switches editor content to branch HEAD
  - Language selector [HI/TA/TE/BN/MR] → opens State F
```

---

### SCREEN 3: Commit Sidebar (Panel State)

```
EDITOR (65% width) | COMMIT SIDEBAR (35% width, slide in from right)
                   ┌──────────────────────────────────────────────┐
                   │  Version History — Episode 53               ✕ │
                   │  ──────────────────────────────────────────   │
                   │                                               │
                   │  ● Aug 14, 22:41 — Priya                     │
                   │  │ "Ep 53 Scene 4 — Vasuki reveal draft"      │
                   │  │ [View Diff] [Rollback]                     │
                   │  │                                            │
                   │  ● Aug 13, 18:20 — Sneha                     │
                   │  │ "Revised atmospheric staging"              │
                   │  │ [View Diff] [Rollback]                     │
                   │  │                                            │
                   │  ● Aug 12, 09:11 — Arjun                     │
                   │    "Guilt monologue, restructured"            │
                   │    [View Diff] [Rollback]                     │
                   │                                               │
                   │  + Load older commits                         │
                   └──────────────────────────────────────────────┘

ACTIONS:
  [View Diff] → opens MonacoDiffEditor overlay (current vs selected commit)
  [Rollback] → confirmation modal → restores editor content from that commit snapshot
  [✕] → closes sidebar, returns to State A
DATA: commits table (branch_id, episode_id, author, message, created_at)
```

---

### SCREEN 4: AI Review Panel (Panel State)

```
EDITOR (55% width) | AI REVIEW PANEL (45% width, slide in from right)
                   ┌──────────────────────────────────────────────┐
                   │  AI Consistency Review — Episode 53        ✕  │
                   │  ──────────────────────────────────────────   │
                   │  Verdict: ⚠ ISSUES FOUND                      │
                   │  Character Scores: Vasuki 72 · Rudra 88       │
                   │                                               │
                   │  ┌──────────────────────────────────────────┐ │
                   │  │ ● CRITICAL — Retcon Detected             │ │
                   │  │ Line 14: "Vasuki...ivory-white serpent"  │ │
                   │  │                                          │ │
                   │  │ Contradicts:                             │ │
                   │  │  Ep 14, Sc 3: "...bloodline extinct"    │ │
                   │  │  Ep 27, Sc 1: "...no survivors remain"  │ │
                   │  │  Ep 38, Sc 5: "...confirmed by Elder"   │ │
                   │  │                                          │ │
                   │  │ Suggested fixes:                         │ │
                   │  │  1. Remove the white serpent reference   │ │
                   │  │  2. Frame as illusion / vision           │ │
                   │  │  3. Rewrite as a NEW bloodline reveal    │ │
                   │  └──────────────────────────────────────────┘ │
                   │                                               │
                   │  ┌──────────────────────────────────────────┐ │
                   │  │ ● MINOR — Character Voice Drift          │ │
                   │  │ Rudra's line lacks his trademark control │ │
                   │  │ Suggestion: more composed, less reactive  │ │
                   │  └──────────────────────────────────────────┘ │
                   └──────────────────────────────────────────────┘

TRIGGER: Click red badge in editor OR click [AI Review] toolbar button
DATA SOURCE: POST /ai/review → GPT-4o → AIReviewResponse schema
             flags[]: severity, description, conflicting_episode, quotes, suggested_fix
             character_scores: {Vasuki: 72, Rudra: 88}
```

---

### SCREEN 5: Dialogue Rewriter (Bottom Slide-Up Panel)

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│  MONACO EDITOR (top 55% of screen)                                                      │
│  ... [script content, slightly dimmed] ...                                              │
│  VASUKI                                                                                 │
│    [SELECTED TEXT: "Tumne mujhe dhoka diya."]  ← highlighted in blue                   │
│    RIGHT-CLICK CONTEXT MENU:                                                            │
│      ┌────────────────────────┐                                                         │
│      │ ✍ Rewrite with AI  →  │  ← primary action                                      │
│      │ 🔗 Add to Story Memory │                                                         │
│      │ 💬 Comment             │                                                         │
│      └────────────────────────┘                                                         │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│  DIALOGUE REWRITER DIFF PANEL (bottom 45%, slides up from bottom edge)                  │
│  ─────────────────────────────────────────────────────────────────────                  │
│  ┌──────────────────────────────────┐  ┌──────────────────────────────────┐            │
│  │ ORIGINAL                         │  │ REWRITE (Vasuki's voice)         │            │
│  │ ─────────                        │  │ ──────────────────────           │            │
│  │ VASUKI                           │  │ VASUKI                           │            │
│  │   Tumne mujhe dhoka diya.        │  │   You made your choice, Rudra.   │            │
│  │                                  │  │   I am the consequence.          │            │
│  │ [gray, crossed-out tint]         │  │ [clean, green tint]              │            │
│  └──────────────────────────────────┘  └──────────────────────────────────┘            │
│                                                                                         │
│         [Reject — close panel]                     [Accept — replace in editor] (teal) │
└─────────────────────────────────────────────────────────────────────────────────────────┘

TRIGGER: Right-click → "Rewrite with AI" (editor.addAction registered on mount)
API: POST /api/rewrite-dialogue { selected_text, character_names, scene_context }
     → gpt-4o-mini → rewritten dialogue string
ACCEPT ACTION: editor.executeEdits() replaces selection range in place, panel closes
REJECT ACTION: panel closes, editor unchanged
```

---

### SCREEN 6: Story Memory Search

```
┌─────────────────────────────────────────────────────────────────────────┐
│  NAVBAR + STORY SIDEBAR                                                 │
├──────────────────┬──────────────────────────────────────────────────────┤
│  STORY SIDEBAR   │  Story Memory                                        │
│  ─────────────   │  ─────────────────────────────────────────────────   │
│  📂 Episodes     │  Ask anything about your story's canon:              │
│  📚 Memory  ●    │  ┌────────────────────────────────────────────────┐  │
│  🕸  Graph       │  │ What is the status of the white serpent...    🔍 │  │
│  ⤵  Pull Reqs   │  └────────────────────────────────────────────────┘  │
│                  │                                                      │
│                  │  3 results found — ranked by relevance              │
│                  │                                                      │
│                  │  ┌──────────────────────────────────────────────┐   │
│                  │  │ Episode 14 · Scene 3          Relevance: 98% │   │
│                  │  │ "The last of the white serpent bloodline was  │   │
│                  │  │  exterminated at Mahabaleshwar. None remain." │   │
│                  │  │ Characters: Arjun, The Elder                  │   │
│                  │  │ [Open Episode]                                │   │
│                  │  └──────────────────────────────────────────────┘   │
│                  │                                                      │
│                  │  ┌──────────────────────────────────────────────┐   │
│                  │  │ Episode 27 · Scene 1          Relevance: 94% │   │
│                  │  │ "...no survivors of the ivory bloodline       │   │
│                  │  │  remain above the earth."                    │   │
│                  │  │ Characters: The Elder                         │   │
│                  │  │ [Open Episode]                                │   │
│                  │  └──────────────────────────────────────────────┘   │
│                  │                                                      │
│                  │  ┌──────────────────────────────────────────────┐   │
│                  │  │ Episode 38 · Scene 5          Relevance: 91% │   │
│                  │  │ "The Elder confirmed it — the white serpent   │   │
│                  │  │  line ends with the massacre."               │   │
│                  │  │ Characters: Vasuki, The Elder                 │   │
│                  │  │ [Open Episode]                                │   │
│                  │  └──────────────────────────────────────────────┘   │
└──────────────────┴──────────────────────────────────────────────────────┘

API: POST /memory/search { query: string, series_id: UUID }
     → 3 parallel sub-queries (semantic + character-specific + location continuity)
     → top-k results with episode_number, scene_heading, quoted_passage, relevance_score
     → backed by Databricks Vector Search (pgvector fallback)
STATES: idle → loading (skeleton cards) → results rendered
```

---

### SCREEN 7: Pull Request List + Detail

```
PR LIST VIEW:
┌─────────────────────────────────────────────────────────────────────────┐
│  Pull Requests — Naagin Ka Badla                    [Open New PR]       │
│  ─────────────────────────────────────────────────────────────────────  │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │  OPEN  arjun/flashback-rewrite → main                          │    │
│  │  Episode 51 · Conflict in Episode 51 flashback scene           │    │
│  │  Arjun vs Sneha · 2 commits · +24 −18 lines                    │    │
│  │  ⚠ AI Review: 1 flag (Unestablished character)     [Review →] │    │
│  └─────────────────────────────────────────────────────────────────┘    │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘

PR DETAIL VIEW (/story/[id]/pulls/[prId]):
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│  PR: arjun/flashback-rewrite → main                   [AI Merge] [Close PR]            │
├──────────────────────────────────────────┬──────────────────────────────────────────────┤
│  DIFF VIEWER (left 55%)                  │  AI COMMENTARY (right 45%)                  │
│  ─────────────────────────────────────   │  ─────────────────────────────────────────  │
│  Branch: arjun/flashback-rewrite         │  Verdict: APPROVE WITH SUGGESTIONS          │
│                                          │  Confidence: 78%                            │
│  - [red] ARJUN original line             │                                             │
│  + [green] SNEHA revised line            │  Summary:                                   │
│    [white] unchanged context             │  Sneha's staging deepens atmosphere.        │
│                                          │  Arjun's guilt arc intact. Conflict on      │
│  [Inline suggestion marker] ←─────────── │  character introduction.                   │
│                                          │                                             │
│                                          │  ⚠ CONTINUITY FLAG:                        │
│                                          │  "Blind Seer" — not found in 52 episodes   │
│                                          │  of Story Memory. Unestablished character.  │
│                                          │                                             │
│                                          │  Character Voice Scores:                   │
│                                          │  Vasuki: 84  Rudra: 91  Elder: 77          │
│                                          │                                             │
│                                          │  Threads opened: Blind Seer subplot        │
│                                          │  Threads advanced: Vasuki revenge arc      │
├──────────────────────────────────────────┴──────────────────────────────────────────────┤
│  [AI Merge] → merges both versions, synthesizes conflicts, highlights contributions     │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│                   MERGED VIEW (appears after AI Merge)                                  │
│  [Blue lines: Arjun's contribution] [Amber lines: Sneha's] [White lines: AI bridge]   │
│  AI Notes: "Preserved both voices. Flagged: Blind Seer (unestablished). See note."    │
│                                                                                         │
│            [Generate Scene Preview]  ← opens video pipeline                           │
└─────────────────────────────────────────────────────────────────────────────────────────┘

API CALLS:
  GET /ai/pr-review?pr_id={id} → PRReview schema (summary, flags, voice scores, threads)
  POST /ai/merge { source_branch, target_branch } → MergeResult schema (merged_content, contributions)
  POST /ai/generate-video { scene_text, episode_id } → video_url (async, polls for completion)
```

---

### SCREEN 8: Knowledge Graph

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│  NAVBAR + STORY SIDEBAR                                                                 │
├──────────────────┬──────────────────────────────────────────────────────────────────────┤
│  STORY SIDEBAR   │  Knowledge Graph — Naagin Ka Badla                                  │
│  ─────────────   │  ─────────────────────────────────────────────────────────────────  │
│  📂 Episodes     │  FILTER BAR: [Characters ●] [Locations] [Events] [Prophecies]       │
│  📚 Memory       │  ─────────────────────────────────────────────────────────────────  │
│  🕸  Graph  ●    │                                                                      │
│  ⤵  Pull Reqs   │                                                                      │
│                  │   CYTOSCAPE.JS FORCE-DIRECTED GRAPH (full canvas)                   │
│                  │                                                                      │
│                  │     [Vasuki portrait node] ─── betrays ──→ [Rudra portrait node]   │
│                  │           │                                        │                │
│                  │       mentors                                  allied_with          │
│                  │           │                                        │                │
│                  │     [Elder portrait node]              [Singh family node]          │
│                  │           │                                                         │
│                  │       prophecy_about                                                │
│                  │           │                                                         │
│                  │     [White Serpent node]  ─── contradicts ──→ [Ep 53 event node]  │
│                  │                                                                      │
│                  │  Legend: ● Character  ◆ Location  ▲ Event  ✦ Prophecy              │
├──────────────────┴────────────────────────────────┬─────────────────────────────────────┤
│                                                   │  CHARACTER DETAIL PANEL (slide-in) │
│                                                   │  ────────────────────────────────  │
│  [ON NODE CLICK → panel slides in from right]    │  [Vasuki portrait — full width]    │
│                                                   │                                   │
│                                                   │  Vasuki                           │
│                                                   │  Serpent goddess · Protagonist    │
│                                                   │  First appearance: Episode 1      │
│                                                   │  Total appearances: 17 episodes   │
│                                                   │                                   │
│                                                   │  Active Relationships (4):        │
│                                                   │  → Rudra (betrayed her)           │
│                                                   │  → Elder (mentors her)            │
│                                                   │  → Singh bloodline (hunts)        │
│                                                   │  → White serpent prophecy         │
│                                                   │                                   │
│                                                   │  Established Facts:               │
│                                                   │  • Last of serpent clan           │
│                                                   │  • Can shapeshift (Ep 3)         │
│                                                   │  ⚠ White bloodline — RETCON      │
│                                                   │                                   │
│                                                   │  Backlinks (Story Memory):        │
│                                                   │  17 scenes reference Vasuki       │
│                                                   │  [Search all →]                  │
└───────────────────────────────────────────────────┴─────────────────────────────────────┘

GRAPH INTERACTION:
  Drag nodes: reposition freely (Cytoscape.js pan/zoom)
  Click node → Character Detail Panel slides in
  Hover edge → tooltip shows relationship label + episode it was established
  Click [Search all →] → navigates to Story Memory with character pre-filled
DATA: GET /graph/{series_id} → { nodes: GraphNode[], edges: GraphEdge[] }
NODE STYLE: background-image: data(avatarUrl), background-fit: cover, shape: ellipse
            border-color: teal for protagonists, gold for supporting, red for antagonists
```

---

### SCREEN 9: Scene Preview Video Player (Overlay State)

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│  [EDITOR SCREEN — dimmed 50% overlay underneath]                                        │
│                                                                                         │
│  ┌───────────────────────────────────────────────────────────────────────────────────┐  │
│  │                                                                                   │  │
│  │  VIDEO PLAYER (full browser width, 16:9 aspect ratio)                            │  │
│  │  ─────────────────────────────────────────────────────                           │  │
│  │                                                                                   │  │
│  │         [8-second cinematic Sora 2 video]                                        │  │
│  │         Dark haveli · Candlelight · Serpent silhouette                           │  │
│  │         Vasuki speaks (shimmer voice) · Rudra responds (onyx voice)              │  │
│  │                                                                                   │  │
│  │  [Progress bar at bottom of video]                                               │  │
│  │                                                                                   │  │
│  └───────────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                         │
│  Below video: "Episode 51 · Scene 3 · Generated with Sora 2 + OpenAI TTS"             │
│               [Play Again]  [Fullscreen]  [Download]  [✕ Close]                        │
│                                                                                         │
│  GENERATION STATUS (shown while generating, replaced by video on completion):           │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐    │
│  │  Generating Scene Preview...                                                    │    │
│  │  ▰▰▰▰▰▱▱▱▱▱  Converting scene to cinematic prompt...                           │    │
│  │  ▰▰▰▰▰▰▰▱▱▱  Generating 8-second Sora 2 video...                               │    │
│  │  ▰▰▰▰▰▰▰▰▱▱  Synthesizing character voices (TTS)...                            │    │
│  │  ▰▰▰▰▰▰▰▰▰▰  Merging audio track (ffmpeg)...                                   │    │
│  └─────────────────────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────────────────────┘

TRIGGER: [Generate Scene Preview] button in editor toolbar OR PR detail view
PIPELINE:
  1. POST /ai/scene-to-video-prompt { scene_text, character_descriptions, series_style }
     → GPT-4o-mini → { prompt, negative_prompt }
  2. POST /ai/generate-video { prompt } → async job_id (Sora 2 or Kling fallback)
  3. GET /ai/video-status/{job_id} → poll every 5s → { status, video_url } 
  4. POST /audio/preview { dialogue_lines, voice_assignments }
     → TTS per character line → stitched MP3
  5. POST /ai/merge-audio-video { video_url, audio_url } → ffmpeg → final MP4
DEMO NOTE: All above is pre-cached. Step 2 returns instantly. Video plays within 1 second.
```

---

### SCREEN 10: Multilingual Split Pane (Editor State F)

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│  NAVBAR + STORY SIDEBAR                                                                 │
├──────────────────┬──────────────────────────────────────────────────────────────────────┤
│  STORY SIDEBAR   │  EDITOR TOOLBAR                                                      │
│                  │  [Episode 51 ▼] [Branch: main ▼]  [HI] [TA ●] [TE] [BN] [MR]      │
│                  │                                         ↑ selected, highlighted gold │
│                  ├──────────────────────────────────────────────────────────────────────┤
│                  │                                                                      │
│                  │  ┌──────────────────────────────┐ ┌──────────────────────────────┐ │
│                  │  │ HINDI (Original)              │ │ TAMIL (Translated)           │ │
│                  │  │ ─────────────                 │ │ ──────────────               │ │
│                  │  │                               │ │                              │ │
│                  │  │ INT. प्राचीन मंदिर — रात     │ │ INT. பழங்கால கோயில் — இரவு  │ │
│                  │  │                               │ │                              │ │
│                  │  │ वासुकि धीरे उठती है, उसकी   │ │ வாசுகி மெதுவாக எழுகிறாள்,   │ │
│                  │  │ रीढ़ की हड्डी पर चाँदनी      │ │ அவளது முதுகெலும்பில்         │ │
│                  │  │ पड़ती है।                    │ │ நிலவொளி படுகிறது.            │ │
│                  │  │                               │ │                              │ │
│                  │  │ वासुकि                        │ │ வாசுகி                       │ │
│                  │  │   तुमने मुझे धोखा दिया।      │ │   நீ என்னை ஏமாற்றினாய்.      │ │
│                  │  │                               │ │ (character name preserved)   │ │
│                  │  │  [Read-only]                  │ │  [Read-only]                 │ │
│                  │  └──────────────────────────────┘ └──────────────────────────────┘ │
│                  │                                                                      │
│                  ├──────────────────────────────────────────────────────────────────────┤
│                  │  AUDIO PLAYER BAR (bottom)                                           │
│                  │  [▶ Hindi]  [▶ Tamil]   ━━━━━━━━━━━━━ 0:24 / 1:12   [↓ Download]  │
└──────────────────┴──────────────────────────────────────────────────────────────────────┘

TRIGGER: Click language button in toolbar ([TA] / [TE] / [BN] / [MR])
API: POST /api/localize { scene_text, target_language }
     → GPT-4o translation (temperature 0.3) → translated_text
     → POST /audio/preview { text: translated_text, voice: "nova" } → MP3
DEMO: All 3 scenes × 4 languages pre-generated. Click returns instantly.
FONT: Noto Sans (Devanagari), Noto Sans Tamil, Noto Sans Telugu, Noto Sans Bengali
NOTE: Character proper nouns (Vasuki, Rudra, Elder) never translated.
```

---

### SCREEN 11: Production Agent (Full-Width Overlay)

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│  EPISODE CARD: "Episode 51 — Approved"                   [Launch Production Agent]     │
│  ─────────────────────────────────────────────────────────────────────────────────────  │
│  [ON CLICK → three-column panel opens as full-width overlay]                           │
├──────────────────────┬───────────────────────────────────┬─────────────────────────────┤
│  AGENT TASKS         │  AGENT STREAM                     │  ARTIFACTS                  │
│  ──────────────      │  ────────────                     │  ─────────                  │
│                      │                                   │                             │
│  ✓ Parse script      │  > Parsing script for             │                             │
│  ✓ Extract cast      │    Episode 51...                  │                             │
│  ⟳ Draft emails      │                                   │                             │
│  ○ Scout locations   │  > Identified cast:               │                             │
│  ○ Build schedule    │    Priya Sharma, Arjun            │                             │
│                      │    Kapoor, Ravi Verma             │                             │
│  [each item ticks    │                                   │                             │
│   off with animation │  > Drafting confirmation          │  ┌─────────────────────┐   │
│   via setTimeout]    │    email to Priya Sharma...       │  │ EMAIL DRAFT CARD    │   │
│                      │                                   │  │ ─────────────────── │   │
│                      │  [Real GPT-4o-mini SSE stream]    │  │ To: Priya Sharma    │   │
│                      │  Dear Priya,                      │  │ Re: Ep 51 Shoot     │   │
│                      │  Confirming your call             │  │                     │   │
│                      │  time for August 14th,            │  │ [streaming text     │   │
│                      │  6:30 AM, for the                 │  │  appears here]      │   │
│                      │  temple night sequence...         │  └─────────────────────┘   │
│                      │                                   │                             │
│                      │  > Scouting locations for         │  ┌─────────────────────┐   │
│                      │    desert temple exterior...      │  │ LOCATION CARD       │   │
│                      │                                   │  │ ─────────────────── │   │
│                      │  > Building shoot schedule        │  │ [Mehrangarh Fort    │   │
│                      │    for 12 scenes...               │  │  image]             │   │
│                      │                                   │  │ Jodhpur, Rajasthan  │   │
│                      │                                   │  │ ₹45,000 / day       │   │
│                      │                                   │  └─────────────────────┘   │
│                      │                                   │                             │
│                      │                                   │  ┌─────────────────────┐   │
│                      │                                   │  │ GANTT SCHEDULE      │   │
│                      │                                   │  │ ─────────────────── │   │
│                      │                                   │  │ [10-row colored     │   │
│                      │                                   │  │  schedule table]    │   │
│                      │                                   │  └─────────────────────┘   │
├──────────────────────┴───────────────────────────────────┴─────────────────────────────┤
│                                                               [Close Agent] (top right) │
└─────────────────────────────────────────────────────────────────────────────────────────┘

API: POST /api/agent/production (SSE stream)
     → One real GPT-4o-mini call for email content
     → All other outputs: hardcoded UI theatre with setTimeout animations
     → Location card: hardcoded Unsplash image + fixed data
     → Gantt: hardcoded HTML table with colored cells
```

---

## 4. DATA FLOW DIAGRAMS

### 4A. Story Memory RAG Pipeline

```
User types query in Story Memory search box
         │
         ▼
POST /memory/search { query, series_id }
         │
         ├──→ Sub-query 1: Semantic similarity embedding
         │         (text-embedding-3-small → cosine search → pgvector/Databricks)
         │
         ├──→ Sub-query 2: Character-specific search
         │         (extract character names from query → filter by characters_present)
         │
         └──→ Sub-query 3: Location continuity search
                   (extract locations from query → filter by scene_heading)
                              │
                              ▼
                    Deduplicate + rerank by relevance
                              │
                              ▼
                    Return top-5 with: episode_number, scene_heading,
                    quoted_passage, characters_present, relevance_score
                              │
                              ▼
                    Render as Episode Citation Cards in UI
```

### 4B. AI Consistency Check Pipeline

```
User clicks [AI Review] in editor toolbar
         │
         ▼
POST /ai/review { episode_id, scene_text, branch_id }
         │
         ├──→ Extract factual claims from scene_text (GPT-4o-mini)
         │         → list of claims: character states, relationships, facts
         │
         ├──→ RAG retrieval: top-8 scenes most relevant to current scene
         │         (3 parallel sub-queries, same as Story Memory)
         │
         └──→ GPT-4o consistency check
                   SYSTEM: "You are a script continuity editor. Cite exact episode/scene references."
                   USER: current_scene + series_history + character_profiles
                              │
                              ▼
                    Structured JSON output:
                    AIReviewResponse {
                      flags: PlotHoleFlag[],       ← rendered as inline editor annotations
                      character_scores: dict,      ← shown in AI Review Panel header
                      verdict: CLEAN | ISSUES_FOUND
                    }
                              │
                              ▼
                    Each flag rendered as colored badge on editor line
                    Click badge → opens AI Review Panel with full flag detail
```

### 4C. Scene Preview Video Pipeline

```
User clicks [Generate Scene Preview]
         │
         ▼
Step 1: POST /ai/scene-to-video-prompt { scene_text, character_descriptions, series_style }
         → GPT-4o-mini
         → { cinematic_prompt, negative_prompt }
         │
         ▼
Step 2: POST /video/generate { prompt, duration: 6, resolution: "720p" }
         → Sora 2 API (async, returns job_id)
         → fal.ai Kling 3.0 Pro (fallback if Sora insufficient)
         │
         ▼ (parallel with Step 2)
Step 3: POST /audio/preview { dialogue_lines, voice_assignments }
         → OpenAI TTS tts-1 per character line
         → ffmpeg concat → single MP3 audio track
         │
         ▼ (after Steps 2 + 3 both complete)
Step 4: POST /ai/merge-audio-video { video_url, audio_url }
         → ffmpeg subprocess: -c:v copy -c:a aac -shortest
         → final voiced_scene.mp4 stored in Supabase Storage
         │
         ▼
Step 5: Video URL returned to frontend
         → Full-width video player slides up
         → HTML5 <video> autoplay
```

### 4D. Git Versioning (Delta Lake) Data Flow

```
User edits script in Monaco editor
         │ (auto-save every 30s OR manual save via [Commit])
         ▼
POST /episodes/{id}/commits { content, author, message, branch_id }
         │
         ├──→ Supabase: INSERT into commits + script_content tables
         │         (parent_id = current HEAD for this branch)
         │
         └──→ Databricks: spark.createDataFrame([...]).write.format("delta").mode("append")
                   → Delta transaction log records version + timestamp + author + message
                              │
                              ▼
                    DESCRIBE HISTORY scripts_delta
                    → Version | Timestamp | Author | Commit Message
                       (identical to git log — the demo money shot)

User clicks [View Diff] on a past commit:
         │
         ▼
GET /commits/{id}/diff?compare={other_id}
         → Python difflib.unified_diff(content_a, content_b)
         → Rendered in MonacoDiffEditor (split-pane, red/green)

User clicks [Rollback]:
         │
         ▼
POST /commits/{id}/rollback
         → Reads script_content for that commit
         → Creates NEW commit with same content + "Rollback to [original message]"
         → Returns new commit → editor.setValue(content) in frontend
```

---

## 5. COMPONENT INTERACTION MAP

```
App Layout
├── Navbar
│     └── Writer avatar (static, no auth for demo)
│
├── Story Sidebar
│     ├── Navigation links → trigger page navigation
│     └── Branch selector → dispatches to editorStore.setCurrentBranch()
│
├── Script Editor Page
│     ├── ScriptEditor (Monaco)
│     │     ├── editor.onDidChangeModelContent → useScriptAutoSave hook (30s debounce)
│     │     ├── editor.addAction("rewrite-dialogue") → right-click context menu
│     │     │     └── triggers DialogueRewriter panel (local state: isOpen, originalText)
│     │     ├── editor.deltaDecorations → renders inline flag annotations (red/yellow badges)
│     │     └── editor.executeEdits() ← called by DialogueRewriter on Accept
│     │
│     ├── CommitSidebar (conditionally rendered, isOpen state)
│     │     ├── useCommits(episodeId) hook → GET /episodes/{id}/commits
│     │     ├── DiffViewer (MonacoDiffEditor) ← activated by View Diff button
│     │     └── Rollback button → POST /commits/{id}/rollback → editor.setValue()
│     │
│     ├── AIReviewPanel (conditionally rendered, isOpen + flags state)
│     │     ├── triggered by [AI Review] button → POST /ai/review → sets flags state
│     │     ├── FlagCard components (one per PlotHoleFlag)
│     │     └── dismiss → editor.deltaDecorations([]) clears badge
│     │
│     ├── DialogueRewriterPanel (conditionally rendered, bottom slide-up)
│     │     ├── MonacoDiffEditor in diff view (original vs rewrite)
│     │     ├── Accept → editor.executeEdits(), panel closes
│     │     └── Reject → panel closes, no change
│     │
│     └── VideoPlayer (overlay, isVisible state)
│           ├── HTML5 <video> element, autoplay
│           └── triggered by [Generate Scene Preview] → GET cached video URL
│
├── Story Memory Page
│     ├── SearchInput → POST /memory/search on submit → sets results state
│     └── EpisodeCitationCard[] (mapped from results)
│
├── Knowledge Graph Page
│     ├── StoryGraph (Cytoscape.js) → GET /graph/{series_id}
│     │     ├── node click → sets selectedCharacter state
│     │     └── edge hover → tooltip
│     └── CharacterPanel (conditionally rendered, slide-in)
│           ├── character portrait (img from Supabase Storage avatar_url)
│           ├── episode history list
│           ├── relationships list
│           └── [Search all in Memory] → navigates to /story/[id]/memory?q={name}
│
├── Pull Requests Page
│     ├── PullRequestList → GET /branches/{series_id} filtered by open PRs
│     └── PullRequestDetail
│           ├── DiffViewer (left) → GET /commits/{id}/diff
│           ├── AICommentaryPanel (right) → GET/POST /ai/pr-review
│           ├── AIMergeButton → POST /ai/merge → renders MergedView
│           └── VideoPlayer (same component, triggered from here too)
│
└── Multilingual Split Pane (conditional layout in Editor page)
      ├── OriginalPane (Monaco, read-only, Devanagari)
      ├── TranslatedPane (Monaco, read-only, target language script)
      └── AudioPlayerBar
            ├── [▶ Hindi] → plays pre-generated Hindi TTS MP3
            └── [▶ Tamil/TE/BN/MR] → plays pre-generated translated TTS MP3
```

---

## 6. STATE MACHINE — SCRIPT EDITOR

```
States:
  IDLE         → editor loaded, no panels open
  REVIEWING    → AI Review Panel open (triggered by [AI Review] or badge click)
  COMMITTING   → Commit modal open (triggered by [Commit])
  DIFFING      → Commit Sidebar open + DiffViewer active
  REWRITING    → Dialogue Rewriter bottom panel open
  GENERATING   → Video generation progress bar visible (async background)
  PLAYING      → Video player overlay visible
  LOCALIZING   → Multilingual split pane visible

Transitions:
  IDLE → REVIEWING       : click [AI Review] button OR click badge annotation
  REVIEWING → IDLE       : click [✕] on AI Review Panel
  IDLE → COMMITTING      : click [Commit] button
  COMMITTING → IDLE      : confirm commit (success) OR cancel
  IDLE → DIFFING         : click [View Diff] in Commit Sidebar
  DIFFING → IDLE         : close diff viewer
  IDLE → REWRITING       : right-click → "Rewrite with AI"
  REWRITING → IDLE       : click [Accept] OR [Reject]
  IDLE → GENERATING      : click [Generate Scene Preview]
  GENERATING → PLAYING   : video generation complete (or cache hit)
  PLAYING → IDLE         : close video player [✕]
  IDLE → LOCALIZING      : click language button [TA/TE/BN/MR]
  LOCALIZING → IDLE      : click current language to deselect [HI]

Mutual exclusivity rules:
  - REVIEWING and REWRITING cannot be open simultaneously
  - PLAYING closes all other panels (full overlay takes precedence)
  - GENERATING can be background-active during any other state
  - COMMITTING is a modal — blocks editor interaction until dismissed
```

---

## 7. SEQUENCE DIAGRAMS

### 7A. Retcon Detection Flow (Wow Moment 1)

```
User         Frontend          FastAPI          GPT-4o          Databricks
  │                │                │               │               │
  │ click [AI Review]              │               │               │
  │────────────────►│              │               │               │
  │                │ POST /ai/review               │               │
  │                │───────────────►               │               │
  │                │               │ vector search query           │
  │                │               │───────────────────────────────►
  │                │               │               │  top-8 scenes │
  │                │               │◄───────────────────────────────
  │                │               │ GPT-4o prompt │               │
  │                │               │ (scene + history + profiles)  │
  │                │               │───────────────►               │
  │                │               │               │               │
  │                │               │  AIReviewResponse (JSON)      │
  │                │               │◄──────────────│               │
  │                │ flags[] returned              │               │
  │                │◄──────────────│               │               │
  │ badge appears  │               │               │               │
  │◄───────────────│               │               │               │
  │ click badge    │               │               │               │
  │────────────────►               │               │               │
  │ AI Review Panel opens          │               │               │
  │◄───────────────│               │               │               │
```

### 7B. Scene Preview Video Flow (Wow Moment 3)

```
User      Frontend        FastAPI        GPT-4o-mini     Sora 2 API     OpenAI TTS    ffmpeg
  │           │               │               │               │              │           │
  │ click     │               │               │               │              │           │
  │ [Generate]│               │               │               │              │           │
  │───────────►               │               │               │              │           │
  │           │ POST scene-to-video-prompt     │               │              │           │
  │           │───────────────►               │               │              │           │
  │           │               │ { scene_text }│               │              │           │
  │           │               │───────────────►               │              │           │
  │           │               │   cinematic_prompt            │              │           │
  │           │               │◄──────────────│               │              │           │
  │           │               │                POST generate  │              │           │
  │           │               │───────────────────────────────►              │           │
  │           │               │                               │  job_id      │           │
  │           │               │(parallel) POST TTS per line   │              │           │
  │           │               │──────────────────────────────────────────────►           │
  │           │               │                               │              │ audio.mp3  │
  │           │               │◄─────────────────────────────────────────────│           │
  │ progress  │               │                               │  video_url   │           │
  │ bar shown │               │◄──────────────────────────────│              │           │
  │           │               │ ffmpeg merge video + audio    │              │           │
  │           │               │──────────────────────────────────────────────────────────►
  │           │               │               │               │              │ voiced.mp4│
  │           │               │◄──────────────────────────────────────────────────────────
  │           │ video URL returned            │               │              │           │
  │           │◄──────────────│               │               │              │           │
  │ video     │               │               │               │              │           │
  │ plays     │               │               │               │              │           │
  │◄──────────│               │               │               │              │           │
```

---

## 8. NAVIGATION SITEMAP (For Information Architecture Diagram)

```
GitScript AI
│
├── /dashboard
│     Purpose: Series list, entry point
│     Components: StoryCard[], StatsBar
│     Primary action: Click story → /story/[id]
│
├── /story/[id]
│     Purpose: Story overview, branch status, quick stats
│     Shows: Episode count, consistency score, active branches, last commit
│
├── /story/[id]/editor?episode=[n]&branch=[name]
│     Purpose: Core writing surface
│     Panels (conditional): CommitSidebar, AIReviewPanel, DialogueRewriter, VideoPlayer
│     Bottom toggle: Multilingual split pane
│
├── /story/[id]/memory
│     Purpose: Story Memory RAG search
│     Components: SearchInput, EpisodeCitationCard[]
│
├── /story/[id]/graph
│     Purpose: Knowledge graph + character bible
│     Components: StoryGraph (Cytoscape), CharacterPanel (slide-in)
│
└── /story/[id]/pulls
      Purpose: Version conflict resolution, AI merge
      ├── /story/[id]/pulls (list)
      │     Components: PullRequestList
      └── /story/[id]/pulls/[prId] (detail)
            Components: DiffViewer, AICommentaryPanel, AIMergeButton, VideoPlayer
```

---

## 9. LAYOUT GRID SYSTEM (For Wireframe Generation)

```
GLOBAL LAYOUT:
  ┌──────────────────────────────────────────────────────────┐
  │  NAVBAR (height: 56px, full width, position: sticky top) │
  ├──────────┬───────────────────────────────────────────────┤
  │ SIDEBAR  │  MAIN CONTENT AREA                            │
  │ (240px   │  (remaining width)                            │
  │  fixed   │                                               │
  │  left)   │                                               │
  └──────────┴───────────────────────────────────────────────┘

EDITOR LAYOUT — STATE A (default):
  [Sidebar 240px] | [Monaco Editor — flex: 1]

EDITOR LAYOUT — STATE B (Commit Sidebar):
  [Sidebar 240px] | [Monaco Editor — 65%] | [Commit Sidebar — 35%]

EDITOR LAYOUT — STATE C (AI Review Panel):
  [Sidebar 240px] | [Monaco Editor — 55%] | [AI Panel — 45%]

EDITOR LAYOUT — STATE D (Dialogue Rewriter):
  [Sidebar 240px] | [Monaco Editor — top 55%]
                    [Diff Panel — bottom 45%, slides up]

EDITOR LAYOUT — STATE E (Video Player):
  [Full screen overlay, z-index: 999]
  [Dimmed backdrop — all content]
  [Video Player — centered, 90vw max-width]

EDITOR LAYOUT — STATE F (Multilingual):
  [Sidebar 240px] | [Original Script — 50%] | [Translated Script — 50%]
                    [Audio Player Bar — bottom 48px]

PR DETAIL LAYOUT:
  [Sidebar 240px] | [Diff Viewer — 55%] | [AI Commentary — 45%]

KNOWLEDGE GRAPH LAYOUT:
  [Sidebar 240px] | [Graph Canvas — flex:1]
  ON NODE CLICK → [Graph Canvas — 60%] | [Character Panel — 40%, slide-in]

PRODUCTION AGENT LAYOUT:
  [Full-width overlay, z-index: 998]
  [Agent Tasks — 20%] | [Agent Stream — 50%] | [Artifacts — 30%]
```

---

## 10. KEY UX PRINCIPLES (For Diagram Annotation)

```
1. PROGRESSIVE DISCLOSURE
   Everything starts collapsed. Panels slide in on demand.
   No modals except Commit (which requires explicit action).

2. NON-DESTRUCTIVE ACTIONS
   All saves create new commits — nothing is ever overwritten.
   Rollback creates a new commit, never deletes history.
   Dialogue Rewriter requires explicit [Accept] — never auto-applies.

3. AI IN THE LOOP, NOT IN CONTROL
   AI surfaces flags → human decides.
   AI rewrites dialogue → human accepts or rejects.
   AI merges branches → human reviews the synthesis.

4. DEMO-FIRST STATES
   Pre-cached results load in under 200ms.
   All "generating..." states are animated loading bars over cached responses.
   Video always plays within 1 second — no live Sora call during demo.

5. VISUAL HIERARCHY CUES
   RED badge = CRITICAL continuity error (retcon)
   YELLOW badge = MAJOR issue (character inconsistency)
   BLUE badge = MINOR suggestion
   TEAL = primary action (Accept, Commit, Generate)
   GOLD = secondary / data (stats, citations, scores)
   CRIMSON = danger / contradiction
```
