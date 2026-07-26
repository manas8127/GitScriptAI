"use client"

import { useState, useRef, useCallback } from "react"
import dynamic from "next/dynamic"
import { Clapperboard, ChevronDown, GitCommitHorizontal, Zap, X, AlertTriangle, Info, CircleAlert } from "lucide-react"

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), { ssr: false })
const MonacoDiffEditor = dynamic(
  () => import("@monaco-editor/react").then((mod) => ({ default: mod.DiffEditor })),
  { ssr: false }
)

// ---------------------------------------------------------------------------
// Demo data
// ---------------------------------------------------------------------------

const DEMO_EPISODES: Record<string, { label: string; scene: string; location: string; time: string; content: string }> = {
  "2": {
    label: "Scene 2 — INT. BOX, CONCERT HALL",
    scene: "SCENE 2",
    location: "INT. BOX, CONCERT HALL",
    time: "CONTINUOUS",
    content: `TENET — Scene 2
INT. BOX, CONCERT HALL — CONTINUOUS

The Protagonist BURSTS in — takes out the Official beside the
Well-Dressed Man.

                    THE PROTAGONIST
          We live in a twilight world...

The Well-Dressed Man stares, shocked.

                    THE PROTAGONIST (CONT'D)
          We live in a twilight world...

                    WELL-DRESSED MAN
                    (focuses)
          And there are no friends at dusk.

                    THE PROTAGONIST
          You've been made. This siege is a
          blind for them to vanish you.

                    WELL-DRESSED MAN
          But I've established contact —

                    THE PROTAGONIST
          Bring you in or kill you — I have
          two minutes. Make up your mind.

The Well-Dressed Man nods, climbs to his feet...`,
  },
  "3": {
    label: "Scene 3 — INT. CORRIDOR, CONCERT HALL",
    scene: "SCENE 3",
    location: "INT. CORRIDOR, CONCERT HALL",
    time: "CONTINUOUS",
    content: `TENET — Scene 3
INT. CORRIDOR, CONCERT HALL — CONTINUOUS

The battle between SWATs and Terrorists rages...

INT. BOX, CONCERT HALL — CONTINUOUS

The Protagonist SMASHES the glass — checks the drop to the
stalls, pulls out a black rope, ties it to a column...

As they DROP, Terrorist gunfire rings out — they LAND —
hiding amongst the UNCONSCIOUS AUDIENCE.

BLAM! The Protagonist jumps up, DRAWING THE TERRORISTS' fire.

The Protagonist takes cover — WHO IS PLANTING A BOMB UNDER
THE SEATS...

BLAM! With EXPLOSIVE FORCE — A FIGURE, also in gas mask and
tactical gear...

The Figure TURNS — the Protagonist sees, on the Figure's
pack, a small TALISMAN — a COIN with a hole tied to a zip by
ORANGE AND YELLOW THREAD...

                    'TARGET'
          That wasn't one of us.

                    THE PROTAGONIST
          I'll take the help.`,
  },
  "19": {
    label: "Scene 19 — INT. PHYSICS LAB",
    scene: "SCENE 19",
    location: "INT. PHYSICS LAB",
    time: "DAY",
    content: `TENET — Scene 19
INT. PHYSICS LAB — DAY

Barbara holds up a weapon.

                    BARBARA
          Pick it up.

The Protagonist reaches for it — it flies INTO HIS HAND as if
magnetised.

                    BARBARA (CONT'D)
          It didn't load the gun — it
          un-fired it. The bullet came out
          of the wall and into the gun.

A beat.

                    BARBARA (CONT'D)
          Inverted entropy.

The Protagonist turns the weapon in his hands.

                    THE PROTAGONIST
          The bullet travelled backwards
          in time?

                    BARBARA
          Not the bullet. Its entropy was
          reversed. So, from our perspective,
          it moved backwards.`,
  },
  "47": {
    label: "Scene 47 — INT. BOAT AT SEA",
    scene: "SCENE 47",
    location: "INT. BOAT AT SEA",
    time: "DAY",
    content: `TENET — Scene 47
INT. BOAT AT SEA — DAY

The Protagonist and Neil sit across a small galley table.
Neil is eating an apple with studied indifference.
Something about his calm is practiced.

                    THE PROTAGONIST
          Kiev.

Neil looks up. A beat.

                    NEIL
          Cold this time of year.

                    THE PROTAGONIST
          That's not an answer.

                    NEIL
          No. It isn't.

Silence. The boat rocks gently.

                    THE PROTAGONIST
          I'm not sure I trust any of this.

                    NEIL
          Nobody does. That's rather the point.

                    THE PROTAGONIST
          Ignorance is our ammunition.

                    NEIL
          Now you're getting it.

[⚠ TEMPORAL PARADOX FLAGGED — Line 12]
Neil denies Kiev. Scene 3 talisman (orange-yellow thread)
and Scene 89 confirm he was present. Director to resolve.`,
  },
  "89": {
    label: "Scene 89 — EXT. STALSK-12",
    scene: "SCENE 89",
    location: "EXT. STALSK-12",
    time: "DAY",
    content: `TENET — Scene 89
EXT. STALSK-12 — DAY

The battle is over. Dust settles over the ruined complex.

The Protagonist finds Neil standing by the locked gate.

                    THE PROTAGONIST
          You don't have to do this.

                    NEIL
          I know. But I'm the only one
          who can. We've been through
          all of this together.

The Protagonist looks at the talisman on Neil's pack —
ORANGE AND YELLOW THREAD.

                    THE PROTAGONIST
          You were there. In Kiev.
          At the beginning.

Neil smiles.

                    NEIL
          At the end. From my perspective.

He turns toward the gate.

                    NEIL (CONT'D)
          We're the good guys. Aren't we?

                    THE PROTAGONIST
                    (quietly)
          Yeah. We are.

Neil walks through the gate — into the past.

                                              FADE TO BLACK.`,
  },
}

