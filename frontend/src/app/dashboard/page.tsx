'use client'

import { useState, useCallback, useEffect } from 'react'
import { RotateCcw, X, CheckCircle } from 'lucide-react'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type BranchName = 'main' | 'scene-47-rewrite' | 'scene-58-tallinn'

interface Commit {
  hash: string
  shortHash: string
  branch: BranchName
  author: string
  message: string
  relativeTime: string
  isHead: boolean
  diff: DiffLine[]
}

interface DiffLine {
  type: 'context' | 'add' | 'remove' | 'hunk'
  content: string
}

// ---------------------------------------------------------------------------
// Backend API types (what /api/git/stories/tenet/branches/:branch/commits returns)
// ---------------------------------------------------------------------------

interface ApiCommit {
  id: string
  story_id: string
  branch_id: string
  short_hash: string
  message: string
  author: string
  parent_commit_id: string | null
  diff_content: string
  created_at: string
}

// ---------------------------------------------------------------------------
// Env-aware config
// ---------------------------------------------------------------------------

const DEMO_MODE =
  typeof process !== 'undefined'
    ? process.env.NEXT_PUBLIC_DEMO_MODE === 'true'
    : true

const API_BASE =
  (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_API_URL) ||
  'http://localhost:8000'

// ---------------------------------------------------------------------------
// Helpers — parse raw diff_content string → DiffLine[]
// ---------------------------------------------------------------------------

function parseDiffContent(raw: string): DiffLine[] {
  if (!raw) return []
  return raw.split('\n').filter(l => l !== undefined).map(line => {
    if (line.startsWith('@@')) return { type: 'hunk'    as const, content: line }
    if (line.startsWith('+'))  return { type: 'add'     as const, content: line }
    if (line.startsWith('-'))  return { type: 'remove'  as const, content: line }
    return                            { type: 'context' as const, content: line }
  })
}

function apiCommitToCommit(c: ApiCommit, branchName: BranchName, headId: string): Commit {
  const isHead    = c.short_hash === headId || c.id === headId
  const created   = new Date(c.created_at)
  const now       = new Date()
  const diffMs    = now.getTime() - created.getTime()
  const diffDays  = Math.floor(diffMs / 86400000)
  const relativeTime =
    diffDays === 0  ? 'today' :
    diffDays === 1  ? '1 day ago' :
    diffDays < 30   ? `${diffDays} days ago` :
    diffDays < 365  ? `${Math.floor(diffDays / 30)} months ago` :
                      `${Math.floor(diffDays / 365)} years ago`

  return {
    hash:         c.id,
    shortHash:    c.short_hash,
    branch:       branchName,
    author:       c.author,
    message:      c.message,
    relativeTime,
    isHead,
    diff:         parseDiffContent(c.diff_content),
  }
}

const BRANCH_HEAD_MAP: Record<string, string> = {
  main:               'b8f6d90',
  'scene-47-rewrite': 'f4a0d67',
  'scene-58-tallinn': 'c7d3a90',
}

// ---------------------------------------------------------------------------
// Design tokens — Red & White Minimalist
// ---------------------------------------------------------------------------

const C = {
  bg:            '#FFFFFF',
  bgSecondary:   '#F8F8F8',
  bgTertiary:    '#F2F2F2',
  border:        '#E8E8E8',
  borderStrong:  '#D0D0D0',
  accent:        '#C41230',
  accentLight:   '#FDEAEC',
  textPrimary:   '#0A0A0A',
  textSecondary: '#555555',
  textMuted:     '#999999',
  success:       '#1A5C38',
} as const

// ---------------------------------------------------------------------------
// Branch data
// ---------------------------------------------------------------------------

const BRANCHES: BranchName[] = ['main', 'scene-47-rewrite', 'scene-58-tallinn']

// ---------------------------------------------------------------------------
// Commit data — all 15 TENET commits
// ---------------------------------------------------------------------------

