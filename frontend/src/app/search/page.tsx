"use client"

import { useState, useEffect, useRef, KeyboardEvent } from "react"
import Link from "next/link"
import { Loader2 } from "lucide-react"

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

const BACKEND = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface SceneResult {
  scene: number
  title: string
  similarity: number // 0–100
  excerpt: string    // plain text
}

interface BackendResult {
  episode_number: number
  chunk_text: string
  similarity: number
  script_id: string
}

// ---------------------------------------------------------------------------
// Demo data — TENET scenes (fallback, plain text)
// ---------------------------------------------------------------------------

const SCENE_3: SceneResult = {
  scene: 3,
  title: "Kiev Opera House",
  similarity: 94,
  excerpt:
    "The Protagonist sees, on the Figure's pack, a small talisman — a coin with a hole tied to a zip by orange and yellow thread. The Figure turns. Identity unknown. But the talisman does not lie.",
}

const SCENE_47: SceneResult = {
  scene: 47,
  title: "The Boat Scene",
  similarity: 88,
  excerpt:
    "Neil looks up. A beat. THE PROTAGONIST: Kiev. NEIL: Cold this time of year. Not an answer. The boat rocks gently. Silence carries the weight of a paradox neither man names aloud.",
}

const SCENE_89: SceneResult = {
  scene: 89,
  title: "Stalsk-12 Endgame",
  similarity: 81,
  excerpt:
    "The Protagonist finds the talisman on Neil's pack — orange and yellow thread. The confirmation he never wanted. You were there. In Kiev. At the beginning. NEIL: At the end. From my perspective.",
}

const SCENE_19: SceneResult = {
  scene: 19,
  title: "Inverted Entropy",
  similarity: 72,
  excerpt:
    "Barbara holds up a weapon. It flies INTO his hand. The bullet came out of the wall and into the gun. Not the bullet — its entropy was reversed. From our perspective, it moved backwards.",
}

const SCENE_31: SceneResult = {
  scene: 31,
  title: "The Algorithm",
  similarity: 91,
  excerpt:
    "Nine pieces. Scattered across time. IVES: If Sator assembles the algorithm it will allow someone in the future to invert entropy itself. THE PROTAGONIST: And the world ends. IVES: From the beginning.",
}

const SCENE_14: SceneResult = {
  scene: 14,
  title: "Freeport Interrogation",
  similarity: 79,
  excerpt:
    "PRIYA: A Temporal Pincer — two teams, one moving forward through time, one inverted. They communicate via temporal junction. The algorithm can only be assembled by the one who scattered it.",
}

const SCENE_62: SceneResult = {
  scene: 62,
  title: "Twilight World",
  similarity: 89,
  excerpt:
    "We are the Twilight World. We inhabit the space between heartbeats. NEIL: Everything is reversed from their vantage. We're moving backwards through their timeline, forward through ours.",
}

const SCENE_55: SceneResult = {
  scene: 55,
  title: "Temporal Junction",
  similarity: 76,
  excerpt:
    "Two teams, two directions. The Twilight World exists at the pivot point — neither forward nor backward. IVES: That's the only moment of clarity either side will ever have. A single exchange.",
}

// ---------------------------------------------------------------------------
// Query → results mapping (local fallback)
// ---------------------------------------------------------------------------

function getResults(query: string): SceneResult[] {
  const q = query.toLowerCase()
  if (q.includes("neil") || q.includes("kiev") || q.includes("talisman")) {
    return [SCENE_3, SCENE_47, SCENE_89, SCENE_19]
  }
  if (q.includes("algorithm")) {
    return [SCENE_31, SCENE_14, SCENE_47, SCENE_89]
  }
  if (q.includes("invert") || q.includes("entropy") || q.includes("backward")) {
    return [SCENE_19, SCENE_14, SCENE_3, SCENE_47]
  }
  if (q.includes("twilight")) {
    return [SCENE_62, SCENE_55, SCENE_47, SCENE_89]
  }
  return [SCENE_3, SCENE_47, SCENE_89, SCENE_19]
}

// ---------------------------------------------------------------------------
// Suggestion chips
// ---------------------------------------------------------------------------

const SUGGESTION_CHIPS = [
  "The Algorithm",
  "Kiev talisman",
  "Inverted entropy",
  "Twilight world",
]

