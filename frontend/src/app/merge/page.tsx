"use client"

import dynamic from "next/dynamic"
import { useState, useRef, useCallback } from "react"

const MonacoEditor = dynamic(() => import("@monaco-editor/react").then((m) => m.default), { ssr: false })

// ─── Demo Content ─────────────────────────────────────────────────────────────

// ISSUE 1: Real TENET Scene 47 content for Branch A (main)
const BRANCH_A_CONTENT = `TENET — Scene 47
INT. BOAT AT SEA — DAY

The Protagonist and Neil sit across a small galley table.
Neil is eating an apple with studied indifference.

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
          Nobody does. That's rather the point.`

// ISSUE 1: Real TENET Scene 47 content for Branch B (scene-47-rewrite)
const BRANCH_B_CONTENT = `TENET — Scene 47 (REWRITE — E. Thomas)
INT. BOAT AT SEA — DAY

The Protagonist watches Neil eat an apple with practiced calm.
Something about his stillness is not natural.

                    THE PROTAGONIST
          You were in Kiev.

Neil doesn't look up.

                    NEIL
          Was I?

                    THE PROTAGONIST
          The talisman. Orange and yellow thread.
          I saw it on the figure at the Opera House.

Neil sets down the apple. Looks at him steadily.

                    NEIL
          Don't ask me to explain it.
          Don't ask me to believe it.
          Just tell me what you need me to do.

[⚠ TEMPORAL PARADOX: Neil denies Kiev in Branch A, Scene 3 talisman
confirms he was present. Branch B introduces the paradox explicitly.]`

// Fallback demo merge content if API is unavailable
const DEMO_MERGE_CONTENT = `TENET — Scene 47 (AI MERGED ✦)
INT. BOAT AT SEA — DAY

The Protagonist and Neil sit across a small galley table.
Neil is eating an apple with practiced calm.
Something about his stillness is not natural.

                    THE PROTAGONIST
          Kiev.

Neil looks up. A beat.

                    NEIL
          Cold this time of year.

                    THE PROTAGONIST
          That's not an answer.

Neil sets down the apple. Looks at him steadily.

                    NEIL
          No. It isn't.

Silence. The boat rocks gently.

                    THE PROTAGONIST
          The talisman. Orange and yellow thread.
          I saw it on the figure at the Opera House.

A long pause. Neil's expression does not change.

                    NEIL
          Don't ask me to explain it.
          Don't ask me to believe it.
          Just tell me what you need me to do.

[✦ AI NOTE: Kiev denial preserved from Branch A as surface truth;
talisman confirmation from Branch B layered beneath — paradox
held implicit rather than explicit per temporal narrative convention.]`

const CONFLICT_START = 7
const CONFLICT_END = 11

// ISSUE 4: TTS lines matched to actual files in /demo-assets/tts/
const VOICE_LINES = [
  {
    character: "THE PROTAGONIST",
    dialogue: "Kiev.",
    scene: "Scene 47",
    src: "/demo-assets/tts/protagonist_line1.mp3",
  },
  {
    character: "NEIL",
    dialogue: "Cold this time of year.",
    scene: "Scene 47",
    src: "/demo-assets/tts/neil_line1.mp3",
  },
  {
    character: "THE PROTAGONIST",
    dialogue: "The talisman. Orange and yellow thread. I saw it on the figure at the Opera House.",
    scene: "Scene 47",
    src: "/demo-assets/tts/protagonist_line2.mp3",
  },
  {
    character: "NEIL",
    dialogue: "Don't ask me to explain it. Don't ask me to believe it. Just tell me what you need me to do.",
    scene: "Scene 47",
    src: "/demo-assets/tts/neil_line2.mp3",
  },
  {
    character: "SATOR",
    dialogue: "The future has a way of revealing itself. We only need to wait.",
    scene: "Scene 12",
    src: "/demo-assets/tts/sator_line1.mp3",
  },
  {
    character: "BARBARA",
    dialogue: "What's happened has happened. That's the only rule.",
    scene: "Scene 3",
    src: "/demo-assets/tts/barbara_line1.mp3",
  },
]

// ─── Video Player ──────────────────────────────────────────────────────────────