const COMMITS: Commit[] = [
  {
    hash: 'a3f8c1d2e4b56789',
    shortHash: 'a3f8c1d',
    branch: 'main',
    author: 'Christopher Nolan',
    message: 'feat: scene 89 finalised — Neil walks through gate into the past',
    relativeTime: '2 days ago',
    isHead: true,
    diff: [
      { type: 'hunk',    content: '@@ -180,6 +180,14 @@ EXT. STALSK-12 — DAY' },
      { type: 'context', content: '  The battle is over. Dust settles over the ruined complex.' },
      { type: 'context', content: '' },
      { type: 'remove',  content: '-  Neil nods and turns toward the gate.' },
      { type: 'add',     content: '+  Neil smiles. Turns toward the gate — into the past.' },
      { type: 'add',     content: '+  The talisman catches the light: orange and yellow thread.' },
      { type: 'add',     content: '' },
      { type: 'add',     content: "+  NEIL (CONT'D)" },
      { type: 'add',     content: "+  We're the good guys. Aren't we?" },
      { type: 'add',     content: '' },
      { type: 'add',     content: '+                                    FADE TO BLACK.' },
      { type: 'context', content: '' },
      { type: 'context', content: '  The Protagonist watches him go.' },
    ],
  },
  {
    hash: 'b9e2a5f3c7d01234',
    shortHash: 'b9e2a5f',
    branch: 'main',
    author: 'Emma Thomas',
    message: "fix: timeline — Sator's death must precede Algorithm retrieval",
    relativeTime: '2 days ago',
    isHead: false,
    diff: [
      { type: 'hunk',    content: '@@ -88,4 +88,4 @@ ACT THREE' },
      { type: 'context', content: '  // Scene ordering — Stalsk-12 sequence' },
      { type: 'remove',  content: '-  Scene 85 – Algorithm retrieved' },
      { type: 'remove',  content: '-  Scene 86 – Sator dies on yacht' },
      { type: 'add',     content: '+  Scene 85 – Sator dies on yacht (Kat fires)' },
      { type: 'add',     content: '+  Scene 86 – Algorithm retrieved (consequence)' },
    ],
  },
  {
    hash: 'c1d4e7f0a2b34567',
    shortHash: 'c1d4e7f',
    branch: 'main',
    author: 'Christopher Nolan',
    message: "chore: update character sheet — Neil's backstory and talisman origin",
    relativeTime: '3 days ago',
    isHead: false,
    diff: [
      { type: 'hunk',    content: '@@ -5,6 +5,10 @@ # CHARACTER: NEIL' },
      { type: 'context', content: '  Real name: Unknown' },
      { type: 'context', content: '  Recruited by: The Protagonist (future)' },
      { type: 'add',     content: '+  Talisman: orange-yellow thread coin — present at Kiev (Scene 3)' },
      { type: 'add',     content: '+  Confirmed at: Stalsk-12 (Scene 89)' },
      { type: 'add',     content: '+  Timeline: inverted — enters story from the end' },
      { type: 'add',     content: '+  Paradox: Scene 47 denial is deliberate misdirection' },
    ],
  },
  {
    hash: 'd2e5f8a1b3c45678',
    shortHash: 'd2e5f8a',
    branch: 'main',
    author: 'Hoyte van Hoytema',
    message: 'docs: cinematography notes — inverted sequences require mirrored staging',
    relativeTime: '4 days ago',
    isHead: false,
    diff: [
      { type: 'hunk', content: '@@ -0,0 +1,8 @@' },
      { type: 'add',  content: '+  # Cinematography Notes — Inverted Scenes' },
      { type: 'add',  content: '+  Date: 2026-07-18' },
      { type: 'add',  content: '+  DOP: Hoyte van Hoytema' },
      { type: 'add',  content: '+' },
      { type: 'add',  content: '+  - All inverted actors trained in reverse movement 3 months' },
      { type: 'add',  content: '+  - Scene 19: gun magnetism achieved practically' },
      { type: 'add',  content: '+  - Oslo Freeport: double crew — forward and inverted units' },
    ],
  },
  {
    hash: 'e3f6a9b2c4d56789',
    shortHash: 'e3f6a9b',
    branch: 'main',
    author: 'Jennifer Lame',
    message: 'feat: scene 47 — boat dialogue, temporal paradox flagged',
    relativeTime: '5 days ago',
    isHead: false,
    diff: [
      { type: 'hunk', content: '@@ -0,0 +1,6 @@ INT. BOAT AT SEA — DAY' },
      { type: 'add',  content: '+  THE PROTAGONIST: Kiev.' },
      { type: 'add',  content: '+  NEIL: Cold this time of year. Not an answer.' },
      { type: 'add',  content: '+' },
      { type: 'add',  content: '+  [⚠ TEMPORAL PARADOX — Neil denies Kiev here' },
      { type: 'add',  content: '+   but talisman confirms presence in Scene 3 and Scene 89]' },
    ],
  },
  {
    hash: 'f4a7b0c3d5e67890',
    shortHash: 'f4a7b0c',
    branch: 'main',
    author: 'Emma Thomas',
    message: 'refactor: split Tallinn chase into two scenes for pacing',
    relativeTime: '6 days ago',
    isHead: false,
    diff: [
      { type: 'hunk',    content: '@@ -200,3 +200,3 @@ // Scene structure' },
      { type: 'remove',  content: '-  scene_31.txt  // 6800 words — too long' },
      { type: 'add',     content: '+  scene_31a.txt  // 3400 words — Pursuit begins' },
      { type: 'add',     content: '+  scene_31b.txt  // 3350 words — The escape through time' },
    ],
  },
  {
    hash: 'a1b2c3d4e5f67891',
    shortHash: 'a1b2c3d',
    branch: 'scene-47-rewrite',
    author: 'Christopher Nolan',
    message: 'wip: scene 47 alternate — Neil admits Kiev, earlier reveal',
    relativeTime: '1 day ago',
    isHead: false,
    diff: [
      { type: 'hunk', content: '@@ -0,0 +1,10 @@ INT. BOAT AT SEA — DAY (ALTERNATE)' },
      { type: 'add',  content: '+  THE PROTAGONIST: Kiev.' },
      { type: 'add',  content: '+  A long silence.' },
      { type: 'add',  content: '+' },
      { type: 'add',  content: '+  NEIL' },
      { type: 'add',  content: "+  Yes. I was there. I'll always have been there." },
      { type: 'add',  content: '+' },
      { type: 'add',  content: '+  THE PROTAGONIST stares at the talisman.' },
      { type: 'add',  content: '+  Orange and yellow thread.' },
      { type: 'add',  content: '+' },
      { type: 'add',  content: '+  PROTAGONIST: How long have you known me?' },
    ],
  },
  {
    hash: 'b2c3d4e5f6a78902',
    shortHash: 'b2c3d4e',
    branch: 'scene-47-rewrite',
    author: 'Christopher Nolan',
    message: 'wip: if Neil reveals Kiev early — restructure Act 2 tension',
    relativeTime: '1 day ago',
    isHead: false,
    diff: [
      { type: 'hunk', content: '@@ -12,0 +12,5 @@ # STRUCTURE NOTE' },
      { type: 'add',  content: '+  Early reveal removes dramatic irony of Scene 89' },
      { type: 'add',  content: '+  Recommend: keep denial in Scene 47 — preserve the gut-punch' },
      { type: 'add',  content: '+  Alternate kept here for director review only' },
      { type: 'add',  content: '+  Decision needed before Amalfi shoot week 4' },
    ],
  },
  {
    hash: 'c3d4e5f6a7b89013',
    shortHash: 'c3d4e5f',
    branch: 'scene-47-rewrite',
    author: 'Jennifer Lame',
    message: 'wip: edit test — early reveal version feels less earned in cut',
    relativeTime: '12 hours ago',
    isHead: false,
    diff: [
      { type: 'hunk', content: '@@ -45,0 +45,4 @@ // Editorial note' },
      { type: 'add',  content: '+  // Watched both cuts back to back' },
      { type: 'add',  content: '+  // Denial version (main): Scene 89 lands much harder' },
      { type: 'add',  content: '+  // Early reveal: reduces final act to logistics, not emotion' },
    ],
  },
  {
    hash: 'd4e5f6a7b8c90124',
    shortHash: 'd4e5f6a',
    branch: 'scene-58-tallinn',
    author: 'Emma Thomas',
    message: 'feat(alt): scene 58 Tallinn — extended Kat confrontation with Sator',
    relativeTime: '3 days ago',
    isHead: false,
    diff: [
      { type: 'hunk', content: '@@ -0,0 +1,8 @@ EXT. TALLINN STREET — NIGHT' },
      { type: 'add',  content: '+  KAT corners SATOR against the car.' },
      { type: 'add',  content: '+  Rain. Neon reflected on wet cobblestones.' },
      { type: 'add',  content: '+' },
      { type: 'add',  content: '+  KAT' },
      { type: 'add',  content: '+  You were never going to let us go.' },
      { type: 'add',  content: '+' },
      { type: 'add',  content: '+  SATOR smiles. Checks his watch.' },
      { type: 'add',  content: '+  Three minutes to inversion window.' },
    ],
  },
  {
    hash: 'e5f6a7b8c9d01235',
    shortHash: 'e5f6a7b',
    branch: 'scene-58-tallinn',
    author: 'Hoyte van Hoytema',
    message: 'feat(alt): visual note — Tallinn night ext requires practical rain rig',
    relativeTime: '3 days ago',
    isHead: false,
    diff: [
      { type: 'hunk', content: '@@ -0,0 +1,5 @@ // Location visual notes' },
      { type: 'add',  content: '+  Tallinn night shoot: medieval quarter, permits confirmed' },
      { type: 'add',  content: '+  Practical rain rig: 40m radius, 3 pumps' },
      { type: 'add',  content: '+' },
      { type: 'add',  content: '+  NOTE: Inverted car sequence needs mirrored road markings.' },
    ],
  },
  {
    hash: 'f6a7b8c9d0e12346',
    shortHash: 'f6a7b8c',
    branch: 'main',
    author: 'Christopher Nolan',
    message: 'feat: scene 19 — inverted entropy demonstration, Barbara explains',
    relativeTime: '7 days ago',
    isHead: false,
    diff: [
      { type: 'hunk', content: '@@ -0,0 +1,5 @@ INT. PHYSICS LAB — DAY' },
      { type: 'add',  content: "+  It didn't load the gun — it un-fired it." },
      { type: 'add',  content: '+  The bullet came out of the wall and into the gun.' },
      { type: 'add',  content: '+' },
      { type: 'add',  content: '+  BARBARA: Inverted entropy.' },
    ],
  },
  {
    hash: 'a7b8c9d0e1f23457',
    shortHash: 'a7b8c9d',
    branch: 'main',
    author: 'Hoyte van Hoytema',
    message: 'chore: Oslo Freeport and Amalfi shoot — director notes added',
    relativeTime: '8 days ago',
    isHead: false,
    diff: [
      { type: 'hunk', content: '@@ -1,0 +1,4 @@ # Location Notes' },
      { type: 'add',  content: '+  Oslo Freeport: two simultaneous units required (fwd + inverted)' },
      { type: 'add',  content: '+  Tallinn: night shoot, medieval quarter — permits confirmed' },
      { type: 'add',  content: '+  Amalfi: car chase sequence, road closures week 4' },
    ],
  },
  {
    hash: 'b8c9d0e1f2a34568',
    shortHash: 'b8c9d0e',
    branch: 'main',
    author: 'Emma Thomas',
    message: 'init: project scaffold — series bible and scene 1',
    relativeTime: '14 days ago',
    isHead: false,
    diff: [
      { type: 'hunk', content: '@@ -0,0 +1,6 @@ # TENET — Series Bible' },
      { type: 'add',  content: '+  Genre: Espionage / Temporal Action' },
      { type: 'add',  content: '+  Scenes: 89 total' },
      { type: 'add',  content: '+  Language: English (5-language localization)' },
      { type: 'add',  content: '+  Tone: Propulsive, cerebral, emotionally restrained' },
      { type: 'add',  content: '+  Core theme: Can the future fight the past to save itself?' },
    ],
  },
  {
    hash: 'c9d0e1f2a3b45679',
    shortHash: 'c9d0e1f',
    branch: 'main',
    author: 'Christopher Nolan',
    message: 'init: repository created',
    relativeTime: '14 days ago',
    isHead: false,
    diff: [
      { type: 'hunk', content: '@@ -0,0 +1,1 @@' },
      { type: 'add',  content: '+  # TENET' },
    ],
  },
]

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function typeLabel(message: string): string {
  if (message.startsWith('feat'))     return 'feat'
  if (message.startsWith('fix'))      return 'fix'
  if (message.startsWith('chore'))    return 'chore'
  if (message.startsWith('docs'))     return 'docs'
  if (message.startsWith('refactor')) return 'refactor'
  if (message.startsWith('wip'))      return 'wip'
  if (message.startsWith('init'))     return 'init'
  return 'other'
}