const DEFAULT_QUERY = "neil kiev talisman"

// ---------------------------------------------------------------------------
// Helpers — term highlighting
// ---------------------------------------------------------------------------

function highlightTerms(text: string, query: string): React.ReactNode[] {
  if (!query.trim()) return [<span key="0">{text}</span>]

  const terms = query
    .trim()
    .split(/\s+/)
    .filter((t) => t.length > 2)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))

  if (terms.length === 0) return [<span key="0">{text}</span>]

  const pattern = new RegExp(`(${terms.join("|")})`, "gi")
  const parts = text.split(pattern)

  return parts.map((part, i) => {
    // Every odd index is a captured (matched) group
    if (i % 2 === 1) {
      return (
        <span
          key={i}
          style={{
            textDecoration: "underline",
            textDecorationColor: "#C41230",
            textUnderlineOffset: "2px",
            textDecorationThickness: "1.5px",
          }}
        >
          {part}
        </span>
      )
    }
    return <span key={i}>{part}</span>
  })
}

// ---------------------------------------------------------------------------
// Similarity pill + bar
// ---------------------------------------------------------------------------

function SimilarityBar({ score }: { score: number }) {
  return (
    <div style={{ width: "100%" }}>
      {/* Percentage pill */}
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "6px" }}>
        <span
          style={{
            display: "inline-block",
            padding: "2px 8px",
            background: "rgba(196,18,48,0.08)",
            border: "1px solid rgba(196,18,48,0.2)",
            borderRadius: "20px",
            fontSize: "11px",
            fontFamily: "'JetBrains Mono', 'Courier New', monospace",
            color: "#C41230",
            letterSpacing: "0.05em",
            fontWeight: 600,
            whiteSpace: "nowrap",
          }}
        >
          {score}%
        </span>
      </div>
      {/* Bar */}
      <div
        style={{
          height: "2px",
          background: "#F2F2F2",
          borderRadius: "1px",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${score}%`,
            background: "#C41230",
            transition: "width 0.6s cubic-bezier(0.16,1,0.3,1)",
          }}
        />
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Skeleton row — loading state
// ---------------------------------------------------------------------------

function SkeletonRow({ delay }: { delay: number }) {
  return (
    <div
      className="skeleton-pulse"
      style={{
        display: "flex",
        gap: "20px",
        padding: "20px 0",
        borderBottom: "1px solid #E8E8E8",
        animationDelay: `${delay}ms`,
      }}
    >
      <div style={{ width: "64px", flexShrink: 0 }}>
        <div style={{ height: "9px", width: "40px", background: "#F2F2F2", marginBottom: "6px" }} />
        <div style={{ height: "22px", width: "32px", background: "#F2F2F2" }} />
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "8px" }}>
        <div style={{ height: "16px", width: "42%", background: "#F2F2F2" }} />
        <div style={{ height: "12px", width: "92%", background: "#F8F8F8" }} />
        <div style={{ height: "12px", width: "68%", background: "#F8F8F8" }} />
      </div>
      <div style={{ width: "120px", flexShrink: 0, display: "flex", flexDirection: "column", gap: "6px", paddingTop: "4px" }}>
        <div style={{ height: "20px", width: "52px", background: "#F2F2F2", borderRadius: "20px", alignSelf: "flex-end" }} />
        <div style={{ height: "2px", width: "100%", background: "#F2F2F2" }} />
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Result row
// ---------------------------------------------------------------------------

function ResultRow({
  result,
  index,
  isTop,
  searchQuery,
}: {
  result: SceneResult
  index: number
  isTop: boolean
  searchQuery: string
}) {
  return (
    <div
      className="result-row"
      style={{
        display: "flex",
        gap: "20px",
        padding: "20px 0",
        borderBottom: "1px solid #E8E8E8",
        borderLeft: isTop ? "2px solid #C41230" : "2px solid transparent",
        paddingLeft: "16px",
        marginLeft: "-16px",
        background: isTop ? "rgba(196,18,48,0.015)" : "transparent",
        transition: "background 0.15s",
        animation: "fadeIn 0.3s ease both",
        animationDelay: `${index * 60}ms`,
        cursor: "default",
      }}
    >
      {/* Left: scene number */}
      <div
        style={{
          width: "60px",
          flexShrink: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          paddingTop: "2px",
        }}
      >
        <span
          style={{
            fontSize: "9px",
            fontFamily: "'Inter', system-ui, sans-serif",
            color: "#999999",
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            lineHeight: 1,
            marginBottom: "4px",
          }}
        >
          SCENE
        </span>
        <span
          style={{
            fontSize: "22px",
            fontFamily: "'JetBrains Mono', 'Courier New', monospace",
            fontWeight: 700,
            color: "#C41230",
            lineHeight: 1,
            letterSpacing: "-0.01em",
          }}
        >
          {result.scene}
        </span>
      </div>

      {/* Center: title + excerpt */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <h3
          style={{
            margin: "0 0 8px",
            fontSize: "16px",
            fontFamily: "'Playfair Display', Georgia, serif",
            fontWeight: 600,
            color: "#0A0A0A",
            lineHeight: 1.3,
          }}
        >
          {result.title}
        </h3>
        <p
          style={{
            margin: 0,
            fontSize: "14px",
            fontFamily: "'Inter', system-ui, sans-serif",
            color: "#555555",
            lineHeight: 1.65,
          }}
        >
          {highlightTerms(result.excerpt, searchQuery)}
        </p>
      </div>

      {/* Right: similarity pill + bar + view link */}
      <div
        style={{
          width: "116px",
          flexShrink: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "stretch",
          justifyContent: "space-between",
          gap: "14px",
        }}
      >
        <SimilarityBar score={result.similarity} />
        <Link
          href="/editor"
          className="view-link"
          style={{
            fontSize: "13px",
            fontFamily: "'Inter', system-ui, sans-serif",
            color: "#C41230",
            textDecoration: "none",
            letterSpacing: "0.01em",
            whiteSpace: "nowrap",
            textAlign: "right",
          }}
        >
          View in Editor →
        </Link>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Animated loading dots
// ---------------------------------------------------------------------------

function LoadingDots() {
  return (
    <span
      className="loading-dots"
      aria-hidden="true"
    />
  )
}

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------

export default function SearchPage() {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<SceneResult[]>([])
  const [loading, setLoading] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [activeQuery, setActiveQuery] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)

  // Pre-load default query on mount
  useEffect(() => {
    setQuery(DEFAULT_QUERY)
    runSearch(DEFAULT_QUERY)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function runSearch(q: string) {
    const trimmed = q.trim()
    if (!trimmed) return
    setLoading(true)
    setQuery(trimmed)
    setActiveQuery(trimmed)
    setHasSearched(true)
    try {
      const resp = await fetch(`${BACKEND}/api/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed }),
      })
      if (resp.ok) {
        const data = await resp.json()
        // data.results is [{episode_number, chunk_text, similarity, script_id}]
        setResults(
          (data.results as BackendResult[]).map((r) => ({
            scene: r.episode_number,
            title: `Scene ${r.episode_number}`,
            similarity: Math.round(r.similarity * 100),
            excerpt: r.chunk_text?.slice(0, 200) || "",
          }))
        )
      } else {
        // Backend returned error — use local fallback
        setResults(getResults(trimmed))
      }
    } catch {
      // Network error — use local fallback
      setResults(getResults(trimmed))
    }
    setLoading(false)
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") runSearch(query)
  }

  function handleChipClick(chip: string) {
    setQuery(chip)
    runSearch(chip)
    inputRef.current?.focus()
  }

  return (
    <>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.45; }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes dots {
          0%   { content: ''; }
          25%  { content: '.'; }
          50%  { content: '..'; }
          75%  { content: '...'; }
          100% { content: ''; }
        }
        .loading-dots::after {
          content: '';
          animation: dots 1.2s steps(4, end) infinite;
          display: inline-block;
          min-width: 1.5em;
          text-align: left;
        }
        .search-input:focus-within {
          border-color: #C41230 !important;
          border-width: 2px !important;
          box-shadow: 0 0 0 3px rgba(196,18,48,0.07) !important;
        }
        .chip-btn:hover {
          border-color: #C41230 !important;
          color: #C41230 !important;
        }
        .search-btn:hover:not(:disabled) {
          background: #A30E27 !important;
        }
        .result-row:hover {
          background: #F8F8F8 !important;
        }
        .view-link:hover {
          text-decoration: underline !important;
        }
        .skeleton-pulse {
          animation: pulse 1.5s ease-in-out infinite;
        }
      `}</style>

      <div
        style={{
          minHeight: "100vh",
          background: "#FFFFFF",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "48px 32px 96px",
        }}
      >
        {/* Content wrapper — 800px max */}
        <div style={{ width: "100%", maxWidth: "800px" }}>

          {/* ── Header ─────────────────────────────────────────────────────── */}
          <div style={{ marginBottom: "32px" }}>
            <h1
              style={{
                margin: "0 0 10px",
                fontSize: "42px",
                fontFamily: "'Playfair Display', Georgia, serif",
                fontWeight: 700,
                color: "#0A0A0A",
                letterSpacing: "-0.02em",
                lineHeight: 1.1,
              }}
            >
              Story Memory
            </h1>
            {/* Red accent underline — 40px wide */}
            <div
              style={{
                width: "40px",
                height: "2px",
                background: "#C41230",
                marginBottom: "14px",
              }}
            />
            <p
              style={{
                margin: 0,
                fontSize: "11px",
                fontFamily: "'Inter', system-ui, sans-serif",
                fontVariant: "small-caps",
                letterSpacing: "0.14em",
                color: "#999999",
                textTransform: "uppercase",
              }}
            >
              89 Scenes&nbsp;&nbsp;·&nbsp;&nbsp;Semantic Search&nbsp;&nbsp;·&nbsp;&nbsp;Tenet (2020)
            </p>
          </div>

          {/* ── Search area ─────────────────────────────────────────────────── */}
          <div
            style={{
              maxWidth: "672px",
              marginBottom: "40px",
            }}
          >
            {/* Input row */}
            <div
              className="search-input"
              style={{
                display: "flex",
                alignItems: "center",
                background: "#FFFFFF",
                border: "1px solid #D0D0D0",
                transition: "border-color 0.15s, border-width 0.15s, box-shadow 0.15s",
              }}
            >
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search across 89 scenes of TENET..."
                spellCheck={false}
                autoComplete="off"
                style={{
                  flex: 1,
                  background: "transparent",
                  border: "none",
                  outline: "none",
                  padding: "14px 16px",
                  fontSize: "14px",
                  fontFamily: "'Inter', system-ui, sans-serif",
                  color: "#0A0A0A",
                }}
              />

              {loading && (
                <Loader2
                  size={14}
                  color="#999999"
                  style={{
                    flexShrink: 0,
                    marginRight: "12px",
                    animation: "spin 0.7s linear infinite",
                  }}
                />
              )}

              <button
                onClick={() => runSearch(query)}
                disabled={!query.trim() || loading}
                className="search-btn"
                style={{
                  flexShrink: 0,
                  height: "48px",
                  padding: "0 24px",
                  background: !query.trim() || loading ? "#E8E8E8" : "#C41230",
                  border: "none",
                  color: !query.trim() || loading ? "#999999" : "#FFFFFF",
                  fontSize: "13px",
                  fontFamily: "'Inter', system-ui, sans-serif",
                  fontWeight: 600,
                  letterSpacing: "0.05em",
                  cursor: !query.trim() || loading ? "not-allowed" : "pointer",
                  transition: "background 0.15s",
                  textTransform: "uppercase",
                }}
              >
                Search
              </button>
            </div>

            {/* Suggestion chips */}
            <div
              style={{
                marginTop: "12px",
                display: "flex",
                flexWrap: "wrap",
                gap: "8px",
              }}
            >
              {SUGGESTION_CHIPS.map((chip) => (
                <button
                  key={chip}
                  onClick={() => handleChipClick(chip)}
                  className="chip-btn"
                  style={{
                    padding: "5px 14px",
                    border: "1px solid #E8E8E8",
                    background: "transparent",
                    color: "#555555",
                    fontSize: "12px",
                    fontFamily: "'Inter', system-ui, sans-serif",
                    letterSpacing: "0.02em",
                    cursor: "pointer",
                    transition: "border-color 0.15s, color 0.15s",
                  }}
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          {/* ── Results ─────────────────────────────────────────────────────── */}
          <div>
            {/* Inversion corridor Sora-2 clip — plays when results are showing */}
            {results.length > 0 && !loading && (
              <div style={{ marginBottom: 20, borderRadius: 8, overflow: "hidden", border: "1px solid #E8E8E8", position: "relative" }}>
                <video
                  src="/demo-assets/sora_inversion_corridor.mp4"
                  autoPlay
                  muted
                  loop
                  playsInline
                  style={{ width: "100%", display: "block", maxHeight: 140, objectFit: "cover", filter: "brightness(0.85) contrast(1.1)" }}
                />
                <div style={{
                  position: "absolute", bottom: 0, left: 0, right: 0,
                  padding: "6px 12px", background: "rgba(10,10,10,0.7)",
                  fontSize: 10, color: "#F0EDE8", fontFamily: "Inter",
                  letterSpacing: "0.15em", textTransform: "uppercase",
                }}>
                  Story Memory — {results.length} scenes retrieved across 89-scene corpus
                </div>
              </div>
            )}
            {loading ? (
              <div>
                {/* Loading state message */}
                <div
                  style={{
                    paddingBottom: "12px",
                    borderBottom: "1px solid #E8E8E8",
                    marginBottom: "0",
                  }}
                >
                  <span
                    style={{
                      fontSize: "11px",
                      fontFamily: "'Inter', system-ui, sans-serif",
                      fontVariant: "small-caps",
                      letterSpacing: "0.08em",
                      color: "#999999",
                      textTransform: "uppercase",
                    }}
                  >
                    Searching across 89 scenes<LoadingDots />
                  </span>
                </div>
                {Array.from({ length: 4 }).map((_, i) => (
                  <SkeletonRow key={i} delay={i * 80} />
                ))}
              </div>
            ) : results.length > 0 ? (
              <>
                {/* Meta row */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingBottom: "12px",
                    borderBottom: "1px solid #E8E8E8",
                    marginBottom: "0",
                  }}
                >
                  <span
                    style={{
                      fontSize: "11px",
                      fontFamily: "'Inter', system-ui, sans-serif",
                      fontVariant: "small-caps",
                      letterSpacing: "0.08em",
                      color: "#999999",
                      textTransform: "uppercase",
                    }}
                  >
                    Found {results.length} result{results.length !== 1 ? "s" : ""} in 89 scenes
                  </span>
                  <span
                    style={{
                      fontSize: "11px",
                      fontFamily: "'JetBrains Mono', 'Courier New', monospace",
                      color: "#999999",
                      letterSpacing: "0.04em",
                    }}
                  >
                    ranked by semantic similarity
                  </span>
                </div>

                {/* Result rows — padded to allow left-border to sit outside */}
                <div style={{ paddingLeft: "16px" }}>
                  {results.map((result, i) => (
                    <ResultRow
                      key={`${result.scene}-${i}`}
                      result={result}
                      index={i}
                      isTop={i === 0}
                      searchQuery={activeQuery}
                    />
                  ))}
                </div>

                <p
                  style={{
                    marginTop: "28px",
                    textAlign: "center",
                    fontSize: "10px",
                    fontFamily: "'Inter', system-ui, sans-serif",
                    fontVariant: "small-caps",
                    letterSpacing: "0.12em",
                    color: "#999999",
                    textTransform: "uppercase",
                  }}
                >
                  Powered by semantic embeddings across 89 scenes
                </p>
              </>
            ) : hasSearched ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "64px 0",
                  border: "1px solid #E8E8E8",
                  background: "#F8F8F8",
                }}
              >
                <p
                  style={{
                    margin: "0 0 6px",
                    fontSize: "16px",
                    fontFamily: "'Playfair Display', Georgia, serif",
                    color: "#555555",
                  }}
                >
                  No scenes found
                </p>
                <p
                  style={{
                    margin: 0,
                    fontSize: "13px",
                    fontFamily: "'Inter', system-ui, sans-serif",
                    color: "#999999",
                    letterSpacing: "0.02em",
                  }}
                >
                  Try a different query or one of the suggestions above
                </p>
              </div>
            ) : null}
          </div>

        </div>
      </div>
    </>
  )
}