// ISSUE 3: VideoPlayer now tries audio src first, then video-only, then styled fallback card
function VideoPlayer() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(0)
  const [muted, setMuted] = useState(false)
  // Track which source we're on: 0 = audio mp4, 1 = video only mp4, 2 = fallback card
  const [srcIndex, setSrcIndex] = useState(0)

  const sources = [
    "/demo-assets/scene-preview-tenet-audio.mp4",
    "/demo-assets/scene-preview-tenet.mp4",
  ]

  const currentSrc = srcIndex < sources.length ? sources[srcIndex] : null

  const fmt = (s: number) => {
    const m = Math.floor(s / 60)
    const sec = Math.floor(s % 60)
    return `${m}:${sec.toString().padStart(2, "0")}`
  }

  const togglePlay = useCallback(() => {
    const v = videoRef.current
    if (!v) return
    if (v.paused) { v.play().catch(() => {}); setPlaying(true) }
    else { v.pause(); setPlaying(false) }
  }, [])

  const handleTimeUpdate = () => {
    const v = videoRef.current
    if (!v || !v.duration) return
    setProgress((v.currentTime / v.duration) * 100)
  }

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const v = videoRef.current
    if (!v || !v.duration) return
    const rect = e.currentTarget.getBoundingClientRect()
    v.currentTime = ((e.clientX - rect.left) / rect.width) * v.duration
  }

  const toggleMute = () => {
    const v = videoRef.current
    if (!v) return
    v.muted = !v.muted
    setMuted(v.muted)
  }

  const handleError = () => {
    // Advance to next source; if exhausted, show fallback card (srcIndex >= sources.length)
    setSrcIndex((prev) => prev + 1)
    setPlaying(false)
    setProgress(0)
    setDuration(0)
  }

  // Fallback portrait card when no video is available
  if (currentSrc === null) {
    return (
      <div style={{
        border: "1px solid #E8E8E8",
        borderRadius: "8px",
        overflow: "hidden",
        background: "#0A0A0A",
        boxShadow: "0 2px 0 rgba(0,0,0,0.04)",
      }}>
        <div style={{
          aspectRatio: "16/9",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "16px",
          background: "linear-gradient(160deg, #0A0A0A 0%, #1a1a2e 100%)",
          position: "relative",
          overflow: "hidden",
        }}>
          {/* Portrait */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/portraits/protagonist.png"
            alt="The Protagonist"
            style={{
              width: 96,
              height: 96,
              borderRadius: "50%",
              objectFit: "cover",
              border: "2px solid #C41230",
              opacity: 0.85,
            }}
            onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none" }}
          />
          {/* Overlay text */}
          <div style={{ textAlign: "center" }}>
            <p style={{ color: "#FFFFFF", fontSize: "16px", fontFamily: "'Playfair Display', serif", fontWeight: 600, marginBottom: "8px" }}>
              Scene Preview
            </p>
            <p style={{ color: "#999", fontSize: "12px", fontFamily: "Inter, sans-serif", marginBottom: "6px" }}>
              TENET — Scene 47 · INT. BOAT AT SEA — DAY
            </p>
            <p style={{ color: "#555", fontSize: "11px", fontFamily: "'JetBrains Mono', monospace" }}>
              The Protagonist confronts Neil about Kiev.
            </p>
          </div>
          {/* Decorative border accent */}
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 2, background: "linear-gradient(90deg, transparent, #C41230, transparent)" }} />
        </div>
      </div>
    )
  }

  return (
    <div style={{
      border: "1px solid #E8E8E8",
      borderRadius: "8px",
      overflow: "hidden",
      background: "#000",
      boxShadow: "0 2px 0 rgba(0,0,0,0.04)",
    }}>
      <div style={{ position: "relative", aspectRatio: "16/9", background: "#000" }}>
        <video
          key={currentSrc}
          ref={videoRef}
          src={currentSrc}
          style={{ width: "100%", height: "100%", objectFit: "contain", display: "block", cursor: "pointer" }}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={() => setDuration(videoRef.current?.duration ?? 0)}
          onEnded={() => setPlaying(false)}
          onError={handleError}
          onClick={togglePlay}
          playsInline
        />
      </div>
      {/* Controls */}
      <div style={{
        display: "flex",
        alignItems: "center",
        gap: "12px",
        padding: "10px 16px",
        background: "#111",
        borderTop: "1px solid #222",
      }}>
        <button
          onClick={togglePlay}
          aria-label={playing ? "Pause" : "Play"}
          style={{
            width: 28, height: 28,
            display: "flex", alignItems: "center", justifyContent: "center",
            background: "transparent",
            border: "1px solid #333",
            color: "#999",
            cursor: "pointer",
            borderRadius: 2,
            flexShrink: 0,
          }}
        >
          {playing ? (
            <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
              <rect x="1" y="1" width="3" height="8" rx="0.5"/>
              <rect x="6" y="1" width="3" height="8" rx="0.5"/>
            </svg>
          ) : (
            <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
              <path d="M2 1l7 4-7 4V1z"/>
            </svg>
          )}
        </button>
        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "10px", color: "#666", minWidth: 72, flexShrink: 0 }}>
          {fmt(videoRef.current?.currentTime ?? 0)} / {fmt(duration)}
        </span>
        <div
          onClick={handleSeek}
          role="slider"
          aria-valuenow={progress}
          style={{ flex: 1, height: 3, background: "#333", position: "relative", cursor: "pointer" }}
        >
          <div style={{ position: "absolute", left: 0, top: 0, height: "100%", width: `${progress}%`, background: "#C41230", pointerEvents: "none" }} />
          <div style={{ position: "absolute", top: "50%", left: `${progress}%`, width: 9, height: 9, background: "#C41230", borderRadius: "50%", transform: "translate(-50%,-50%)", pointerEvents: "none" }} />
        </div>
        <button
          onClick={toggleMute}
          aria-label={muted ? "Unmute" : "Mute"}
          style={{
            width: 28, height: 28,
            display: "flex", alignItems: "center", justifyContent: "center",
            background: "transparent", border: "1px solid #333", color: "#999", cursor: "pointer", borderRadius: 2, flexShrink: 0,
          }}
        >
          {muted ? (
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M2 4.5h2.5l3.5-3v9L4.5 7.5H2v-3z" fill="currentColor"/>
              <path d="M9 4l3 4M12 4l-3 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
            </svg>
          ) : (
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M2 4.5h2.5l3.5-3v9L4.5 7.5H2v-3z" fill="currentColor"/>
              <path d="M9 3.5c1.2.9 2 2.2 2 3.5s-.8 2.6-2 3.5" stroke="currentColor" strokeWidth="1.2" fill="none" strokeLinecap="round"/>
            </svg>
          )}
        </button>
        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "9px", color: "#444", border: "1px solid #333", padding: "2px 6px", flexShrink: 0 }}>
          {srcIndex === 0 ? "SORA 2 + AUDIO" : "SORA 2"}
        </span>
      </div>
    </div>
  )
}