// ---------------------------------------------------------------------------
// Diff Viewer
// ---------------------------------------------------------------------------

function DiffViewer({ commit }: { commit: Commit | null }) {
  if (!commit) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
        <p style={{
          fontFamily:    '"Courier Prime", "Courier New", monospace',
          fontSize:      13,
          color:         C.textMuted,
          letterSpacing: '0.02em',
        }}>
          Select a commit to view changes
        </p>
      </div>
    )
  }

  if (commit.diff.length === 0) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
        <p style={{
          fontFamily: '"Courier Prime", "Courier New", monospace',
          fontSize:   13,
          color:      C.textMuted,
        }}>
          Loading diff...
        </p>
      </div>
    )
  }

  const addCount    = commit.diff.filter(l => l.type === 'add').length
  const removeCount = commit.diff.filter(l => l.type === 'remove').length
  let lineNumber    = 0

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>

      {/* Diff header */}
      <div style={{
        padding:      '14px 18px 12px',
        borderBottom: `1px solid ${C.border}`,
        background:   C.bg,
        flexShrink:   0,
      }}>
        {/* Hash row: hash + HEAD badge + +/- counts */}
        <div style={{
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'space-between',
          marginBottom:   10,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <code style={{
              fontFamily:    '"JetBrains Mono", monospace',
              fontSize:      11,
              color:         C.accent,
              letterSpacing: '0.08em',
            }}>
              {commit.shortHash}
            </code>
            {commit.isHead && (
              <span style={{
                fontFamily:    'Inter, sans-serif',
                fontSize:      9,
                fontWeight:    700,
                letterSpacing: '0.16em',
                textTransform: 'uppercase' as const,
                color:         C.accent,
                border:        `1px solid ${C.accent}`,
                padding:       '1px 5px',
                lineHeight:    1.6,
              }}>
                HEAD
              </span>
            )}
          </div>

          <div style={{ display: 'flex', gap: 5, flexShrink: 0 }}>
            <span style={{
              fontFamily: '"JetBrains Mono", monospace',
              fontSize:   10,
              color:      C.success,
              background: '#ECFDF5',
              padding:    '2px 7px',
            }}>
              +{addCount}
            </span>
            <span style={{
              fontFamily: '"JetBrains Mono", monospace',
              fontSize:   10,
              color:      C.accent,
              background: C.accentLight,
              padding:    '2px 7px',
            }}>
              -{removeCount}
            </span>
          </div>
        </div>

        {/* Commit message — Playfair 15px */}
        <p style={{
          fontFamily:  '"Playfair Display", Georgia, serif',
          fontSize:    15,
          fontWeight:  600,
          color:       C.textPrimary,
          lineHeight:  1.4,
          margin:      0,
        }}>
          {commit.message}
        </p>

        {/* Author · time */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 6 }}>
          <span style={{
            fontFamily: 'Inter, sans-serif',
            fontSize:   11,
            color:      C.textSecondary,
          }}>
            {commit.author}
          </span>
          <span style={{ color: C.borderStrong, fontSize: 10, userSelect: 'none' }}>·</span>
          <span style={{
            fontFamily: 'Inter, sans-serif',
            fontSize:   11,
            color:      C.textMuted,
          }}>
            {commit.relativeTime}
          </span>
        </div>
      </div>

      {/* Diff body */}
      <div style={{
        flex:       1,
        overflowY:  'auto',
        background: C.bg,
        fontFamily: '"Courier Prime", "Courier New", monospace',
        fontSize:   12,
        lineHeight: 1.9,
      }}>
        {commit.diff.map((line, i) => {
          if (line.type !== 'hunk') lineNumber++
          const ln = line.type !== 'hunk' ? String(lineNumber).padStart(3, ' ') : '   '

          if (line.type === 'hunk') {
            return (
              <div key={i} style={{
                display:      'flex',
                alignItems:   'center',
                background:   C.bgSecondary,
                borderTop:    `1px solid ${C.border}`,
                borderBottom: `1px solid ${C.border}`,
              }}>
                <span style={{
                  width:       40,
                  textAlign:   'right',
                  padding:     '2px 8px 2px 0',
                  color:       C.textMuted,
                  fontSize:    10,
                  fontFamily:  '"JetBrains Mono", monospace',
                  borderRight: `1px solid ${C.border}`,
                  flexShrink:  0,
                  userSelect:  'none',
                }}>
                  ···
                </span>
                <span style={{
                  padding:    '2px 14px',
                  color:      C.textMuted,
                  fontSize:   10,
                  fontFamily: '"JetBrains Mono", monospace',
                  fontStyle:  'italic',
                }}>
                  {line.content}
                </span>
              </div>
            )
          }

          if (line.type === 'add') {
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'stretch', background: '#ECFDF5' }}>
                <div style={{ width: 3, background: C.success, flexShrink: 0 }} />
                <span style={{
                  width:       36,
                  textAlign:   'right',
                  padding:     '0 6px 0 0',
                  color:       'rgba(26,92,56,0.4)',
                  fontSize:    10,
                  fontFamily:  '"JetBrains Mono", monospace',
                  borderRight: '1px solid rgba(26,92,56,0.15)',
                  flexShrink:  0,
                  userSelect:  'none',
                }}>
                  {ln}
                </span>
                <span style={{
                  width:      18,
                  textAlign:  'center',
                  color:      C.success,
                  fontWeight: 'bold',
                  flexShrink: 0,
                  userSelect: 'none',
                }}>
                  +
                </span>
                <span style={{
                  flex:       1,
                  padding:    '0 14px 0 0',
                  color:      C.success,
                  whiteSpace: 'pre',
                }}>
                  {line.content.replace(/^\+\s*/, '')}
                </span>
              </div>
            )
          }

          if (line.type === 'remove') {
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'stretch', background: C.accentLight }}>
                <div style={{ width: 3, background: C.accent, flexShrink: 0 }} />
                <span style={{
                  width:       36,
                  textAlign:   'right',
                  padding:     '0 6px 0 0',
                  color:       'rgba(196,18,48,0.4)',
                  fontSize:    10,
                  fontFamily:  '"JetBrains Mono", monospace',
                  borderRight: '1px solid rgba(196,18,48,0.15)',
                  flexShrink:  0,
                  userSelect:  'none',
                }}>
                  {ln}
                </span>
                <span style={{
                  width:      18,
                  textAlign:  'center',
                  color:      C.accent,
                  fontWeight: 'bold',
                  flexShrink: 0,
                  userSelect: 'none',
                }}>
                  -
                </span>
                <span style={{
                  flex:       1,
                  padding:    '0 14px 0 0',
                  color:      C.accent,
                  whiteSpace: 'pre',
                }}>
                  {line.content.replace(/^-\s*/, '')}
                </span>
              </div>
            )
          }

          // context line
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'stretch' }}>
              <div style={{ width: 3, flexShrink: 0 }} />
              <span style={{
                width:       36,
                textAlign:   'right',
                padding:     '0 6px 0 0',
                color:       C.textMuted,
                fontSize:    10,
                fontFamily:  '"JetBrains Mono", monospace',
                borderRight: `1px solid ${C.border}`,
                flexShrink:  0,
                userSelect:  'none',
              }}>
                {ln}
              </span>
              <span style={{ width: 18, flexShrink: 0 }} />
              <span style={{
                flex:       1,
                padding:    '0 14px 0 0',
                color:      C.textSecondary,
                whiteSpace: 'pre',
              }}>
                {line.content}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Dashboard page