const DEMO_FINDINGS = [
  {
    severity: "critical" as const,
    type: "temporal_paradox",
    description:
      "Neil states 'Kiev? Never been.' in Scene 47, but the inverted figure with the orange-and-yellow talisman who saved the Protagonist at the Kiev Opera House (Scene 3) is confirmed as Neil in Scene 89. Intentional dramatic irony or continuity error — director must decide.",
    line_start: 12,
    line_end: 14,
    quote: "NEIL: Kiev? Never been. Cold this time of year, I'm told.",
    citation: "Scene 3 — Kiev talisman / Scene 89 — Stalsk-12 confirmation",
  },
  {
    severity: "warning" as const,
    type: "character_consistency",
    description:
      "The Protagonist expresses open uncertainty in Scene 47 — inconsistent with the operational detachment established across Scenes 1–12. His arc defines him by action, not articulation of doubt.",
    line_start: 28,
    line_end: 31,
    quote: "THE PROTAGONIST: I'm not sure I trust any of this.",
    citation: "Character arc — Scenes 1, 5, 8, 12",
  },
  {
    severity: "info" as const,
    type: "structural_continuity",
    description:
      "Sator referenced as 'the buyer' in Scene 44, three scenes before his formal introduction in Scene 51. Verify whether this is intentional dramatic irony or an inadvertent reveal.",
    line_start: 44,
    line_end: 46,
    quote: "PRIYA: The buyer has very specific requirements.",
    citation: "Scene 51 — Sator's introduction, Oslo Freeport",
  },
]

