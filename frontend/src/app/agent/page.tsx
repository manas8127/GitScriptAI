"use client"

import { useEffect, useRef, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { CheckCircle } from "lucide-react"

// ─── Design Tokens ────────────────────────────────────────────────────────────

const C = {
  bg:            "#FFFFFF",
  bgSecondary:   "#F8F8F8",
  bgTertiary:    "#F2F2F2",
  border:        "#E8E8E8",
  borderStrong:  "#D0D0D0",
  accent:        "#C41230",
  accentDim:     "rgba(196,18,48,0.06)",
  accentLight:   "#FDEAEC",
  textPrimary:   "#0A0A0A",
  textSecondary: "#555555",
  textMuted:     "#999999",
  success:       "#1A5C38",
  warning:       "#92400E",
} as const

// ─── Types ────────────────────────────────────────────────────────────────────

type StepStatus = "pending" | "active" | "done"

interface AgentStep {
  index: number
  label: string
  status: StepStatus
  output?: string
}

interface OutputSection {
  index: number
  label: string
  text: string
}

// ─── Constants ────────────────────────────────────────────────────────────────

const INITIAL_STEPS: AgentStep[] = [
  { index: 0, label: "Analyzing Scene 47–53 script block",    status: "pending" },
  { index: 1, label: "Identifying principal cast requirements", status: "pending" },
  { index: 2, label: "Extracting location requirements",       status: "pending" },
  { index: 3, label: "Generating production budget estimate",  status: "pending" },
  { index: 4, label: "Scouting Oslo Freeport location",        status: "pending" },
  { index: 5, label: "Building shoot schedule for Scene 47-53 block", status: "pending" },
  { index: 6, label: "Drafting executive call sheet",          status: "pending" },
]

// Gantt: [label, startWeek (0-idx), spanWeeks, barBorderColor, barBg]
const GANTT_ROWS: [string, number, number, string, string][] = [
  ["Pre-Production",  0, 2, "#D0D0D0",             "#F2F2F2"                    ],
  ["Script Lock",     1, 1, "#D0D0D0",             "#F8F8F8"                    ],
  ["Location Scout",  2, 2, "#D0D0D0",             "#F2F2F2"                    ],
  ["Casting",         2, 2, "#D0D0D0",             "#F8F8F8"                    ],
  ["Crew Booking",    3, 1, "#D0D0D0",             "#F2F2F2"                    ],
  ["Equipment",       4, 1, "#D0D0D0",             "#F8F8F8"                    ],
  ["Shoot Days",      4, 2, "#C41230",             "#FDEAEC"                    ],
  ["Post Production", 6, 2, "#1A5C38",             "rgba(26,92,56,0.07)"        ],
]

const WEEKS = ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"]

const LOCATION_CARDS = [
  {
    name:     "Oslo Freeport",
    city:     "Oslo, Norway",
    ai_note:  "Industrial scale and restricted access create authentic spy-thriller tension without set dressing.",
    approved: true,
    image:    "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=600&q=80",
  },
  {
    name:     "Old Town Vaults",
    city:     "Tallinn, Estonia",
    ai_note:  "Dense medieval street grid delivers natural chokepoints ideal for chase and pursuit sequences.",
    approved: true,
    image:    "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80",
  },
  {
    name:     "Amalfi Coastline",
    city:     "Amalfi, Italy",
    ai_note:  "Dramatic cliffside approach angles make every yacht shot feel cinematic with minimal camera work.",
    approved: false,
    image:    "https://images.unsplash.com/photo-1533587851505-d119e13fa0d7?w=600&q=80",
  },
  {
    name:     "Gateway of India",
    city:     "Mumbai, India",
    ai_note:  "Dense urban backdrop grounds the Priya scenes in credible South Asian power-broker territory.",
    approved: false,
    image:    "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=600&q=80",
  },
]

// ─── Section Header ───────────────────────────────────────────────────────────

function SectionHeader({ title }: { title: string }) {
  return (
    <div style={{ marginBottom: 28 }}>
      <h2
        style={{
          fontFamily:    "var(--font-display, 'Playfair Display', serif)",
          fontSize:      22,
          fontWeight:    700,
          color:         C.textPrimary,
          margin:        0,
          marginBottom:  10,
          letterSpacing: "-0.01em",
        }}
      >
        {title}
      </h2>
      <div style={{ width: 40, height: 2, background: C.accent }} />
    </div>
  )
}

// ─── Step Icon ─────────────────────────────────────────────────────────────────

function StepIcon({ status }: { status: StepStatus }) {
  if (status === "done") {
    return (
      <div
        style={{
          width:           20,
          height:          20,
          borderRadius:    "50%",
          background:      C.accent,
          display:         "flex",
          alignItems:      "center",
          justifyContent:  "center",
          flexShrink:      0,
        }}
      >
        <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
          <path
            d="M1 4L3.5 6.5L9 1"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    )
  }
  if (status === "active") {
    return (
      <div
        style={{
          width:       20,
          height:      20,
          borderRadius:"50%",
          border:      `2px solid ${C.border}`,
          borderTop:   `2px solid ${C.accent}`,
          animation:   "spinRing 1s linear infinite",
          flexShrink:  0,
        }}
      />
    )
  }
  return (
    <div
      style={{
        width:        20,
        height:       20,
        borderRadius: "50%",
        border:       `1.5px solid ${C.borderStrong}`,
        background:   C.bg,
        flexShrink:   0,
      }}
    />
  )
}

// ─── Gantt Chart ───────────────────────────────────────────────────────────────

function GanttChart() {
  const totalWeeks = 8
  return (
    <div>
      <div style={{ display: "flex", marginLeft: 124, marginBottom: 8 }}>
        {WEEKS.map((w) => (
          <div
            key={w}
            style={{
              flex:          1,
              textAlign:     "center",
              fontFamily:    "var(--font-mono, 'JetBrains Mono', monospace)",
              fontSize:      10,
              fontWeight:    600,
              letterSpacing: "0.06em",
              color:         C.textMuted,
            }}
          >
            {w}
          </div>
        ))}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {GANTT_ROWS.map(([label, start, span, barColor, barBg]) => {
          const leftPct  = (start / totalWeeks) * 100
          const widthPct = (span  / totalWeeks) * 100
          return (
            <div key={label} style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span
                style={{
                  width:         112,
                  flexShrink:    0,
                  textAlign:     "right",
                  fontFamily:    "var(--font-inter, Inter, sans-serif)",
                  fontSize:      12,
                  color:         C.textSecondary,
                  overflow:      "hidden",
                  textOverflow:  "ellipsis",
                  whiteSpace:    "nowrap",
                }}
              >
                {label}
              </span>
              <div style={{ flex: 1, position: "relative" }}>
                <div
                  style={{
                    position: "absolute",
                    inset:    0,
                    display:  "flex",
                    zIndex:   0,
                  }}
                >
                  {WEEKS.map((w) => (
                    <div
                      key={w}
                      style={{ flex: 1, borderLeft: `1px solid ${C.border}` }}
                    />
                  ))}
                </div>

                <div
                  style={{
                    position:     "relative",
                    height:       22,
                    width:        "100%",
                    background:   C.bgTertiary,
                    borderRadius: 4,
                    zIndex:       1,
                    overflow:     "hidden",
                  }}
                >
                  <div
                    style={{
                      position:     "absolute",
                      top:          2,
                      height:       18,
                      left:         `${leftPct}%`,
                      width:        `${widthPct}%`,
                      background:   barBg,
                      borderLeft:   `3px solid ${barColor}`,
                      borderRadius: "0 4px 4px 0",
                      zIndex:       2,
                    }}
                  />
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── Location Card ─────────────────────────────────────────────────────────────

function LocationCard({
  name, city, ai_note, approved, image,
}: (typeof LOCATION_CARDS)[number]) {
  const [hovered, setHovered] = useState(false)
  return (
    <div
      style={{
        background:   C.bg,
        border:       `1px solid ${C.border}`,
        borderRadius: 8,
        overflow:     "hidden",
        boxShadow:    hovered
          ? "0 4px 16px rgba(0,0,0,0.10)"
          : "0 2px 4px rgba(0,0,0,0.04)",
        transform:    hovered ? "translateY(-2px)" : "none",
        transition:   "box-shadow 200ms ease, transform 200ms ease",
        cursor:       "default",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={{ position: "relative", aspectRatio: "16/9", overflow: "hidden" }}>
        <img
          src={image}
          alt={name}
          style={{
            width:      "100%",
            height:     "100%",
            objectFit:  "cover",
            display:    "block",
            transform:  hovered ? "scale(1.04)" : "scale(1)",
            transition: "transform 500ms ease",
          }}
          loading="lazy"
        />
      </div>

      <div style={{ padding: 16 }}>
        <p
          style={{
            fontFamily:   "var(--font-inter, Inter, sans-serif)",
            fontSize:     16,
            fontWeight:   700,
            color:        C.textPrimary,
            margin:       0,
            marginBottom: 3,
          }}
        >
          {name}
        </p>
        <p
          style={{
            fontFamily:   "var(--font-inter, Inter, sans-serif)",
            fontSize:     13,
            color:        C.textMuted,
            margin:       0,
            marginBottom: 10,
          }}
        >
          {city}
        </p>
        <p
          style={{
            fontFamily:   "var(--font-inter, Inter, sans-serif)",
            fontSize:     12,
            color:        C.textSecondary,
            margin:       0,
            marginBottom: 14,
            lineHeight:   1.5,
            fontStyle:    "italic",
          }}
        >
          {ai_note}
        </p>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end" }}>
          {approved ? (
            <span
              style={{
                display:       "inline-flex",
                alignItems:    "center",
                gap:           4,
                background:    "rgba(26,92,56,0.08)",
                border:        "1px solid rgba(26,92,56,0.22)",
                color:         C.success,
                fontSize:      11,
                fontWeight:    700,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                padding:       "3px 8px",
                borderRadius:  4,
                fontFamily:    "var(--font-inter, Inter, sans-serif)",
              }}
            >
              <CheckCircle size={10} />
              Approved
            </span>
          ) : (
            <span
              style={{
                background:    "rgba(146,64,14,0.08)",
                border:        "1px solid rgba(146,64,14,0.22)",
                color:         C.warning,
                fontSize:      11,
                fontWeight:    700,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                padding:       "3px 8px",
                borderRadius:  4,
                fontFamily:    "var(--font-inter, Inter, sans-serif)",
              }}
            >
              Pending Review
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Launch Button ─────────────────────────────────────────────────────────────

function LaunchButton({
  onClick,
  running,
  launched,
}: {
  onClick:  () => void
  running:  boolean
  launched: boolean
}) {
  const [hovered, setHovered] = useState(false)
  return (
    <button
      onClick={onClick}
      disabled={running}
      onMouseEnter={() => !running && setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display:       "inline-flex",
        alignItems:    "center",
        gap:           10,
        padding:       "14px 36px",
        background:    running ? C.bgTertiary : hovered ? "#A50F28" : C.accent,
        border:        "none",
        borderRadius:  6,
        color:         running ? C.textMuted : "#FFFFFF",
        cursor:        running ? "not-allowed" : "pointer",
        fontFamily:    "var(--font-inter, Inter, sans-serif)",
        fontSize:      15,
        fontWeight:    600,
        letterSpacing: "0.01em",
        transition:    "background 150ms ease",
      }}
    >
      {running ? (
        <>
          <span
            style={{
              width:        14,
              height:       14,
              borderRadius: "50%",
              border:       `2px solid ${C.borderStrong}`,
              borderTop:    `2px solid ${C.textMuted}`,
              animation:    "spinRing 1s linear infinite",
              display:      "inline-block",
              flexShrink:   0,
            }}
          />
          Running…
        </>
      ) : launched ? (
        "Re-run Agent ▸"
      ) : (
        "Launch Production Agent ▸"
      )}
    </button>
  )
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function AgentPage() {
  const [steps,         setSteps        ] = useState<AgentStep[]>(INITIAL_STEPS)
  const [sections,      setSections     ] = useState<OutputSection[]>([])
  const [running,       setRunning      ] = useState(false)
  const [launched,      setLaunched     ] = useState(false)
  const [cursorOn,      setCursorOn     ] = useState(false)
  const [toast,         setToast        ] = useState(false)

  const streamRef      = useRef<HTMLDivElement>(null)
  const eventSourceRef = useRef<EventSource | null>(null)

  // Auto-scroll live output panel
  useEffect(() => {
    if (streamRef.current) {
      streamRef.current.scrollTop = streamRef.current.scrollHeight
    }
  }, [sections])

  function handleRun() {
    if (running) return

    setSteps(INITIAL_STEPS.map((s) => ({ ...s, status: "pending", output: undefined })))
    setSections([])
    setRunning(true)
    setLaunched(true)
    setCursorOn(true)
    setToast(false)

    eventSourceRef.current?.close()
    const es = new EventSource(
      `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/agent/run`
    )
    eventSourceRef.current = es

    es.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)

        if (data.type === "step_start") {
          const idx: number = data.index
          // Mark this step active, previous steps become done
          setSteps((prev) =>
            prev.map((s) =>
              s.index === idx
                ? { ...s, status: "active", label: data.label ?? s.label }
                : s.index < idx
                ? { ...s, status: "done" }
                : s
            )
          )
          // Add a new output section for this step
          setSections((prev) => [
            ...prev,
            { index: idx, label: data.label ?? `Step ${idx + 1}`, text: "" },
          ])
        }

        if (data.type === "output_chunk") {
          const idx: number = data.index
          const chunk: string = data.chunk ?? ""
          setSections((prev) =>
            prev.map((sec) =>
              sec.index === idx ? { ...sec, text: sec.text + chunk } : sec
            )
          )
        }

        if (data.type === "step_done") {
          const idx: number = data.index
          setSteps((prev) =>
            prev.map((s) => (s.index === idx ? { ...s, status: "done", output: data.output } : s))
          )
        }

        if (data.type === "done") {
          // Mark any remaining steps done
          setSteps((prev) => prev.map((s) => ({ ...s, status: "done" })))
          setCursorOn(false)
          setRunning(false)
          setToast(true)
          es.close()
          setTimeout(() => setToast(false), 4500)
        }
      } catch {
        // Ignore parse errors from keep-alive pings
      }
    }

    es.onerror = () => {
      setCursorOn(false)
      setRunning(false)
      es.close()
    }
  }

  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.textPrimary }}>

      {/* ── Toast ── */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.22 }}
            style={{
              position:   "fixed",
              bottom:     28,
              right:      28,
              zIndex:     50,
              display:    "flex",
              alignItems: "center",
              gap:        12,
              background: C.bg,
              border:     `1px solid ${C.border}`,
              borderLeft: `4px solid ${C.success}`,
              padding:    "12px 20px",
              borderRadius: 6,
              boxShadow:  "0 4px 16px rgba(0,0,0,0.08)",
            }}
          >
            <CheckCircle size={15} color={C.success} />
            <span
              style={{
                fontFamily: "var(--font-inter, Inter, sans-serif)",
                fontSize:   13,
                fontWeight: 600,
                color:      C.success,
              }}
            >
              Production plan complete
            </span>
            <span style={{ color: C.textMuted }}>·</span>
            <span
              style={{
                fontFamily: "var(--font-inter, Inter, sans-serif)",
                fontSize:   13,
                color:      C.textSecondary,
              }}
            >
              Scene 47 is ready to shoot
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <div
        style={{
          maxWidth: 960,
          margin:   "0 auto",
          padding:  "40px 32px",
        }}
      >

        {/* ══════════════════════════════════════════════════════════════
            PAGE HEADER
        ══════════════════════════════════════════════════════════════ */}
        <div>
          <h1
            style={{
              fontFamily:    "var(--font-display, 'Playfair Display', serif)",
              fontSize:      36,
              fontWeight:    700,
              color:         C.textPrimary,
              margin:        0,
              marginBottom:  10,
              letterSpacing: "-0.01em",
            }}
          >
            Production Agent
          </h1>
          <p
            style={{
              fontFamily: "var(--font-inter, Inter, sans-serif)",
              fontSize:   14,
              color:      C.textMuted,
              margin:     0,
            }}
          >
            Automated production planning for Scene 47–53
          </p>
          <div style={{ marginTop: 24 }}>
            <LaunchButton onClick={handleRun} running={running} launched={launched} />
          </div>
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: C.border, marginTop: 32 }} />

        {/* ══════════════════════════════════════════════════════════════
            THREE-COLUMN LAYOUT: Pipeline | Live Output | Artifacts
        ══════════════════════════════════════════════════════════════ */}
        <div
          style={{
            display:             "grid",
            gridTemplateColumns: "220px 1fr 240px",
            gap:                 32,
            paddingTop:          32,
            alignItems:          "start",
          }}
        >

          {/* ── Column 1: Agent Pipeline ── */}
          <div>
            <SectionHeader title="Pipeline" />

            <div style={{ position: "relative" }}>
              <div
                style={{
                  position:   "absolute",
                  left:       21,
                  top:        22,
                  bottom:     18,
                  width:      1,
                  background: C.border,
                  zIndex:     0,
                }}
              />

              <div style={{ display: "flex", flexDirection: "column" }}>
                {steps.map((step) => (
                  <div
                    key={step.index}
                    style={{
                      position:   "relative",
                      display:    "flex",
                      alignItems: "flex-start",
                      gap:        12,
                      padding:    "8px 4px 8px 10px",
                      borderLeft: step.status === "active"
                        ? `2px solid ${C.accent}`
                        : "2px solid transparent",
                      transition: "border-color 250ms ease",
                    }}
                  >
                    <div style={{ position: "relative", zIndex: 1, flexShrink: 0, paddingTop: 2 }}>
                      <StepIcon status={step.status} />
                    </div>
                    <span
                      style={{
                        fontFamily: "var(--font-inter, Inter, sans-serif)",
                        fontSize:   13,
                        fontWeight: step.status === "active" ? 500 : 400,
                        color:
                          step.status === "done"   ? C.textSecondary :
                          step.status === "active" ? C.textPrimary   : C.textMuted,
                        lineHeight: 1.4,
                        transition: "color 300ms",
                      }}
                    >
                      {step.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Column 2: Live Output ── */}
          <div>
            <SectionHeader title="Live Output" />

            <div
              style={{
                background:   C.bg,
                border:       `1px solid ${C.border}`,
                borderRadius: 8,
                overflow:     "hidden",
              }}
            >
              <div
                ref={streamRef}
                style={{
                  minHeight:      320,
                  maxHeight:      520,
                  overflowY:      "auto",
                  padding:        16,
                  scrollbarWidth: "thin",
                  scrollbarColor: `${C.border} transparent`,
                }}
              >
                {sections.length === 0 && (
                  <span
                    style={{
                      fontFamily: "var(--font-inter, Inter, sans-serif)",
                      fontSize:   13,
                      color:      C.textMuted,
                    }}
                  >
                    {launched
                      ? "Awaiting agent output…"
                      : "Launch the agent to see live output."}
                  </span>
                )}

                {sections.map((sec, i) => (
                  <div key={sec.index} style={{ marginBottom: i < sections.length - 1 ? 20 : 0 }}>
                    {/* Step mini-header */}
                    <div
                      style={{
                        display:      "flex",
                        alignItems:   "center",
                        gap:          6,
                        marginBottom: 6,
                      }}
                    >
                      <div
                        style={{
                          width:        3,
                          height:       12,
                          background:   C.accent,
                          borderRadius: 2,
                          flexShrink:   0,
                        }}
                      />
                      <span
                        style={{
                          fontFamily:    "var(--font-mono, 'JetBrains Mono', monospace)",
                          fontSize:      10,
                          fontWeight:    700,
                          letterSpacing: "0.08em",
                          color:         C.accent,
                          textTransform: "uppercase",
                        }}
                      >
                        {sec.label}
                      </span>
                    </div>

                    {/* Streamed text */}
                    <p
                      style={{
                        fontFamily: "var(--font-inter, Inter, sans-serif)",
                        fontSize:   13,
                        lineHeight: 1.75,
                        color:      C.textPrimary,
                        margin:     0,
                        whiteSpace: "pre-wrap",
                      }}
                    >
                      {sec.text}
                      {/* Blinking cursor on the last active section */}
                      {cursorOn && i === sections.length - 1 && (
                        <span
                          style={{
                            display:       "inline-block",
                            width:          7,
                            height:         13,
                            background:     C.accent,
                            marginLeft:     2,
                            verticalAlign:  "middle",
                            animation:      "blink 1s step-end infinite",
                          }}
                        />
                      )}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Column 3: Location Artifacts ── */}
          <div>
            <SectionHeader title="Locations" />

            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {LOCATION_CARDS.map((loc) => (
                <LocationCard key={loc.name} {...loc} />
              ))}
            </div>
          </div>

        </div>

        {/* Divider */}
        <div style={{ height: 1, background: C.border, margin: "40px 0 32px" }} />

        {/* ══════════════════════════════════════════════════════════════
            SECTION — PRODUCTION SCHEDULE
        ══════════════════════════════════════════════════════════════ */}
        <div style={{ paddingBottom: 48 }}>
          <SectionHeader title="Production Schedule" />

          <div
            style={{
              background:   C.bg,
              border:       `1px solid ${C.border}`,
              borderRadius: 8,
              padding:      "20px 24px",
              boxShadow:    "0 2px 4px rgba(0,0,0,0.04)",
            }}
          >
            <GanttChart />
          </div>
        </div>

      </div>

      <style jsx global>{`
        @keyframes spinRing {
          0%   { transform: rotate(0deg);   }
          100% { transform: rotate(360deg); }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0; }
        }
      `}</style>
    </div>
  )
}