// ---------------------------------------------------------------------------

export default function DashboardPage() {
  const [activeBranch, setActiveBranch]     = useState<BranchName | 'all'>('all')
  const [selectedCommit, setSelectedCommit] = useState<Commit | null>(null)
  const [rollbackTarget, setRollbackTarget] = useState<Commit | null>(null)
  const [hoveredCommit, setHoveredCommit]   = useState<string | null>(null)
  const [toast, setToast]                   = useState<{ message: string; visible: boolean }>({
    message: '',
    visible: false,
  })

  // Live-data state — used when DEMO_MODE is false
  const [liveCommits, setLiveCommits]   = useState<Commit[]>([])
  const [loadingBranch, setLoadingBranch] = useState(false)

  const allCommits: Commit[] = DEMO_MODE ? COMMITS : liveCommits

  // ---------------------------------------------------------------------------
  // Fetch commits from backend for the active branch (or all branches)
  // ---------------------------------------------------------------------------

  useEffect(() => {
    if (DEMO_MODE) {
      if (!selectedCommit) setSelectedCommit(COMMITS[0])
      return
    }

    setLoadingBranch(true)

    const branchesToFetch: BranchName[] =
      activeBranch === 'all'
        ? ['main', 'scene-47-rewrite', 'scene-58-tallinn']
        : [activeBranch]

    Promise.all(
      branchesToFetch.map(async branch => {
        const res = await fetch(
          `${API_BASE}/api/git/stories/tenet/branches/${encodeURIComponent(branch)}/commits`
        )
        if (!res.ok) return [] as Commit[]
        const data: ApiCommit[] = await res.json()
        const headId = BRANCH_HEAD_MAP[branch] ?? ''
        return data.map(c => apiCommitToCommit(c, branch, headId))
      })
    )
      .then(results => {
        const flat = results.flat()
        flat.sort((a, b) => {
          if (a.isHead && a.branch === 'main') return -1
          if (b.isHead && b.branch === 'main') return  1
          return 0
        })
        setLiveCommits(flat)
        const head = flat.find(c => c.isHead && c.branch === 'main') ?? flat[0] ?? null
        setSelectedCommit(head)
      })
      .catch(() => {/* silently fall through — demo data stays */})
      .finally(() => setLoadingBranch(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeBranch])

  // ---------------------------------------------------------------------------
  // Fetch individual commit diff when empty (live mode only)
  // ---------------------------------------------------------------------------

  useEffect(() => {
    if (DEMO_MODE) return
    if (!selectedCommit) return
    if (selectedCommit.diff.length > 0) return

    fetch(`${API_BASE}/api/git/commits/${selectedCommit.shortHash}/diff`)
      .then(r => r.ok ? r.json() : null)
      .then((data: ApiCommit | null) => {
        if (!data) return
        const hydrated: Commit = {
          ...selectedCommit,
          diff: parseDiffContent(data.diff_content),
        }
        setSelectedCommit(hydrated)
        setLiveCommits(prev => prev.map(c => c.hash === hydrated.hash ? hydrated : c))
      })
      .catch(() => {/* no-op */})
  }, [selectedCommit])

  const showToast = useCallback((msg: string) => {
    setToast({ message: msg, visible: true })
    setTimeout(() => setToast(t => ({ ...t, visible: false })), 3500)
  }, [])

  const filteredCommits =
    activeBranch === 'all'
      ? allCommits
      : allCommits.filter(c => c.branch === activeBranch)

  const handleRollback = () => {
    if (!rollbackTarget) return

    if (!DEMO_MODE) {
      fetch(`${API_BASE}/api/git/commits/${rollbackTarget.shortHash}/rollback`, {
        method: 'POST',
      }).catch(() => {/* no-op */})
    }

    showToast(
      `Rolled back to ${rollbackTarget.shortHash} — ${rollbackTarget.message.slice(0, 52)}…`
    )
    setRollbackTarget(null)
  }

  const STATS = [
    { value: '89',                     label: 'Scenes'   },
    { value: '340K',                   label: 'Words'    },
    { value: String(allCommits.length), label: 'Commits' },
    { value: String(BRANCHES.length),  label: 'Branches' },
  ]

  return (
    <div style={{
      height:        'calc(100vh - 80px)',
      display:       'flex',
      flexDirection: 'column',
      overflow:      'hidden',
      background:    C.bg,
      color:         C.textPrimary,
      userSelect:    'none',
    }}>

      {/* ================================================================ */}
      {/* HEADER                                                            */}
      {/* ================================================================ */}
      <header style={{ flexShrink: 0 }}>

        {/* Title block */}
        <div style={{ padding: '32px 32px 24px' }}>
          <h1 style={{
            fontFamily:    '"Playfair Display", Georgia, serif',
            fontSize:      38,
            fontWeight:    700,
            color:         C.textPrimary,
            letterSpacing: '-0.01em',
            lineHeight:    1,
            margin:        0,
          }}>
            TENET
          </h1>

          <p style={{
            fontFamily:    'Inter, sans-serif',
            fontSize:      12,
            fontWeight:    600,
            fontVariant:   'small-caps',
            letterSpacing: '0.2em',
            textTransform: 'uppercase' as const,
            color:         C.textMuted,
            margin:        '6px 0 0',
          }}>
            Script Repository
          </p>

          {/* Red underline accent — 2px, 40px wide */}
          <div style={{
            width:      40,
            height:     2,
            background: C.accent,
            marginTop:  10,
          }} />
        </div>

        {/* Stats row — border-top/bottom, py 16px */}
        <div style={{
          display:       'flex',
          borderTop:     `1px solid ${C.border}`,
          borderBottom:  `1px solid ${C.border}`,
        }}>
          {STATS.map((stat, i) => (
            <div
              key={stat.label}
              style={{
                flex:          1,
                display:       'flex',
                flexDirection: 'column',
                alignItems:    'center',
                padding:       '16px 20px',
                borderRight:   i < STATS.length - 1 ? `1px solid ${C.border}` : 'none',
              }}
            >
              <span style={{
                fontFamily:    '"JetBrains Mono", monospace',
                fontSize:      28,
                fontWeight:    400,
                color:         C.textPrimary,
                lineHeight:    1,
                letterSpacing: '-0.02em',
              }}>
                {stat.value}
              </span>
              <span style={{
                fontFamily:    'Inter, sans-serif',
                fontSize:      10,
                fontWeight:    600,
                fontVariant:   'small-caps',
                letterSpacing: '0.18em',
                textTransform: 'uppercase' as const,
                color:         C.textMuted,
                marginTop:     5,
              }}>
                {stat.label}
              </span>
            </div>
          ))}
        </div>

        {/* Branch tabs — underline active style */}
        <div style={{
          display:      'flex',
          alignItems:   'flex-end',
          padding:      '0 32px',
          borderBottom: `1px solid ${C.border}`,
          background:   C.bg,
          gap:          0,
        }}>
          {(['all', ...BRANCHES] as const).map(branch => {
            const isActive = activeBranch === branch
            const label    = branch === 'all' ? 'all branches' : branch
            return (
              <button
                key={branch}
                onClick={() => setActiveBranch(branch)}
                style={{
                  fontFamily:    'Inter, sans-serif',
                  fontSize:      13,
                  fontWeight:    isActive ? 600 : 400,
                  color:         isActive ? C.accent : C.textSecondary,
                  background:    'transparent',
                  border:        'none',
                  borderBottom:  isActive ? `2px solid ${C.accent}` : '2px solid transparent',
                  padding:       '11px 16px 10px',
                  cursor:        'pointer',
                  letterSpacing: '0.01em',
                  whiteSpace:    'nowrap',
                  transition:    'color 120ms, border-color 120ms',
                  marginRight:   2,
                }}
                onMouseEnter={e => {
                  if (!isActive)
                    (e.currentTarget as HTMLButtonElement).style.color = C.textPrimary
                }}
                onMouseLeave={e => {
                  if (!isActive)
                    (e.currentTarget as HTMLButtonElement).style.color = C.textSecondary
                }}
              >
                {label}
              </button>
            )
          })}

          <span style={{
            marginLeft:    'auto',
            fontFamily:    '"JetBrains Mono", monospace',
            fontSize:      10,
            color:         C.textMuted,
            paddingBottom: 11,
            letterSpacing: '0.04em',
          }}>
            {filteredCommits.length} commits
          </span>
        </div>
      </header>

      {/* ================================================================ */}
      {/* MAIN BODY — 55 / 45 split                                        */}
      {/* ================================================================ */}
      <main style={{
        flex:      1,
        display:   'flex',
        overflow:  'hidden',
        minHeight: 0,
        padding:   '24px 32px 32px',
        gap:       32,
      }}>

        {/* ============================================================ */}
        {/* LEFT 55% — Commit timeline                                    */}
        {/* ============================================================ */}
        <section style={{
          width:         '55%',
          display:       'flex',
          flexDirection: 'column',
          overflow:      'hidden',
          border:        `1px solid ${C.border}`,
          boxShadow:     '0 2px 0 rgba(0,0,0,0.04)',
          background:    C.bg,
        }}>

          {/* Commit list */}
          <div style={{ flex: 1, overflowY: 'auto', background: C.bg }}>
            {loadingBranch ? (
              <div style={{
                display:        'flex',
                alignItems:     'center',
                justifyContent: 'center',
                height:         160,
              }}>
                <p style={{
                  fontFamily:    '"Courier Prime", "Courier New", monospace',
                  fontSize:      12,
                  color:         C.textMuted,
                  letterSpacing: '0.04em',
                }}>
                  Loading commits...
                </p>
              </div>
            ) : filteredCommits.length === 0 ? (
              <div style={{
                display:        'flex',
                alignItems:     'center',
                justifyContent: 'center',
                height:         160,
              }}>
                <p style={{
                  fontFamily: '"Courier Prime", "Courier New", monospace',
                  fontSize:   12,
                  color:      C.textMuted,
                }}>
                  No commits on this branch.
                </p>
              </div>
            ) : (
              filteredCommits.map((commit, idx) => {
                const isSelected = selectedCommit?.hash === commit.hash
                const isHovered  = hoveredCommit === commit.hash
                const isLast     = idx === filteredCommits.length - 1
                const isActive   = isSelected || isHovered

                return (
                  <div
                    key={commit.hash}
                    style={{
                      display:      'flex',
                      alignItems:   'stretch',
                      borderBottom: isLast ? 'none' : `1px solid ${C.border}`,
                      background:   isActive ? C.bgSecondary : C.bg,
                      cursor:       'pointer',
                      transition:   'background 100ms',
                    }}
                    onClick={() => setSelectedCommit(commit)}
                    onMouseEnter={() => setHoveredCommit(commit.hash)}
                    onMouseLeave={() => setHoveredCommit(null)}
                  >
                    {/* Red left accent — active state */}
                    <div style={{
                      width:      2,
                      flexShrink: 0,
                      background: isActive ? C.accent : 'transparent',
                      transition: 'background 100ms',
                    }} />

                    {/* Row content */}
                    <div style={{ flex: 1, padding: '13px 18px', minWidth: 0 }}>

                      {/* Top: hash + type badge + HEAD badge + rollback */}
                      <div style={{
                        display:      'flex',
                        alignItems:   'center',
                        gap:          8,
                        marginBottom: 5,
                      }}>

                        {/* Hash — JetBrains Mono 12px red */}
                        <code style={{
                          fontFamily:    '"JetBrains Mono", monospace',
                          fontSize:      12,
                          fontWeight:    500,
                          color:         C.accent,
                          letterSpacing: '0.06em',
                          flexShrink:    0,
                        }}>
                          {commit.shortHash}
                        </code>

                        {/* Commit type — tiny, small-caps, muted */}
                        <span style={{
                          fontFamily:    'Inter, sans-serif',
                          fontSize:      9,
                          fontWeight:    500,
                          fontVariant:   'small-caps',
                          letterSpacing: '0.1em',
                          textTransform: 'uppercase' as const,
                          color:         C.textMuted,
                          flexShrink:    0,
                        }}>
                          {typeLabel(commit.message)}
                        </span>

                        {/* HEAD badge — 1px red border, red text */}
                        {commit.isHead && (
                          <span style={{
                            fontFamily:    'Inter, sans-serif',
                            fontSize:      9,
                            fontWeight:    700,
                            letterSpacing: '0.16em',
                            textTransform: 'uppercase' as const,
                            color:         C.accent,
                            border:        `1px solid ${C.accent}`,
                            padding:       '1px 5px',
                            lineHeight:    1.6,
                            flexShrink:    0,
                          }}>
                            HEAD
                          </span>
                        )}

                        {/* Rollback — ghost, appears on hover only */}
                        {!commit.isHead && (
                          <button
                            onClick={e => {
                              e.stopPropagation()
                              setRollbackTarget(commit)
                            }}
                            style={{
                              marginLeft:    'auto',
                              display:       'flex',
                              alignItems:    'center',
                              gap:           5,
                              padding:       '2px 9px',
                              border:        `1px solid ${C.borderStrong}`,
                              color:         C.textSecondary,
                              background:    'transparent',
                              fontFamily:    'Inter, sans-serif',
                              fontSize:      11,
                              fontWeight:    500,
                              cursor:        'pointer',
                              flexShrink:    0,
                              opacity:       isHovered ? 1 : 0,
                              pointerEvents: isHovered ? 'auto' : 'none',
                              transition:    'opacity 120ms, color 120ms, border-color 120ms',
                            }}
                            onMouseEnter={e => {
                              const b = e.currentTarget as HTMLButtonElement
                              b.style.color = C.accent
                              b.style.borderColor = C.accent
                            }}
                            onMouseLeave={e => {
                              const b = e.currentTarget as HTMLButtonElement
                              b.style.color = C.textSecondary
                              b.style.borderColor = C.borderStrong
                            }}
                          >
                            <RotateCcw size={10} />
                            Rollback
                          </button>
                        )}
                      </div>

                      {/* Commit message — Inter 14px near-black */}
                      <p style={{
                        fontFamily:   'Inter, sans-serif',
                        fontSize:     14,
                        fontWeight:   400,
                        color:        C.textPrimary,
                        lineHeight:   1.4,
                        margin:       0,
                        overflow:     'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace:   'nowrap',
                        paddingRight: 8,
                      }}>
                        {commit.message}
                      </p>

                      {/* Author · time — Inter 12px muted */}
                      <div style={{ display: 'flex', gap: 8, marginTop: 5, alignItems: 'center' }}>
                        <span style={{
                          fontFamily: 'Inter, sans-serif',
                          fontSize:   12,
                          color:      C.textSecondary,
                        }}>
                          {commit.author}
                        </span>
                        <span style={{ color: C.borderStrong, fontSize: 10, userSelect: 'none' }}>·</span>
                        <span style={{
                          fontFamily: 'Inter, sans-serif',
                          fontSize:   12,
                          color:      C.textMuted,
                        }}>
                          {commit.relativeTime}
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </section>

        {/* ============================================================ */}
        {/* RIGHT 45% — Diff viewer                                       */}
        {/* ============================================================ */}
        <section style={{
          width:         '45%',
          display:       'flex',
          flexDirection: 'column',
          overflow:      'hidden',
          border:        `1px solid ${C.border}`,
          boxShadow:     '0 2px 0 rgba(0,0,0,0.04)',
          background:    C.bg,
        }}>
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <DiffViewer commit={selectedCommit} />
          </div>
        </section>
      </main>

      {/* ================================================================ */}
      {/* ROLLBACK DIALOG                                                   */}
      {/* ================================================================ */}
      {rollbackTarget && (
        <div style={{
          position:       'fixed',
          inset:          0,
          zIndex:         50,
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'center',
          padding:        16,
        }}>
          {/* Backdrop */}
          <div
            style={{
              position:       'absolute',
              inset:          0,
              background:     'rgba(10,10,10,0.45)',
              backdropFilter: 'blur(3px)',
            }}
            onClick={() => setRollbackTarget(null)}
          />

          {/* White modal */}
          <div style={{
            position:  'relative',
            width:     '100%',
            maxWidth:  440,
            background: C.bg,
            border:    `1px solid ${C.border}`,
            boxShadow: '0 8px 40px rgba(0,0,0,0.12)',
            padding:   '28px 28px 24px',
          }}>

            {/* Close button */}
            <button
              onClick={() => setRollbackTarget(null)}
              style={{
                position:   'absolute',
                top:        14,
                right:      14,
                background: 'transparent',
                border:     'none',
                color:      C.textMuted,
                cursor:     'pointer',
                padding:    4,
                display:    'flex',
                alignItems: 'center',
              }}
              onMouseEnter={e =>
                ((e.currentTarget as HTMLButtonElement).style.color = C.textSecondary)
              }
              onMouseLeave={e =>
                ((e.currentTarget as HTMLButtonElement).style.color = C.textMuted)
              }
            >
              <X size={15} />
            </button>

            <h3 style={{
              fontFamily:    '"Playfair Display", Georgia, serif',
              fontSize:      20,
              fontWeight:    700,
              color:         C.textPrimary,
              marginBottom:  6,
              letterSpacing: '-0.01em',
            }}>
              Confirm Rollback
            </h3>

            <p style={{
              fontFamily:   'Inter, sans-serif',
              fontSize:     13,
              color:        C.textSecondary,
              marginBottom: 20,
              lineHeight:   1.55,
            }}>
              This will reset HEAD to commit{' '}
              <code style={{
                fontFamily: '"JetBrains Mono", monospace',
                fontSize:   11,
                color:      C.accent,
              }}>
                {rollbackTarget.shortHash}
              </code>
              . All subsequent commits will remain in the reflog.
            </p>

            {/* Commit message preview */}
            <div style={{
              background:   C.bgSecondary,
              border:       `1px solid ${C.border}`,
              padding:      '10px 14px',
              marginBottom: 24,
              fontFamily:   '"Courier Prime", "Courier New", monospace',
              fontSize:     12,
              color:        C.textSecondary,
              lineHeight:   1.6,
            }}>
              {rollbackTarget.message}
            </div>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button
                onClick={() => setRollbackTarget(null)}
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize:   13,
                  fontWeight: 500,
                  color:      C.textSecondary,
                  background: 'transparent',
                  border:     `1px solid ${C.borderStrong}`,
                  padding:    '7px 18px',
                  cursor:     'pointer',
                  transition: 'background 120ms, color 120ms',
                }}
                onMouseEnter={e => {
                  const b = e.currentTarget as HTMLButtonElement
                  b.style.background = C.bgSecondary
                  b.style.color      = C.textPrimary
                }}
                onMouseLeave={e => {
                  const b = e.currentTarget as HTMLButtonElement
                  b.style.background = 'transparent'
                  b.style.color      = C.textSecondary
                }}
              >
                Cancel
              </button>

              <button
                onClick={handleRollback}
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize:   13,
                  fontWeight: 600,
                  color:      '#FFFFFF',
                  background: C.accent,
                  border:     `1px solid ${C.accent}`,
                  padding:    '7px 18px',
                  cursor:     'pointer',
                  transition: 'background 120ms',
                }}
                onMouseEnter={e =>
                  ((e.currentTarget as HTMLButtonElement).style.background = '#A50E28')
                }
                onMouseLeave={e =>
                  ((e.currentTarget as HTMLButtonElement).style.background = C.accent)
                }
              >
                Rollback
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* TOAST                                                             */}
      {/* ================================================================ */}
      <div style={{
        position:      'fixed',
        bottom:        24,
        right:         24,
        zIndex:        60,
        display:       'flex',
        alignItems:    'center',
        gap:           10,
        padding:       '11px 16px',
        background:    C.bg,
        border:        `1px solid ${C.border}`,
        boxShadow:     '0 4px 24px rgba(0,0,0,0.1)',
        maxWidth:      420,
        opacity:       toast.visible ? 1 : 0,
        transform:     toast.visible ? 'translateY(0)' : 'translateY(6px)',
        pointerEvents: toast.visible ? 'auto' : 'none',
        transition:    'opacity 200ms, transform 200ms',
      }}>
        <CheckCircle size={14} style={{ color: C.success, flexShrink: 0 }} />
        <p style={{
          fontFamily: 'Inter, sans-serif',
          fontSize:   12,
          color:      C.textPrimary,
          flex:       1,
          lineHeight: 1.4,
          margin:     0,
        }}>
          {toast.message}
        </p>
        <button
          onClick={() => setToast(t => ({ ...t, visible: false }))}
          style={{
            background: 'transparent',
            border:     'none',
            color:      C.textMuted,
            cursor:     'pointer',
            padding:    2,
            display:    'flex',
            flexShrink: 0,
          }}
          onMouseEnter={e =>
            ((e.currentTarget as HTMLButtonElement).style.color = C.textSecondary)
          }
          onMouseLeave={e =>
            ((e.currentTarget as HTMLButtonElement).style.color = C.textMuted)
          }
        >
          <X size={13} />
        </button>
      </div>
    </div>
  )
}