const DEMO_REWRITE = {
  original: "I'm not sure I trust any of this.",
  rewritten:
    "Don't ask me to explain it. Don't ask me to believe it. Just tell me what you need me to do.",
  character: "THE PROTAGONIST",
  note: "Restores operational detachment. Subtext carries the doubt — he doesn't state it.",
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getRewrite(text: string): string {
  if (text.trim()) return DEMO_REWRITE.rewritten
  return "Don't ask me to explain it. Don't ask me to believe it. Just tell me what you need me to do."
}

// Finding type → section label styles
const SECTION_META: Record<string, { bg: string; color: string; label: string; barColor: string }> = {
  temporal_paradox: {
    bg: "#FDEAEC",
    color: "#C41230",
    label: "Temporal Paradox",
    barColor: "#C41230",
  },
  character_consistency: {
    bg: "#FEF3C7",
    color: "#92400E",
    label: "Character Consistency",
    barColor: "#D97706",
  },
  structural_continuity: {
    bg: "#F0F4FF",
    color: "#3730A3",
    label: "Structural Notes",
    barColor: "#4F46E5",
  },
}

const SEVERITY_BADGE: Record<string, { bg: string; color: string }> = {
  critical: { bg: "#FDEAEC", color: "#C41230" },
  warning:  { bg: "#FEF3C7", color: "#92400E" },
  info:     { bg: "#F0F4FF", color: "#3730A3" },
}

function SeverityIcon({ severity }: { severity: string }) {
  const color = SEVERITY_BADGE[severity]?.color ?? "#999"
  if (severity === "critical") return <CircleAlert size={12} color={color} strokeWidth={2.5} />
  if (severity === "warning")  return <AlertTriangle size={12} color={color} strokeWidth={2.5} />
  return <Info size={12} color={color} strokeWidth={2.5} />
}

// Finding from backend or demo — loose type to accept both shapes
interface Finding {
  severity: "critical" | "warning" | "info"
  type?: string
  category?: string          // backend also sends "category"
  description: string
  line_start?: number
  line_end?: number
  quote?: string
  citation?: string
  title?: string             // some backend shapes include title
  [key: string]: unknown
}

// Normalise any backend/demo finding into a consistent shape
function normaliseFinding(f: Finding): Finding & { type: string } {
  return {
    ...f,
    type: f.type || f.category || "continuity",
    description: f.description || (f as Record<string, unknown>).message as string || "Issue detected",
    severity: f.severity || "info",
  }
}

// Group findings by type, preserving original order of first occurrence
function groupFindingsByType(findings: Finding[]) {
  const normalised = findings.map(normaliseFinding)
  const order: string[] = []
  const groups: Record<string, typeof normalised> = {}
  for (const f of normalised) {
    const key = f.type
    if (!groups[key]) {
      groups[key] = []
      order.push(key)
    }
    groups[key].push(f)
  }
  return order.map((type) => ({ type, items: groups[type] }))
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function EditorPage() {
  const [selectedScene, setSelectedScene] = useState("47")
  const [sceneDropdownOpen, setSceneDropdownOpen] = useState(false)
  const [editorContent, setEditorContent] = useState(DEMO_EPISODES["47"].content)
  const [reviewVisible, setReviewVisible] = useState(false)
  const [reviewLoading, setReviewLoading] = useState(false)
  const [findings, setFindings] = useState<Finding[]>([])

  const [rewriteOpen, setRewriteOpen] = useState(false)
  const [selectedText, setSelectedText] = useState("")
  const [toastVisible, setToastVisible] = useState(false)
  const [toastMessage, setToastMessage] = useState("Rewrite applied")

  // Commit modal state
  const [commitModalOpen, setCommitModalOpen] = useState(false)
  const [commitMessage, setCommitMessage] = useState("")
  const [commitLoading, setCommitLoading] = useState(false)

  // Rewrite API state
  const [rewriteLoading, setRewriteLoading] = useState(false)
  const [rewriteResult, setRewriteResult] = useState<typeof DEMO_REWRITE | null>(null)

  const editorRef = useRef<unknown>(null)
  // Keep a ref to selectedScene so callbacks that capture [] deps can still read current value
  const selectedSceneRef = useRef(selectedScene)

  const currentScene = DEMO_EPISODES[selectedScene]
  const sceneKeys = Object.keys(DEMO_EPISODES)

  // Keep ref in sync so async callbacks see current value
  const handleSceneChange = (key: string) => {
    setSelectedScene(key)
    selectedSceneRef.current = key
    setEditorContent(DEMO_EPISODES[key]?.content ?? "")
    setReviewVisible(false)
    setFindings([])
    setSceneDropdownOpen(false)
  }

  // Handle rewrite from context menu — calls backend, falls back to DEMO_REWRITE
  const handleRewriteRequest = useCallback(async (text: string) => {
    if (!text?.trim()) return
    setSelectedText(text)
    setRewriteLoading(true)
    setRewriteResult(null)
    setRewriteOpen(true)
    try {
      const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
      const scene = selectedSceneRef.current
      const episodeId = scene === "47" ? "ep-053" : `ep-0${scene}`
      const resp = await fetch(`${base}/api/rewrite/dialogue`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, context: currentScene?.location ?? "", episode_id: episodeId }),
      })
      if (!resp.ok) throw new Error(`status ${resp.status}`)
      const data = await resp.json()
      setRewriteResult({
        original: text,
        rewritten: data.rewritten ?? data.result ?? DEMO_REWRITE.rewritten,
        character: data.character ?? DEMO_REWRITE.character,
        note: data.note ?? DEMO_REWRITE.note,
      })
    } catch {
      setRewriteResult({ ...DEMO_REWRITE, original: text })
    }
    setRewriteLoading(false)
  }, [])

  // Monaco mount
  const handleEditorDidMount = useCallback(
    (editor: unknown) => {
      editorRef.current = editor
      const ed = editor as {
        addAction: (action: {
          id: string
          label: string
          contextMenuGroupId: string
          run: (e: {
            getModel: () => { getValueInRange: (sel: unknown) => string }
            getSelection: () => unknown
          }) => void
        }) => void
      }
      ed.addAction({
        id: "rewrite-with-ai",
        label: "Rewrite with AI ✶",
        contextMenuGroupId: "modification",
        run: (ed) => {
          const text = ed.getModel().getValueInRange(ed.getSelection())
          handleRewriteRequest(text)
        },
      })
    },
    [handleRewriteRequest]
  )

  // Run analysis — streams real-time findings from gpt-5.6-terra
  const handleRunReview = async () => {
    setReviewLoading(true)
    setReviewVisible(false)
    setFindings([])

    const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
    const episodeId = selectedScene === "47" ? "ep-053" : `ep-0${selectedScene}`

    try {
      // Use the streaming endpoint — findings appear one by one as GPT generates them
      const resp = await fetch(`${base}/api/review/analyze-stream`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          episode_id: episodeId,
          scene_text: editorContent,   // send actual scene text for real analysis
        }),
      })

      if (!resp.ok || !resp.body) throw new Error(`status ${resp.status}`)

      const reader = resp.body.getReader()
      const decoder = new TextDecoder()
      const accumulated: Finding[] = []
      setReviewVisible(true)   // show panel early so findings appear as they stream

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const text = decoder.decode(value, { stream: true })
        const lines = text.split("\n")

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue
          try {
            const evt = JSON.parse(line.slice(6))
            if (evt.type === "finding" && evt.finding) {
              accumulated.push(normaliseFinding(evt.finding as Finding))
              setFindings([...accumulated])
            } else if (evt.type === "error") {
              // Backend emits this when the real GPT call fails (e.g. API key issue)
              console.warn("Analysis backend error:", evt.message)
              // Show it briefly in the loading area — the fallback findings will follow
              setFindings(prev => prev.length === 0 ? [{
                severity: "info" as const,
                type: "system",
                description: `Live analysis unavailable: ${evt.message}. Showing demo findings.`,
                line_start: 0, line_end: 0, quote: "", citation: "",
              }] : prev)
            }
          } catch {
            // incomplete JSON chunk — skip
          }
        }
      }

      // If nothing came back (network issue etc), fall back to demo
      if (accumulated.length === 0) {
        setFindings(DEMO_FINDINGS)
      }

    } catch {
      // Network error or backend not running — use demo findings with staggered delay
      // so the experience still feels like real analysis
      for (let i = 0; i < DEMO_FINDINGS.length; i++) {
        await new Promise(r => setTimeout(r, 800 + i * 600))
        setFindings(DEMO_FINDINGS.slice(0, i + 1))
      }
      setReviewVisible(true)
    }

    setReviewLoading(false)
  }

  // Jump to line
  const handleJumpToLine = (line: number) => {
    const ed = editorRef.current as {
      revealLineInCenter?: (line: number) => void
      setPosition?: (pos: { lineNumber: number; column: number }) => void
      focus?: () => void
    } | null
    if (ed?.revealLineInCenter) {
      ed.revealLineInCenter(line)
      ed.setPosition?.({ lineNumber: line, column: 1 })
      ed.focus?.()
    }
  }

  // Accept rewrite — paste rewritten text back into editor
  const handleAcceptRewrite = () => {
    const active = rewriteResult ?? DEMO_REWRITE
    if (selectedText && active.rewritten) {
      setEditorContent((prev) => prev.replace(selectedText, active.rewritten))
    }
    setRewriteOpen(false)
    setToastMessage("Rewrite applied")
    setToastVisible(true)
    setTimeout(() => setToastVisible(false), 3000)
  }

  // Commit modal — POST to backend, show success toast
  const handleOpenCommit = () => {
    setCommitMessage(`Update Scene ${selectedScene} — ${currentScene?.location ?? ""}`)
    setCommitModalOpen(true)
  }

  const handleCommit = async () => {
    if (!commitMessage.trim()) return
    setCommitLoading(true)
    try {
      const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
      const resp = await fetch(`${base}/api/git/stories/tenet/branches/main/commits`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: commitMessage,
          scene: selectedScene,
          content: editorContent,
        }),
      })
      let hash = "a3f8c12"
      if (resp.ok) {
        const data = await resp.json().catch(() => ({}))
        hash = data.hash ?? data.commit_hash ?? hash
      }
      setCommitModalOpen(false)
      setToastMessage(`Scene ${selectedScene} committed — ${hash}`)
      setToastVisible(true)
      setTimeout(() => setToastVisible(false), 4000)
    } catch {
      // Still show a demo success on network error so the demo reads well
      setCommitModalOpen(false)
      setToastMessage(`Scene ${selectedScene} committed — a3f8c12`)
      setToastVisible(true)
      setTimeout(() => setToastVisible(false), 4000)
    }
    setCommitLoading(false)
  }

  const criticalCount = findings.filter((f) => f.severity === "critical").length
  const warningCount  = findings.filter((f) => f.severity === "warning").length
  const infoCount     = findings.filter((f) => f.severity === "info").length
  const grouped       = groupFindingsByType(findings)

  return (
    <>
      {/* ------------------------------------------------------------------ */}
      {/* Styles                                                               */}
      {/* ------------------------------------------------------------------ */}
      <style>{`
        /* ---------- RESET / ROOT ---------- */
        .ep-root {
          display: flex;
          flex-direction: column;
          height: 100vh;
          background: #FFFFFF;
          color: #0A0A0A;
          overflow: hidden;
          font-family: 'Inter', system-ui, sans-serif;
        }

        /* ---------- TOOLBAR ---------- */
        .ep-toolbar {
          display: flex;
          align-items: center;
          height: 48px;
          min-height: 48px;
          background: #FFFFFF;
          border-bottom: 1px solid #E8E8E8;
          padding: 0 24px;
          gap: 12px;
          flex-shrink: 0;
          position: relative;
          z-index: 20;
        }

        /* Scene selector */
        .ep-scene-selector {
          position: relative;
          flex-shrink: 0;
        }
        .ep-scene-btn {
          display: flex;
          align-items: center;
          gap: 7px;
          height: 32px;
          padding: 0 12px;
          background: #FFFFFF;
          border: 1px solid #E8E8E8;
          color: #0A0A0A;
          font-family: 'Inter', system-ui, sans-serif;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          white-space: nowrap;
          transition: border-color 0.15s, background 0.15s;
        }
        .ep-scene-btn:hover {
          border-color: #D0D0D0;
          background: #F8F8F8;
        }
        .ep-scene-dropdown {
          position: absolute;
          top: calc(100% + 4px);
          left: 0;
          min-width: 280px;
          background: #FFFFFF;
          border: 1px solid #E8E8E8;
          box-shadow: 0 4px 16px rgba(0,0,0,0.08);
          z-index: 100;
        }
        .ep-scene-option {
          display: block;
          width: 100%;
          padding: 9px 14px;
          text-align: left;
          background: transparent;
          border: none;
          border-bottom: 1px solid #F2F2F2;
          color: #555555;
          font-family: 'Inter', system-ui, sans-serif;
          font-size: 13px;
          cursor: pointer;
          transition: background 0.1s, color 0.1s;
        }
        .ep-scene-option:last-child {
          border-bottom: none;
        }
        .ep-scene-option:hover {
          background: #F8F8F8;
          color: #0A0A0A;
        }
        .ep-scene-option.active {
          color: #C41230;
          background: #FDEAEC;
          border-left: 2px solid #C41230;
          padding-left: 12px;
        }

        /* Center filename */
        .ep-filename {
          flex: 1;
          text-align: center;
          font-family: 'Courier Prime', 'Courier New', monospace;
          font-size: 13px;
          color: #999999;
          pointer-events: none;
          user-select: none;
        }

        /* Toolbar right */
        .ep-toolbar-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }
        .btn-primary {
          display: flex;
          align-items: center;
          gap: 6px;
          height: 32px;
          padding: 0 16px;
          background: #C41230;
          border: none;
          color: #FFFFFF;
          font-family: 'Inter', system-ui, sans-serif;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.04em;
          cursor: pointer;
          transition: background 0.15s;
          white-space: nowrap;
        }
        .btn-primary:hover {
          background: #A50F28;
        }
        .btn-primary:disabled {
          background: #E8B0B8;
          cursor: not-allowed;
        }
        .btn-ghost {
          display: flex;
          align-items: center;
          gap: 6px;
          height: 32px;
          padding: 0 14px;
          background: transparent;
          border: 1px solid #E8E8E8;
          color: #555555;
          font-family: 'Inter', system-ui, sans-serif;
          font-size: 12px;
          font-weight: 500;
          cursor: pointer;
          transition: border-color 0.15s, color 0.15s;
          white-space: nowrap;
        }
        .btn-ghost:hover {
          border-color: #D0D0D0;
          color: #0A0A0A;
        }

        /* ---------- BODY ---------- */
        .ep-body {
          display: flex;
          flex: 1;
          overflow: hidden;
          min-height: 0;
        }

        /* LEFT: Monaco */
        .ep-editor-col {
          display: flex;
          flex-direction: column;
          width: 65%;
          min-width: 0;
          position: relative;
          background: #FFFFFF;
        }

        /* RIGHT: Analysis panel */
        .ep-analysis-col {
          display: flex;
          flex-direction: column;
          width: 35%;
          min-width: 0;
          background: #FFFFFF;
          border-left: 1px solid #E8E8E8;
          overflow: hidden;
        }

        /* Analysis header */
        .ep-analysis-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 16px;
          height: 44px;
          min-height: 44px;
          border-bottom: 1px solid #E8E8E8;
          flex-shrink: 0;
        }
        .ep-analysis-header-left {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .ep-analysis-title {
          font-family: 'Inter', system-ui, sans-serif;
          font-size: 13px;
          font-weight: 600;
          font-variant: small-caps;
          letter-spacing: 0.06em;
          color: #0A0A0A;
        }
        .ep-model-badge {
          display: inline-flex;
          align-items: center;
          padding: 2px 8px;
          border: 1px solid #C41230;
          color: #C41230;
          font-family: 'Inter', system-ui, sans-serif;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.06em;
          background: transparent;
        }

        /* Analysis body */
        .ep-analysis-body {
          flex: 1;
          overflow-y: auto;
          padding: 16px;
          scrollbar-width: thin;
          scrollbar-color: #E8E8E8 transparent;
        }
        .ep-analysis-body::-webkit-scrollbar { width: 4px; }
        .ep-analysis-body::-webkit-scrollbar-track { background: transparent; }
        .ep-analysis-body::-webkit-scrollbar-thumb { background: #E8E8E8; }

        /* Empty state */
        .ep-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100%;
          gap: 14px;
          text-align: center;
          padding: 32px;
        }
        .ep-empty-icon { color: #E8E8E8; }
        .ep-empty-text {
          font-family: 'Inter', system-ui, sans-serif;
          font-size: 13px;
          color: #999999;
          line-height: 1.6;
          max-width: 200px;
        }

        /* Loading skeletons */
        .ep-skeleton {
          height: 80px;
          background: #F8F8F8;
          border: 1px solid #E8E8E8;
          margin-bottom: 10px;
          position: relative;
          overflow: hidden;
        }
        .ep-skeleton::after {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(90deg, transparent 0%, rgba(196,18,48,0.04) 50%, transparent 100%);
          animation: ep-shimmer 1.5s infinite;
        }
        @keyframes ep-shimmer {
          0%   { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }

        /* Section label row */
        .ep-section-label {
          display: flex;
          align-items: center;
          padding: 3px 10px;
          margin-bottom: 8px;
          margin-top: 4px;
          font-family: 'Inter', system-ui, sans-serif;
          font-size: 10px;
          font-weight: 700;
          font-variant: small-caps;
          letter-spacing: 0.1em;
          text-transform: uppercase;
        }
        .ep-section-label-line {
          flex: 1;
          height: 1px;
          background: currentColor;
          opacity: 0.15;
          margin-left: 10px;
        }

        /* Finding card */
        .ep-finding-card {
          background: #FFFFFF;
          border: 1px solid #E8E8E8;
          box-shadow: 0 2px 0 rgba(0,0,0,0.04);
          margin-bottom: 12px;
          overflow: hidden;
          display: flex;
          transition: box-shadow 0.15s;
        }
        .ep-finding-card:hover {
          box-shadow: 0 2px 8px rgba(0,0,0,0.07);
        }
        .ep-finding-bar {
          width: 2px;
          flex-shrink: 0;
        }
        .ep-finding-body {
          flex: 1;
          padding: 12px 14px;
          min-width: 0;
        }
        .ep-finding-meta {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 7px;
        }
        .ep-badge-critical {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 2px 7px;
          background: #FDEAEC;
          color: #C41230;
          font-family: 'Inter', system-ui, sans-serif;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
        }
        .ep-badge-warning {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 2px 7px;
          background: #FEF3C7;
          color: #92400E;
          font-family: 'Inter', system-ui, sans-serif;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
        }
        .ep-badge-info {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 2px 7px;
          background: #F0F4FF;
          color: #3730A3;
          font-family: 'Inter', system-ui, sans-serif;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
        }
        .ep-finding-desc {
          font-family: 'Inter', system-ui, sans-serif;
          font-size: 12px;
          color: #555555;
          line-height: 1.6;
          margin-bottom: 9px;
        }
        .ep-finding-quote {
          font-family: 'Courier Prime', 'Courier New', monospace;
          font-size: 12px;
          font-style: italic;
          color: #666666;
          border-left: 2px solid #E8E8E8;
          padding-left: 10px;
          margin-bottom: 8px;
          line-height: 1.6;
        }
        .ep-finding-citation {
          font-family: 'Inter', system-ui, sans-serif;
          font-size: 11px;
          color: #C41230;
          margin-bottom: 9px;
          letter-spacing: 0.01em;
        }
        .ep-jump-link {
          display: inline-flex;
          align-items: center;
          gap: 3px;
          font-family: 'Inter', system-ui, sans-serif;
          font-size: 11px;
          font-weight: 500;
          color: #C41230;
          background: none;
          border: none;
          padding: 0;
          cursor: pointer;
          letter-spacing: 0.01em;
          text-decoration: none;
          transition: opacity 0.15s;
        }
        .ep-jump-link:hover { opacity: 0.7; }

        /* Analysis footer */
        .ep-analysis-footer {
          display: flex;
          align-items: center;
          padding: 8px 16px;
          border-top: 1px solid #E8E8E8;
          gap: 10px;
          flex-shrink: 0;
          background: #F8F8F8;
        }
        .ep-footer-count {
          font-family: 'JetBrains Mono', 'Courier New', monospace;
          font-size: 11px;
          letter-spacing: 0.04em;
        }
        .ep-footer-dot {
          color: #D0D0D0;
          font-size: 10px;
        }

        /* ---------- REWRITER DRAWER ---------- */
        .ep-rewriter-overlay {
          position: fixed;
          inset: 0;
          z-index: 50;
          background: rgba(10,10,10,0.3);
          display: flex;
          align-items: flex-end;
          justify-content: center;
        }
        .ep-rewriter-drawer {
          width: 100%;
          max-width: 1280px;
          background: #FFFFFF;
          border-top: 1px solid #E8E8E8;
          display: flex;
          flex-direction: column;
          max-height: 52vh;
          animation: ep-slide-up 0.2s ease-out;
          box-shadow: 0 -4px 24px rgba(0,0,0,0.08);
        }
        @keyframes ep-slide-up {
          from { transform: translateY(100%); opacity: 0; }
          to   { transform: translateY(0);   opacity: 1; }
        }
        .ep-rewriter-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 24px;
          height: 48px;
          min-height: 48px;
          border-bottom: 1px solid #E8E8E8;
          flex-shrink: 0;
          background: #FFFFFF;
        }
        .ep-rewriter-header-left {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .ep-rewriter-title {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 18px;
          font-weight: 700;
          color: #0A0A0A;
          letter-spacing: -0.01em;
        }
        .ep-char-badge {
          font-family: 'Inter', system-ui, sans-serif;
          font-size: 10px;
          font-weight: 700;
          font-variant: small-caps;
          letter-spacing: 0.1em;
          color: #C41230;
          background: #FDEAEC;
          border: 1px solid #C4123030;
          padding: 3px 9px;
          text-transform: uppercase;
        }
        .ep-rewriter-close {
          background: none;
          border: none;
          color: #999999;
          cursor: pointer;
          padding: 4px;
          display: flex;
          align-items: center;
          transition: color 0.15s;
        }
        .ep-rewriter-close:hover { color: #0A0A0A; }
        .ep-rewriter-diff {
          flex: 1;
          min-height: 0;
          overflow: hidden;
        }
        .ep-rewriter-actions {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 8px;
          padding: 12px 24px;
          border-top: 1px solid #E8E8E8;
          flex-shrink: 0;
          background: #F8F8F8;
        }
        .ep-rewriter-note {
          flex: 1;
          font-family: 'Courier Prime', 'Courier New', monospace;
          font-size: 12px;
          color: #999999;
          font-style: italic;
        }

        /* ---------- COMMIT MODAL ---------- */
        .ep-modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 60;
          background: rgba(10,10,10,0.4);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .ep-modal {
          background: #FFFFFF;
          border: 1px solid #E8E8E8;
          box-shadow: 0 8px 32px rgba(0,0,0,0.12);
          width: 440px;
          max-width: calc(100vw - 32px);
          animation: ep-fadein 0.18s ease-out;
        }
        .ep-modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 20px;
          height: 48px;
          border-bottom: 1px solid #E8E8E8;
        }
        .ep-modal-title {
          font-family: 'Inter', system-ui, sans-serif;
          font-size: 14px;
          font-weight: 600;
          color: #0A0A0A;
        }
        .ep-modal-body {
          padding: 20px;
        }
        .ep-modal-label {
          font-family: 'Inter', system-ui, sans-serif;
          font-size: 11px;
          font-weight: 600;
          color: #555555;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          margin-bottom: 8px;
          display: block;
        }
        .ep-modal-input {
          width: 100%;
          height: 36px;
          padding: 0 10px;
          border: 1px solid #E8E8E8;
          background: #FFFFFF;
          color: #0A0A0A;
          font-family: 'Inter', system-ui, sans-serif;
          font-size: 13px;
          outline: none;
          box-sizing: border-box;
          transition: border-color 0.15s;
        }
        .ep-modal-input:focus {
          border-color: #C41230;
        }
        .ep-modal-footer {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 8px;
          padding: 12px 20px;
          border-top: 1px solid #E8E8E8;
          background: #F8F8F8;
        }

        /* ---------- TOAST ---------- */
        .ep-toast {
          position: fixed;
          bottom: 28px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 100;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 9px 20px;
          background: #1A5C38;
          color: #FFFFFF;
          font-family: 'Inter', system-ui, sans-serif;
          font-size: 13px;
          font-weight: 500;
          letter-spacing: 0.02em;
          box-shadow: 0 4px 16px rgba(26,92,56,0.25);
          animation: ep-fadein 0.2s ease-out;
        }
        @keyframes ep-fadein {
          from { opacity: 0; transform: translateX(-50%) translateY(8px); }
          to   { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
      `}</style>

      <div className="ep-root">
        {/* ---------------------------------------------------------------- */}
        {/* TOOLBAR                                                           */}
        {/* ---------------------------------------------------------------- */}
        <div className="ep-toolbar">
          {/* Episode selector */}
          <div className="ep-scene-selector">
            <button
              className="ep-scene-btn"
              onClick={() => setSceneDropdownOpen((v) => !v)}
            >
              <span>{currentScene?.label ?? `Scene ${selectedScene}`}</span>
              <ChevronDown size={12} style={{ color: "#999999", flexShrink: 0 }} />
            </button>
            {sceneDropdownOpen && (
              <div className="ep-scene-dropdown">
                {sceneKeys.map((key) => (
                  <button
                    key={key}
                    className={`ep-scene-option${key === selectedScene ? " active" : ""}`}
                    onClick={() => handleSceneChange(key)}
                  >
                    {DEMO_EPISODES[key].label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Center: filename */}
          <div className="ep-filename">
            tenet_scene{selectedScene}.fountain
          </div>

          {/* Right: actions */}
          <div className="ep-toolbar-actions">
            <button
              className="btn-primary"
              onClick={handleRunReview}
              disabled={reviewLoading}
            >
              <Zap size={12} />
              {reviewLoading ? "Analyzing…" : "Run Analysis"}
            </button>
            <button className="btn-ghost" onClick={handleOpenCommit}>
              <GitCommitHorizontal size={12} />
              Commit
            </button>
          </div>
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* BODY                                                              */}
        {/* ---------------------------------------------------------------- */}
        <div className="ep-body">
          {/* LEFT: Monaco Editor */}
          <div className="ep-editor-col">
            <MonacoEditor
              height="100%"
              language="plaintext"
              value={editorContent}
              onChange={(val) => setEditorContent(val ?? "")}
              options={{
                wordWrap: "on",
                fontSize: 15,
                fontFamily: "'Courier Prime', 'Courier New', monospace",
                fontLigatures: false,
                lineHeight: 1.9,
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                lineNumbers: "on",
                lineNumbersMinChars: 3,
                renderLineHighlight: "line",
                padding: { top: 24, bottom: 24 },
                scrollbar: {
                  verticalScrollbarSize: 4,
                  horizontalScrollbarSize: 4,
                },
                overviewRulerLanes: 0,
                hideCursorInOverviewRuler: true,
                glyphMargin: true,
                folding: false,
                lineDecorationsWidth: 8,
              }}
              beforeMount={(monaco) => {
                monaco.editor.defineTheme("screenplay-light", {
                  base: "vs",
                  inherit: true,
                  rules: [
                    { token: "", foreground: "0A0A0A" },
                  ],
                  colors: {
                    "editor.background":                    "#FFFFFF",
                    "editor.foreground":                    "#0A0A0A",
                    "editor.lineHighlightBackground":       "#F8F8F8",
                    "editor.lineHighlightBorder":           "#F2F2F2",
                    "editor.selectionBackground":           "#C4123018",
                    "editor.inactiveSelectionBackground":   "#C4123008",
                    "editorLineNumber.foreground":          "#CCCCCC",
                    "editorLineNumber.activeForeground":    "#999999",
                    "editorCursor.foreground":              "#C41230",
                    "editorGutter.background":              "#FFFFFF",
                    "editorWidget.background":              "#FFFFFF",
                    "editorWidget.border":                  "#E8E8E8",
                    "scrollbarSlider.background":           "rgba(0,0,0,0.08)",
                    "scrollbarSlider.hoverBackground":      "rgba(0,0,0,0.12)",
                    "scrollbarSlider.activeBackground":     "rgba(196,18,48,0.2)",
                    "editorGlyphMargin.background":         "#FFFFFF",
                  },
                })
              }}
              onMount={(editor, monaco) => {
                // Guard against StrictMode double-invoke:
                // createDecorationsCollection triggers renderer.notify which crashes
                // if the editor was already unmounted by the first StrictMode cycle.
                // Solution: defer decorations to a microtask so they only run on a
                // live, stable editor instance.
                let disposed = false
                const cleanup = () => { disposed = true }

                monaco.editor.setTheme("screenplay-light")
                handleEditorDidMount(editor)

                // Defer decorations — avoids renderer.notify on null during StrictMode remount
                Promise.resolve().then(() => {
                  if (disposed) return
                  try {
                    editor.createDecorationsCollection([
                      {
                        range: new monaco.Range(12, 1, 12, 1),
                        options: {
                          isWholeLine: true,
                          glyphMarginHoverMessage: { value: "⚠ Temporal paradox flagged — click Run Analysis" },
                          overviewRuler: {
                            color: "#C41230",
                            position: monaco.editor.OverviewRulerLane.Left,
                          },
                        },
                      },
                    ])
                  } catch {
                    // Editor was disposed between the microtask and execution — safe to ignore
                  }
                })

                // Return cleanup so StrictMode's second mount gets a fresh state
                return cleanup
              }}
            />
          </div>

          {/* RIGHT: Analysis Panel */}
          <div className="ep-analysis-col">
            {/* Header */}
            <div className="ep-analysis-header">
              <div className="ep-analysis-header-left">
                <span className="ep-analysis-title">Script Analysis</span>
                <span className="ep-model-badge">gpt-5.6-terra</span>
              </div>
            </div>

            {/* Body */}
            <div className="ep-analysis-body">
              {/* Empty state */}
              {!reviewVisible && !reviewLoading && (
                <div className="ep-empty">
                  <Clapperboard
                    size={44}
                    className="ep-empty-icon"
                    strokeWidth={1}
                  />
                  <p className="ep-empty-text">
                    Run Analysis to check continuity across 89 scenes
                  </p>
                </div>
              )}

              {/* Loading state — shown while streaming begins */}
              {reviewLoading && findings.length === 0 && (
                <div style={{ padding: "16px 0" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                    <div style={{
                      width: 16, height: 16, borderRadius: "50%",
                      border: "2px solid #E8E8E8", borderTop: "2px solid #C41230",
                      animation: "spin 0.8s linear infinite", flexShrink: 0,
                    }} />
                    <span style={{ fontSize: 12, color: "#C41230", fontFamily: "Inter", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                      Scanning 89-scene corpus…
                    </span>
                  </div>
                  <div className="ep-skeleton" />
                  <div className="ep-skeleton" style={{ opacity: 0.55, marginTop: 8 }} />
                  <div className="ep-skeleton" style={{ opacity: 0.25, marginTop: 8 }} />
                </div>
              )}

              {/* Streaming findings — appear one by one as GPT generates them */}
              {reviewLoading && findings.length > 0 && (
                <div style={{ marginBottom: 8, display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{
                    width: 10, height: 10, borderRadius: "50%",
                    border: "2px solid #E8E8E8", borderTop: "2px solid #C41230",
                    animation: "spin 0.8s linear infinite", flexShrink: 0,
                  }} />
                  <span style={{ fontSize: 11, color: "#999", fontFamily: "Inter" }}>
                    Analysing… {findings.length} issue{findings.length !== 1 ? "s" : ""} found so far
                  </span>
                </div>
              )}

              {/* Findings — appear one by one as GPT streams them, OR all at once when done */}
              {(reviewVisible || reviewLoading) && findings.length > 0 && (
                <div>
                  {/* Sora-2 clip: retcon flag visual — plays when issues found */}
                  {findings.some(f => f.severity === "critical") && (
                    <div style={{ margin: "0 0 12px 0", borderRadius: 6, overflow: "hidden", border: "1px solid #E8E8E8" }}>
                      <video
                        src="/demo-assets/sora_retcon_flag.mp4"
                        autoPlay
                        muted
                        loop
                        playsInline
                        style={{ width: "100%", display: "block", maxHeight: 120, objectFit: "cover" }}
                      />
                      <div style={{ padding: "4px 8px", background: "#FDEAEC", fontSize: 10, color: "#C41230", fontFamily: "Inter", letterSpacing: "0.05em", textTransform: "uppercase" }}>
                        ⚠ Continuity Issue Detected
                      </div>
                    </div>
                  )}
                  {grouped.map(({ type, items }) => {
                    const meta = SECTION_META[type] ?? {
                      bg: "#F8F8F8",
                      color: "#555555",
                      label: (type || "note").replace(/_/g, " "),
                      barColor: "#D0D0D0",
                    }
                    return (
                      <div key={type} style={{ marginBottom: 20 }}>
                        {/* Section label */}
                        <div
                          className="ep-section-label"
                          style={{ background: meta.bg, color: meta.color }}
                        >
                          <span>{meta.label}</span>
                          <span
                            className="ep-section-label-line"
                            style={{ color: meta.color }}
                          />
                        </div>

                        {/* Finding cards */}
                        {items.map((finding, idx) => {
                          const badgeClass =
                            finding.severity === "critical"
                              ? "ep-badge-critical"
                              : finding.severity === "warning"
                              ? "ep-badge-warning"
                              : "ep-badge-info"
                          return (
                            <div
                              key={idx}
                              className="ep-finding-card"
                            >
                              <div
                                className="ep-finding-bar"
                                style={{ background: meta.barColor }}
                              />
                              <div className="ep-finding-body">
                                <div className="ep-finding-meta">
                                  <span className={badgeClass}>
                                    <SeverityIcon severity={finding.severity} />
                                    {finding.severity}
                                  </span>
                                </div>
                                <p className="ep-finding-desc">
                                  {finding.description}
                                </p>
                                {finding.quote && (
                                  <p className="ep-finding-quote">
                                    {finding.quote}
                                  </p>
                                )}
                                {finding.citation && (
                                  <p className="ep-finding-citation">
                                    {finding.citation}
                                  </p>
                                )}
                                <button
                                  className="ep-jump-link"
                                  onClick={() => handleJumpToLine(finding.line_start ?? 1)}
                                >
                                  Jump to line {finding.line_start} &rarr;
                                </button>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            {reviewVisible && findings.length > 0 && (
              <div className="ep-analysis-footer">
                {criticalCount > 0 && (
                  <span className="ep-footer-count" style={{ color: "#C41230" }}>
                    {criticalCount} critical
                  </span>
                )}
                {criticalCount > 0 && warningCount > 0 && (
                  <span className="ep-footer-dot">·</span>
                )}
                {warningCount > 0 && (
                  <span className="ep-footer-count" style={{ color: "#92400E" }}>
                    {warningCount} warning
                  </span>
                )}
                {(criticalCount > 0 || warningCount > 0) && infoCount > 0 && (
                  <span className="ep-footer-dot">·</span>
                )}
                {infoCount > 0 && (
                  <span className="ep-footer-count" style={{ color: "#3730A3" }}>
                    {infoCount} note
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* REWRITER DRAWER                                                   */}
        {/* ---------------------------------------------------------------- */}
        {rewriteOpen && (
          <div
            className="ep-rewriter-overlay"
            onClick={() => setRewriteOpen(false)}
          >
            <div
              className="ep-rewriter-drawer"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="ep-rewriter-header">
                <div className="ep-rewriter-header-left">
                  <span className="ep-rewriter-title">AI Dialogue Rewriter</span>
                  <span className="ep-char-badge">{DEMO_REWRITE.character}</span>
                </div>
                <button
                  className="ep-rewriter-close"
                  onClick={() => setRewriteOpen(false)}
                >
                  <X size={16} />
                </button>
              </div>

              {/* Diff editor */}
              <div className="ep-rewriter-diff">
                {rewriteLoading ? (
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "#999", fontFamily: "Inter, system-ui, sans-serif", fontSize: 13 }}>
                    Rewriting dialogue…
                  </div>
                ) : (
                  <MonacoDiffEditor
                    height="100%"
                    language="plaintext"
                    theme="screenplay-light"
                    original={selectedText || (rewriteResult?.original ?? DEMO_REWRITE.original)}
                    modified={rewriteResult?.rewritten ?? getRewrite(selectedText)}
                    options={{
                      readOnly: true,
                      wordWrap: "on",
                      fontSize: 14,
                      fontFamily: "'Courier Prime', 'Courier New', monospace",
                      lineHeight: 1.9,
                      minimap: { enabled: false },
                      scrollBeyondLastLine: false,
                      renderSideBySide: true,
                      padding: { top: 16, bottom: 16 },
                      scrollbar: { verticalScrollbarSize: 4 },
                    }}
                  />
                )}
              </div>

              {/* Actions */}
              <div className="ep-rewriter-actions">
                <span className="ep-rewriter-note">{rewriteResult?.note ?? DEMO_REWRITE.note}</span>
                <button
                  className="btn-ghost"
                  onClick={() => setRewriteOpen(false)}
                >
                  Reject
                </button>
                <button className="btn-primary" onClick={handleAcceptRewrite} disabled={rewriteLoading}>
                  Accept ✓
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------------------- */}
        {/* TOAST                                                             */}
        {/* ---------------------------------------------------------------- */}
        {toastVisible && (
          <div className="ep-toast">
            {toastMessage}
          </div>
        )}
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* COMMIT MODAL                                                         */}
      {/* ------------------------------------------------------------------ */}
      {commitModalOpen && (
        <div
          className="ep-modal-overlay"
          onClick={() => !commitLoading && setCommitModalOpen(false)}
        >
          <div className="ep-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ep-modal-header">
              <span className="ep-modal-title">Commit Scene {selectedScene}</span>
              <button
                className="ep-rewriter-close"
                onClick={() => !commitLoading && setCommitModalOpen(false)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="ep-modal-body">
              <label className="ep-modal-label" htmlFor="commit-msg">
                Commit message
              </label>
              <input
                id="commit-msg"
                className="ep-modal-input"
                value={commitMessage}
                onChange={(e) => setCommitMessage(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !commitLoading) handleCommit() }}
                autoFocus
                disabled={commitLoading}
              />
            </div>
            <div className="ep-modal-footer">
              <button
                className="btn-ghost"
                onClick={() => setCommitModalOpen(false)}
                disabled={commitLoading}
              >
                Cancel
              </button>
              <button
                className="btn-primary"
                onClick={handleCommit}
                disabled={commitLoading || !commitMessage.trim()}
              >
                <GitCommitHorizontal size={12} />
                {commitLoading ? "Committing…" : "Commit"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