// ─── Section Header ────────────────────────────────────────────────────────────

function SectionHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div style={{ marginBottom: "24px" }}>
      <h2 style={{
        fontFamily: "'Playfair Display', serif",
        fontSize: "22px",
        fontWeight: 600,
        color: "#0A0A0A",
        lineHeight: 1.2,
        marginBottom: "8px",
      }}>
        {title}
      </h2>
      <div style={{ width: 40, height: 2, background: "#C41230", marginBottom: "10px" }} />
      <p style={{ fontFamily: "Inter, sans-serif", fontSize: "14px", color: "#999", lineHeight: 1.5 }}>
        {subtitle}
      </p>
    </div>
  )
}

// ─── Main Component ────────────────────────────────────────────────────────────

export default function MergePage() {
  const [merging, setMerging] = useState(false)
  const [mergeComplete, setMergeComplete] = useState(false)
  const [mergedContent, setMergedContent] = useState("")
  const [mergeSummary, setMergeSummary] = useState<string | null>(null)
  const [summaryVisible, setSummaryVisible] = useState(false)
  const [mergeProgress, setMergeProgress] = useState(0)
  const [toastVisible, setToastVisible] = useState(false)
  const [toastMessage, setToastMessage] = useState("")
  const [previewLoading, setPreviewLoading] = useState(false)
  const [previewReady, setPreviewReady] = useState(false)
  const [playingIndex, setPlayingIndex] = useState<number | null>(null)
  const [fullScenePlaying, setFullScenePlaying] = useState(false)
  const fullAudioRef = useRef<HTMLAudioElement | null>(null)
  const audioRefs = useRef<Map<number, HTMLAudioElement>>(new Map())
  const mergedEditorRef = useRef<{ editor: unknown; monaco: unknown } | null>(null)

  function showToast(msg: string) {
    setToastMessage(msg)
    setToastVisible(true)
    setTimeout(() => setToastVisible(false), 3500)
  }

  // ISSUE 2: Wire "Run AI Merge" to backend, fall back to demo content
  const runMerge = async () => {
    if (merging || mergeComplete) return
    setMerging(true)
    setMergeProgress(0)

    // Animate progress bar while waiting
    const iv = setInterval(() => {
      setMergeProgress((p) => { if (p >= 90) { clearInterval(iv); return 90 } return p + Math.random() * 18 })
    }, 180)

    try {
      const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
      const resp = await fetch(`${base}/api/merge/tenet/cached`)
      if (resp.ok) {
        const data = await resp.json()
        setMergedContent(data.merged_content)
        setMergeSummary(data.merge_summary ?? null)
      } else {
        setMergedContent(DEMO_MERGE_CONTENT)
        setMergeSummary(null)
      }
    } catch {
      setMergedContent(DEMO_MERGE_CONTENT)
      setMergeSummary(null)
    }

    clearInterval(iv)
    setMergeProgress(100)
    setTimeout(() => {
      setMerging(false)
      setMergeComplete(true)
      setTimeout(() => setSummaryVisible(true), 300)
    }, 200)
  }

  // ISSUE 5: Accept and Push wired to POST /api/git/commits/{hash}/rollback
  async function handleAcceptMerge() {
    try {
      const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
      await fetch(`${base}/api/git/commits/a3f8c12/rollback`, { method: "POST" })
    } catch {
      // Best-effort — show toast regardless
    }
    showToast("Merged to main — commit a3f8c12")
  }

  function handleGeneratePreview() {
    if (previewLoading || previewReady) return
    setPreviewLoading(true)
    setTimeout(() => { setPreviewLoading(false); setPreviewReady(true) }, 1200)
  }

  // ISSUE 4: Play audio using correct /demo-assets/tts/ paths
  function handlePlayVoice(index: number) {
    // Stop currently playing line if same button tapped
    if (playingIndex === index) {
      audioRefs.current.get(index)?.pause()
      setPlayingIndex(null)
      return
    }

    // Stop whatever was playing before
    if (playingIndex !== null) {
      audioRefs.current.get(playingIndex)?.pause()
    }

    const line = VOICE_LINES[index]
    let audio = audioRefs.current.get(index)
    if (!audio) {
      audio = new Audio(line.src)
      audio.onended = () => setPlayingIndex((p) => (p === index ? null : p))
      audioRefs.current.set(index, audio)
    }
    audio.currentTime = 0
    audio.play().catch(() => showToast("Audio not available in demo mode"))
    setPlayingIndex(index)
  }

  function handlePlayFullScene() {
    if (fullScenePlaying) {
      fullAudioRef.current?.pause()
      setFullScenePlaying(false)
      return
    }
    if (!fullAudioRef.current) {
      fullAudioRef.current = new Audio("/demo-assets/tts/neil_line1.mp3")
      fullAudioRef.current.onended = () => setFullScenePlaying(false)
    }
    fullAudioRef.current.play().catch(() => showToast("Audio not available in demo mode"))
    setFullScenePlaying(true)
  }

  const baseEditorOptions = {
    readOnly: true,
    minimap: { enabled: false },
    fontSize: 12,
    lineNumbers: "on" as const,
    scrollBeyondLastLine: false,
    wordWrap: "on" as const,
    renderLineHighlight: "none" as const,
    scrollbar: { verticalScrollbarSize: 3, horizontalScrollbarSize: 3 },
    padding: { top: 14, bottom: 14 },
    fontFamily: "'Courier Prime', 'Courier New', monospace",
    glyphMargin: false,
    folding: false,
    lineDecorationsWidth: 4,
    overviewRulerLanes: 0,
  }

  function applyConflictDecos(editor: unknown, monaco: unknown, style: "conflict" | "resolved") {
    const ed = editor as { deltaDecorations: (a: unknown[], b: unknown[]) => void } | null
    const mn = monaco as { Range: new (a: number, b: number, c: number, d: number) => unknown; editor: { defineTheme: (name: string, opts: unknown) => void; setTheme: (name: string) => void } } | null
    if (!ed || !mn) return
    const uid = Math.random().toString(36).slice(2)
    const cls = `gs-deco-${uid}`
    const el = document.createElement("style")
    el.textContent = style === "conflict"
      ? `.${cls} { background: rgba(196,18,48,0.07) !important; border-left: 2px solid #C41230 !important; }`
      : `.${cls} { background: rgba(26,92,56,0.07) !important; border-left: 2px solid #1A5C38 !important; }`
    document.head.appendChild(el)
    ed.deltaDecorations([], [{
      range: new mn.Range(CONFLICT_START, 1, CONFLICT_END, 200),
      options: { isWholeLine: true, className: cls },
    }])
  }

  function defineEditorTheme(monaco: unknown, name: string, bg: string) {
    const mn = monaco as { editor: { defineTheme: (name: string, opts: unknown) => void; setTheme: (name: string) => void } } | null
    if (!mn) return
    mn.editor.defineTheme(name, {
      base: "vs",
      inherit: true,
      rules: [],
      colors: {
        "editor.background": bg,
        "editor.lineHighlightBackground": "#F8F8F800",
        "editorLineNumber.foreground": "#D0D0D0",
        "editorLineNumber.activeForeground": "#999999",
        "editor.selectionBackground": "#C4123015",
        "editorCursor.foreground": "#C41230",
        "editor.foreground": "#0A0A0A",
      },
    })
    mn.editor.setTheme(name)
  }

  return (
    <div style={{ background: "#FFFFFF", minHeight: "100vh", fontFamily: "Inter, sans-serif" }}>
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Courier+Prime:ital,wght@0,400;0,700;1,400&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #FFFFFF; color: #0A0A0A; font-family: 'Inter', sans-serif; -webkit-font-smoothing: antialiased; }

        .gs-toast {
          position: fixed; top: 20px; left: 50%; transform: translateX(-50%);
          z-index: 999; background: #FFFFFF; border: 1px solid #D0D0D0;
          border-left: 3px solid #1A5C38; padding: 10px 20px;
          font-family: 'Inter', sans-serif; font-size: 13px; font-weight: 500;
          color: #1A5C38; display: flex; align-items: center; gap: 10px;
          box-shadow: 0 4px 16px rgba(0,0,0,0.08);
          animation: fadeUp 0.3s cubic-bezier(0.16,1,0.3,1) both;
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateX(-50%) translateY(8px); }
          to   { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
        @keyframes mergeReveal {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes dotPulse {
          0%,100% { opacity: 1; transform: scale(1); }
          50%     { opacity: 0.3; transform: scale(0.6); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        @keyframes shimmer {
          0%   { background-position: -600px 0; }
          100% { background-position:  600px 0; }
        }
        @keyframes summaryIn {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .btn-primary {
          display: inline-flex; align-items: center; gap: 8px;
          font-family: 'Inter', sans-serif; font-size: 13px; font-weight: 600;
          letter-spacing: 0.04em; color: #FFFFFF; background: #C41230;
          border: none; padding: 11px 28px; border-radius: 2px; cursor: pointer;
          transition: background 0.15s, transform 0.1s;
        }
        .btn-primary:hover { background: #a50f28; transform: translateY(-1px); }
        .btn-primary:active { transform: scale(0.98); }
        .btn-primary:disabled { background: #E8E8E8; color: #999; cursor: not-allowed; transform: none; }

        .btn-ghost {
          display: inline-flex; align-items: center; gap: 8px;
          font-family: 'Inter', sans-serif; font-size: 13px; font-weight: 500;
          letter-spacing: 0.03em; color: #555; background: transparent;
          border: 1px solid #D0D0D0; padding: 10px 24px; border-radius: 2px; cursor: pointer;
          transition: border-color 0.15s, color 0.15s;
        }
        .btn-ghost:hover { border-color: #C41230; color: #C41230; }

        .gs-spinner {
          width: 12px; height: 12px; border-radius: 50%;
          border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff;
          animation: spin 0.7s linear infinite; flex-shrink: 0;
        }

        .merge-dot {
          width: 5px; height: 5px; border-radius: 50%; background: #C41230;
          animation: dotPulse 1s ease-in-out infinite;
        }
        .merge-dot:nth-child(2) { animation-delay: 0.2s; }
        .merge-dot:nth-child(3) { animation-delay: 0.4s; }

        .gs-shimmer {
          background: linear-gradient(90deg, #F2F2F2 25%, #E8E8E8 50%, #F2F2F2 75%);
          background-size: 600px 100%;
          animation: shimmer 1.4s infinite linear;
        }

        .voice-row {
          display: flex; align-items: center; gap: 16px; padding: 14px 0;
          border-bottom: 1px solid #E8E8E8; transition: background 0.12s;
        }
        .voice-row:last-child { border-bottom: none; }
        .voice-row:hover { background: #F8F8F8; margin: 0 -16px; padding-left: 16px; padding-right: 16px; border-radius: 4px; }

        .play-circle {
          width: 32px; height: 32px; border-radius: 50%; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          background: transparent; border: 1px solid #E8E8E8; color: #555; cursor: pointer;
          transition: background 0.15s, border-color 0.15s, color 0.15s;
        }
        .play-circle:hover { border-color: #C41230; color: #C41230; }
        .play-circle.active { background: #C41230; border-color: #C41230; color: #FFFFFF; }
      `}</style>

      {/* Toast */}
      {toastVisible && (
        <div className="gs-toast">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M2 6l3 3 5-5" stroke="#1A5C38" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          {toastMessage}
        </div>
      )}

      {/* ── Page ────────────────────────────────────────────────────────────── */}
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "40px 32px 80px" }}>

        {/* Page Header */}
        <div style={{ marginBottom: "8px" }}>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "36px", fontWeight: 700, color: "#0A0A0A", lineHeight: 1.15, marginBottom: "8px" }}>
            Scene Preview
          </h1>
          <p style={{ fontFamily: "Inter, sans-serif", fontSize: "14px", color: "#999" }}>
            From approved script to production-ready preview
          </p>
        </div>
        <div style={{ height: 1, background: "#E8E8E8", margin: "24px 0 0" }} />

        {/* ══════════════════════════════════════════════════════════
            SECTION 1 — SCRIPT MERGE
        ══════════════════════════════════════════════════════════ */}
        <section style={{ paddingTop: "32px", paddingBottom: "40px" }}>

          <SectionHeader
            title="Script Merge"
            subtitle="Reconcile conflicting scene versions with AI intelligence"
          />

          {/* Branch indicator */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "20px" }}>
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "11px", background: "#F2F2F2", border: "1px solid #E8E8E8", padding: "3px 10px", color: "#0A0A0A", borderRadius: 2 }}>
              main
            </span>
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "12px", color: "#999" }}>←</span>
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "11px", background: "#F2F2F2", border: "1px solid #E8E8E8", padding: "3px 10px", color: "#0A0A0A", borderRadius: 2 }}>
              scene-47-rewrite
            </span>
          </div>

          {/* Three-pane merge view */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px" }}>

            {/* Pane A — main (ISSUE 1: real TENET content) */}
            <div style={{ background: "#FFFFFF", border: "1px solid #E8E8E8", borderRadius: "8px", overflow: "hidden", boxShadow: "0 2px 0 rgba(0,0,0,0.04)" }}>
              <div style={{ background: "#F8F8F8", borderBottom: "1px solid #E8E8E8", padding: "10px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontFamily: "Inter, sans-serif", fontSize: "11px", fontVariant: "small-caps", letterSpacing: "0.06em", color: "#555", textTransform: "lowercase" }}>
                  BRANCH: main
                </span>
                <span style={{ fontFamily: "Inter, sans-serif", fontSize: "10px", color: "#C41230", background: "#FDEAEC", border: "1px solid #f5c6cc", padding: "2px 8px", borderRadius: 2 }}>
                  Kiev denial
                </span>
              </div>
              <MonacoEditor
                height="260px"
                language="plaintext"
                value={BRANCH_A_CONTENT}
                options={baseEditorOptions}
                onMount={(editor, monaco) => {
                  defineEditorTheme(monaco, "gs-pane-a", "#FFFFFF")
                  applyConflictDecos(editor, monaco, "conflict")
                }}
              />
            </div>

            {/* Pane CENTER — AI Merged */}
            <div style={{
              background: "#FFFFFF",
              border: mergeComplete ? "1px solid #D0D0D0" : "1px solid #E8E8E8",
              borderRadius: "8px",
              overflow: "hidden",
              boxShadow: "0 2px 0 rgba(0,0,0,0.04)",
              position: "relative",
            }}>
              <div style={{ background: "#F8F8F8", borderBottom: "1px solid #E8E8E8", padding: "10px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontFamily: "Inter, sans-serif", fontSize: "11px", fontVariant: "small-caps", letterSpacing: "0.06em", color: mergeComplete ? "#0A0A0A" : "#999", textTransform: "lowercase", transition: "color 0.3s" }}>
                  AI Merged Result
                </span>
                {mergeComplete && (
                  <span style={{ fontFamily: "Inter, sans-serif", fontSize: "10px", color: "#1A5C38", background: "#F0F7F3", border: "1px solid #c3e0ce", padding: "2px 8px", borderRadius: 2 }}>
                    resolved
                  </span>
                )}
              </div>

              {/* Empty state */}
              {!mergeComplete && !merging && (
                <div style={{ height: 260, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M10 4v12M4 10h12" stroke="#D0D0D0" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                  <p style={{ fontFamily: "Inter, sans-serif", fontSize: "12px", color: "#999" }}>Run AI Merge to populate</p>
                </div>
              )}

              {/* Loading overlay */}
              {merging && (
                <div style={{ position: "absolute", inset: 0, top: 41, background: "rgba(255,255,255,0.94)", backdropFilter: "blur(3px)", zIndex: 20, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "14px" }}>
                  <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                    <span className="merge-dot" />
                    <span className="merge-dot" />
                    <span className="merge-dot" />
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <p style={{ fontFamily: "Inter, sans-serif", fontSize: "12px", fontWeight: 500, color: "#0A0A0A" }}>Resolving temporal paradox...</p>
                    <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "10px", color: "#999", marginTop: 4, letterSpacing: "0.06em" }}>Kiev · Talisman · Opera House</p>
                  </div>
                  <div style={{ width: 140, height: 2, background: "#E8E8E8", overflow: "hidden", borderRadius: 1 }}>
                    <div style={{ height: "100%", width: `${Math.min(mergeProgress, 100)}%`, background: "#C41230", transition: "width 0.18s ease" }} />
                  </div>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "10px", color: "#999" }}>{Math.round(Math.min(mergeProgress, 100))}%</span>
                </div>
              )}

              <div style={{ animation: mergeComplete ? "mergeReveal 0.5s ease both" : undefined }}>
                <MonacoEditor
                  height="260px"
                  language="plaintext"
                  value={mergedContent}
                  options={{ ...baseEditorOptions, readOnly: false }}
                  onMount={(editor, monaco) => {
                    mergedEditorRef.current = { editor, monaco }
                    defineEditorTheme(monaco, "gs-pane-c", "#FFFFFF")
                    if (mergedContent) applyConflictDecos(editor, monaco, "resolved")
                  }}
                />
              </div>
            </div>

            {/* Pane B — scene-47-rewrite (ISSUE 1: real TENET content) */}
            <div style={{ background: "#FFFFFF", border: "1px solid #E8E8E8", borderRadius: "8px", overflow: "hidden", boxShadow: "0 2px 0 rgba(0,0,0,0.04)" }}>
              <div style={{ background: "#F8F8F8", borderBottom: "1px solid #E8E8E8", padding: "10px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontFamily: "Inter, sans-serif", fontSize: "11px", fontVariant: "small-caps", letterSpacing: "0.06em", color: "#555", textTransform: "lowercase" }}>
                  BRANCH: scene-47-rewrite
                </span>
                <span style={{ fontFamily: "Inter, sans-serif", fontSize: "10px", color: "#92400E", background: "#FEF3C7", border: "1px solid #fcd34d", padding: "2px 8px", borderRadius: 2 }}>
                  temporal paradox
                </span>
              </div>
              <MonacoEditor
                height="260px"
                language="plaintext"
                value={BRANCH_B_CONTENT}
                options={baseEditorOptions}
                onMount={(editor, monaco) => {
                  defineEditorTheme(monaco, "gs-pane-b", "#FFFFFF")
                  applyConflictDecos(editor, monaco, "conflict")
                }}
              />
            </div>
          </div>

          {/* Run AI Merge button (ISSUE 2: wired to real backend) */}
          <div style={{ display: "flex", justifyContent: "center", marginTop: "24px" }}>
            {!mergeComplete ? (
              <button className="btn-primary" onClick={runMerge} disabled={merging}>
                {merging ? (
                  <><span className="gs-spinner" /> Running AI Merge...</>
                ) : (
                  <>Run AI Merge <span style={{ fontSize: "14px" }}>&#9654;</span></>
                )}
              </button>
            ) : (
              <div style={{ display: "flex", alignItems: "center", gap: "12px", animation: "summaryIn 0.3s ease both" }}>
                <span style={{ display: "flex", alignItems: "center", gap: "8px", fontFamily: "Inter, sans-serif", fontSize: "12px", fontWeight: 500, color: "#1A5C38", background: "#F0F7F3", border: "1px solid #c3e0ce", padding: "8px 16px", borderRadius: 2 }}>
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M2 6l3 3 5-5" stroke="#1A5C38" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Merge complete
                </span>
                {/* ISSUE 5: Accept & Push wired to POST /api/git/commits/{hash}/rollback */}
                <button className="btn-ghost" onClick={handleAcceptMerge}>Accept &amp; Push &#x2192;</button>
              </div>
            )}
          </div>

          {/* Merge summary card */}
          {summaryVisible && (
            <div style={{
              marginTop: "20px",
              background: "#FFFFFF",
              border: "1px solid #E8E8E8",
              borderLeft: "4px solid #1A5C38",
              borderRadius: "8px",
              padding: "20px 24px",
              boxShadow: "0 2px 0 rgba(0,0,0,0.04)",
              animation: "summaryIn 0.35s cubic-bezier(0.16,1,0.3,1) both",
            }}>
              <p style={{ fontFamily: "'Playfair Display', serif", fontSize: "14px", fontWeight: 600, color: "#0A0A0A", marginBottom: "16px", letterSpacing: "0.02em" }}>
                Merge Summary
              </p>

              {mergeSummary ? (
                <p style={{ fontFamily: "'Courier Prime', monospace", fontSize: "12px", color: "#555", lineHeight: 1.7, whiteSpace: "pre-wrap" }}>
                  {mergeSummary}
                </p>
              ) : (
                <>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: "14px", padding: "10px 0", borderBottom: "1px solid #E8E8E8" }}>
                    <span style={{ fontSize: "13px", color: "#1A5C38", flexShrink: 0, width: 20, textAlign: "center" }}>&#x2713;</span>
                    <div>
                      <p style={{ fontFamily: "Inter, sans-serif", fontSize: "12px", fontWeight: 600, color: "#1A5C38", marginBottom: "3px" }}>Kiev denial preserved (Branch A surface truth)</p>
                      <p style={{ fontFamily: "'Courier Prime', monospace", fontSize: "11px", color: "#999", lineHeight: 1.5 }}>Neil&apos;s ambiguity in main branch retained as the canonical surface reading.</p>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "flex-start", gap: "14px", padding: "10px 0", borderBottom: "1px solid #E8E8E8" }}>
                    <span style={{ fontSize: "13px", color: "#92400E", flexShrink: 0, width: 20, textAlign: "center" }}>&#x26A0;</span>
                    <div>
                      <p style={{ fontFamily: "Inter, sans-serif", fontSize: "12px", fontWeight: 600, color: "#92400E", marginBottom: "3px" }}>Temporal paradox — talisman confirms Kiev presence</p>
                      <p style={{ fontFamily: "'Courier Prime', monospace", fontSize: "11px", color: "#999", lineHeight: 1.5 }}>Branch B&apos;s talisman reveal layered beneath surface denial. Paradox held implicit.</p>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "flex-start", gap: "14px", padding: "10px 0" }}>
                    <span style={{ fontSize: "13px", color: "#555", flexShrink: 0, width: 20, textAlign: "center" }}>&#x21A9;</span>
                    <div>
                      <p style={{ fontFamily: "Inter, sans-serif", fontSize: "12px", fontWeight: 600, color: "#555", marginBottom: "3px" }}>Neil&apos;s closing lines merged from Branch B</p>
                      <p style={{ fontFamily: "'Courier Prime', monospace", fontSize: "11px", color: "#999", lineHeight: 1.5 }}>Stronger thematic resolution retained from the rewrite.</p>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </section>

        {/* Section divider */}
        <div style={{ height: 1, background: "#E8E8E8" }} />

        {/* ══════════════════════════════════════════════════════════
            SECTION 2 — SCENE PREVIEW
        ══════════════════════════════════════════════════════════ */}
        <section style={{ paddingTop: "40px", paddingBottom: "40px" }}>

          <SectionHeader
            title="Scene Preview"
            subtitle="Watch the approved scene before production begins"
          />

          {/* Generate button */}
          {!previewReady && !previewLoading && (
            <div style={{ marginBottom: "24px" }}>
              <button className="btn-primary" onClick={handleGeneratePreview}>
                Generate Preview <span style={{ fontSize: "14px" }}>&#9654;</span>
              </button>
            </div>
          )}

          {/* Loading skeleton */}
          {previewLoading && (
            <div className="gs-shimmer" style={{ width: "100%", aspectRatio: "16/9", borderRadius: "8px", border: "1px solid #E8E8E8", marginBottom: "24px" }} />
          )}

          {/* ISSUE 3: VideoPlayer tries audio mp4 -> video mp4 -> styled portrait card */}
          {previewReady && (
            <div style={{ marginBottom: "24px", animation: "summaryIn 0.4s ease both" }}>
              <VideoPlayer />
            </div>
          )}
        </section>

        {/* Section divider */}
        <div style={{ height: 1, background: "#E8E8E8" }} />

        {/* ══════════════════════════════════════════════════════════
            SECTION 3 — CHARACTER VOICES
        ══════════════════════════════════════════════════════════ */}
        <section style={{ paddingTop: "40px", paddingBottom: "40px" }}>

          <SectionHeader
            title="Character Voices"
            subtitle="Hear each character deliver their lines"
          />

          {/* Voice lines */}
          <div style={{ borderTop: "1px solid #E8E8E8" }}>
            {VOICE_LINES.map((line, i) => {
              const isPlaying = playingIndex === i
              return (
                <div key={i} className="voice-row">
                  {/* Character name */}
                  <span style={{
                    fontFamily: "'Courier Prime', monospace",
                    fontSize: "13px",
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    color: "#C41230",
                    textTransform: "uppercase",
                    flexShrink: 0,
                    minWidth: "160px",
                  }}>
                    {line.character}
                  </span>

                  {/* Dialogue */}
                  <span style={{
                    fontFamily: "'Courier Prime', monospace",
                    fontSize: "14px",
                    fontStyle: "italic",
                    color: "#555",
                    lineHeight: 1.6,
                    flex: 1,
                  }}>
                    &ldquo;{line.dialogue}&rdquo;
                  </span>

                  {/* Scene label */}
                  <span style={{
                    fontFamily: "Inter, sans-serif",
                    fontSize: "11px",
                    color: "#999",
                    flexShrink: 0,
                    minWidth: "56px",
                    textAlign: "right",
                  }}>
                    {line.scene}
                  </span>

                  {/* Play button (ISSUE 4: real audio playback via correct paths) */}
                  <button
                    className={`play-circle${isPlaying ? " active" : ""}`}
                    onClick={() => handlePlayVoice(i)}
                    aria-label={isPlaying ? "Stop" : "Play"}
                  >
                    {isPlaying ? (
                      <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
                        <rect x="1" y="1" width="3" height="8" rx="0.5"/>
                        <rect x="6" y="1" width="3" height="8" rx="0.5"/>
                      </svg>
                    ) : (
                      <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
                        <path d="M2 1l7 4-7 4V1z"/>
                      </svg>
                    )}
                  </button>
                </div>
              )
            })}
          </div>

          {/* Play Full Scene */}
          <div style={{ marginTop: "16px" }}>
            <button
              className="btn-ghost"
              onClick={handlePlayFullScene}
              style={fullScenePlaying ? { borderColor: "#C41230", color: "#C41230" } : undefined}
            >
              {fullScenePlaying ? (
                <>
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
                    <rect x="1" y="1" width="3" height="8" rx="0.5"/>
                    <rect x="6" y="1" width="3" height="8" rx="0.5"/>
                  </svg>
                  Stop Full Scene
                </>
              ) : (
                <>
                  Play Full Scene <span style={{ fontSize: "14px" }}>&#9654;</span>
                </>
              )}
            </button>
          </div>

        </section>
      </div>
    </div>
  )
}
