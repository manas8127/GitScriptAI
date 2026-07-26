"use client"

// Do NOT import react-cytoscapejs — it's a class component that crashes under
// React StrictMode's double-invoke (legacyCommitDoubleInvokeEffectsInDEV).
// We instantiate Cytoscape directly on a plain div via useEffect instead.
import { useState, useRef, useCallback, useEffect, useMemo } from "react"

// ── Types ──────────────────────────────────────────────────────────────────

interface CharacterData {
  id: string
  label: string
  role: string
  portrait_url: string
  bio: string
  first_episode: string
  episodes: string[]
  relationships: { target: string; type: string; evidence?: string }[]
}

interface EdgeData {
  id: string
  source: string
  target: string
  type: "enemy" | "ally" | "family" | "mystery" | "mentor"
  label: string
}

// ── Design tokens ──────────────────────────────────────────────────────────

const C = {
  bg:            "#FFFFFF",
  bgSecondary:   "#F8F8F8",
  bgTertiary:    "#F2F2F2",
  border:        "#E8E8E8",
  borderStrong:  "#D0D0D0",
  accent:        "#C41230",
  accentLight:   "#FDEAEC",
  textPrimary:   "#0A0A0A",
  textSecondary: "#555555",
  textMuted:     "#999999",
  success:       "#1A5C38",
  warning:       "#92400E",
} as const

// ── Graph data ─────────────────────────────────────────────────────────────

const CHARACTERS: CharacterData[] = [
  {
    id: "protagonist",
    label: "The Protagonist",
    role: "Protagonist",
    portrait_url: "/assets/portraits/protagonist.svg",
    bio: "A CIA operative recruited into Tenet. Operates on instinct, navigating inverted time to prevent a global catastrophe. His real name is never revealed.",
    first_episode: "Scene 1",
    episodes: ["Scene 1", "Scene 3", "Scene 19", "Scene 47", "Scene 58", "Scene 81", "Scene 89"],
    relationships: [
      { target: "neil",     type: "ally",   evidence: "Scene 47 — boat sequence"       },
      { target: "kat",      type: "ally",   evidence: "Scene 52 — protection mission"  },
      { target: "sator",    type: "enemy",  evidence: "Scene 55 — yacht confrontation" },
      { target: "fay",      type: "ally",   evidence: "Scene 9 — recruited"            },
      { target: "barbara",  type: "ally",   evidence: "Scene 19 — physics lab"         },
    ],
  },
  {
    id: "neil",
    label: "Neil",
    role: "Ally",
    portrait_url: "/assets/portraits/neil.svg",
    bio: "The Protagonist's British partner — composed, witty, always one step ahead. His origins are deliberately opaque. Revealed at the end to have been moving backwards through the story from the beginning.",
    first_episode: "Scene 47",
    episodes: ["Scene 47", "Scene 51", "Scene 58", "Scene 63", "Scene 81", "Scene 89"],
    relationships: [
      { target: "protagonist", type: "ally",    evidence: "Scene 47 — first contact" },
      { target: "sator",       type: "enemy",   evidence: "Scene 81 — Stalsk-12"     },
      { target: "kat",         type: "ally",    evidence: "Scene 58 — Tallinn extraction" },
    ],
  },
  {
    id: "kat",
    label: "Katherine 'Kat' Barton",
    role: "Ally",
    portrait_url: "/assets/portraits/kat.svg",
    bio: "Sator's estranged wife, trapped by his blackmail over a forged Goya painting. Former art appraiser who becomes central to the Protagonist's mission against Sator.",
    first_episode: "Scene 28",
    episodes: ["Scene 28", "Scene 36", "Scene 52", "Scene 58", "Scene 72", "Scene 85"],
    relationships: [
      { target: "sator",       type: "enemy",  evidence: "Scene 28 — blackmail established" },
      { target: "protagonist", type: "ally",   evidence: "Scene 36 — Freeport meeting"      },
      { target: "neil",        type: "ally",   evidence: "Scene 58 — Tallinn"               },
    ],
  },
  {
    id: "sator",
    label: "Andrei Sator",
    role: "Antagonist",
    portrait_url: "/assets/portraits/sator.svg",
    bio: "Russian oligarch receiving instructions from the future. Terminally ill and nihilistic, assembling the Algorithm — a device capable of reversing entropy across the world, ending all life.",
    first_episode: "Scene 51",
    episodes: ["Scene 51", "Scene 55", "Scene 65", "Scene 72", "Scene 83", "Scene 87"],
    relationships: [
      { target: "protagonist", type: "enemy", evidence: "Scene 55 — yacht"           },
      { target: "kat",         type: "enemy", evidence: "Scene 28 — blackmail"       },
      { target: "volkov",      type: "ally",  evidence: "Scene 51 — commands"        },
      { target: "priya",       type: "ally",  evidence: "Scene 40 — arms supply"     },
    ],
  },
  {
    id: "fay",
    label: "Fay",
    role: "Handler",
    portrait_url: "/assets/portraits/fay.svg",
    bio: "CIA contact who recruits the Protagonist into Tenet after Kiev. Calm and precise, he delivers the passphrase that opens every door — and reveals very little else.",
    first_episode: "Scene 9",
    episodes: ["Scene 9", "Scene 12", "Scene 47"],
    relationships: [
      { target: "protagonist", type: "ally", evidence: "Scene 9 — recruitment"    },
      { target: "priya",       type: "ally", evidence: "Scene 40 — coordination"  },
    ],
  },
  {
    id: "barbara",
    label: "Barbara",
    role: "Scientist",
    portrait_url: "/assets/portraits/barbara.svg",
    bio: "A physicist who introduces the Protagonist to inverted entropy. She demonstrates bullets that un-fire and explains the Turnstile technology. Trained Neil at some point.",
    first_episode: "Scene 19",
    episodes: ["Scene 19", "Scene 23"],
    relationships: [
      { target: "protagonist", type: "ally",    evidence: "Scene 19 — physics lab"            },
      { target: "neil",        type: "mystery", evidence: "Scene 89 — implied prior contact"  },
    ],
  },
  {
    id: "priya",
    label: "Priya Singh",
    role: "Operative",
    portrait_url: "/assets/portraits/priya.svg",
    bio: "Mumbai arms dealer and secret Tenet operative. Helps the Protagonist understand the Algorithm and Sator's network. Her loyalties prove more complex than they first appear.",
    first_episode: "Scene 40",
    episodes: ["Scene 40", "Scene 63", "Scene 77", "Scene 89"],
    relationships: [
      { target: "protagonist", type: "ally",   evidence: "Scene 40 — Mumbai briefing"      },
      { target: "sator",       type: "enemy",  evidence: "Scene 40 — former arms supplier" },
      { target: "kat",         type: "enemy",  evidence: "Scene 89 — elimination order"    },
      { target: "fay",         type: "ally",   evidence: "Scene 40 — coordination"         },
    ],
  },
  {
    id: "wheeler",
    label: "Wheeler",
    role: "Field Commander",
    portrait_url: "/assets/portraits/wheeler.svg",
    bio: "Tenet's field operations commander. Leads the Red Team through the Stalsk-12 battle in forward time as part of the Temporal Pincer Movement.",
    first_episode: "Scene 81",
    episodes: ["Scene 81", "Scene 85", "Scene 89"],
    relationships: [
      { target: "protagonist", type: "ally", evidence: "Scene 81 — Stalsk-12 briefing" },
      { target: "neil",        type: "ally", evidence: "Scene 85 — Red/Blue pincer"    },
    ],
  },
  {
    id: "volkov",
    label: "Volkov",
    role: "Enforcer",
    portrait_url: "/assets/portraits/volkov.svg",
    bio: "Sator's primary enforcer. Operates in both forward and inverted time. Present at the Freeport heist and the Stalsk-12 finale.",
    first_episode: "Scene 51",
    episodes: ["Scene 51", "Scene 58", "Scene 83", "Scene 89"],
    relationships: [
      { target: "sator",       type: "ally",   evidence: "Scene 51 — commands"              },
      { target: "protagonist", type: "enemy",  evidence: "Scene 58 — Tallinn pursuit"       },
      { target: "neil",        type: "enemy",  evidence: "Scene 89 — eliminated by Neil"    },
    ],
  },
  {
    id: "mahir",
    label: "Mahir",
    role: "Operative",
    portrait_url: "/assets/portraits/mahir.svg",
    bio: "A Tenet operative and shooter positioned at Tallinn. Assists in the extraction of Kat during the inverted car pursuit.",
    first_episode: "Scene 58",
    episodes: ["Scene 58", "Scene 65"],
    relationships: [
      { target: "protagonist", type: "ally", evidence: "Scene 58 — Tallinn support" },
      { target: "kat",         type: "ally", evidence: "Scene 58 — extraction"      },
    ],
  },
]

const EDGES: EdgeData[] = [
  { id: "e01", source: "protagonist", target: "neil",        label: "partners with",            type: "ally"    },
  { id: "e02", source: "protagonist", target: "kat",         label: "protects",                 type: "ally"    },
  { id: "e03", source: "protagonist", target: "sator",       label: "hunts",                    type: "enemy"   },
  { id: "e04", source: "protagonist", target: "fay",         label: "recruited by",             type: "ally"    },
  { id: "e05", source: "protagonist", target: "barbara",     label: "briefed by",               type: "ally"    },
  { id: "e06", source: "protagonist", target: "priya",       label: "works with",               type: "ally"    },
  { id: "e07", source: "sator",       target: "kat",         label: "blackmails",               type: "enemy"   },
  { id: "e08", source: "sator",       target: "volkov",      label: "commands",                 type: "ally"    },
  { id: "e09", source: "neil",        target: "sator",       label: "tracks (inverted)",        type: "mystery" },
  { id: "e10", source: "neil",        target: "protagonist", label: "recruited by (future)",    type: "mystery" },
  { id: "e11", source: "priya",       target: "sator",       label: "supplied arms",            type: "enemy"   },
  { id: "e12", source: "priya",       target: "kat",         label: "targeted for elimination", type: "enemy"   },
  { id: "e13", source: "volkov",      target: "protagonist", label: "hunts (inverted)",         type: "enemy"   },
  { id: "e14", source: "mahir",       target: "kat",         label: "extracts",                 type: "ally"    },
  { id: "e15", source: "neil",        target: "volkov",      label: "eliminates (Scene 89)",    type: "enemy"   },
  { id: "e16", source: "barbara",     target: "neil",        label: "trained (undisclosed)",    type: "mystery" },
  { id: "e17", source: "wheeler",     target: "neil",        label: "Red/Blue pincer",          type: "ally"    },
  { id: "e18", source: "fay",         target: "priya",       label: "coordinates with",         type: "ally"    },
  { id: "e19", source: "kat",         target: "sator",       label: "killed (inverted/Amalfi)", type: "mystery" },
  { id: "e20", source: "protagonist", target: "wheeler",     label: "commands alongside",       type: "ally"    },
]

// ── Role color maps ────────────────────────────────────────────────────────

const ROLE_BORDER: Record<string, string> = {
  Protagonist:       "#C41230",
  Antagonist:        "#0A0A0A",
  Ally:              "#1A5C38",
  Handler:           "#555555",
  Scientist:         "#555555",
  Operative:         "#555555",
  "Field Commander": "#555555",
  Enforcer:          "#92400E",
}

const ROLE_TINT: Record<string, string> = {
  Protagonist:       "#FDEAEC",
  Antagonist:        "#F2F2F2",
  Ally:              "#E8F5EE",
  Handler:           "#F8F8F8",
  Scientist:         "#F8F8F8",
  Operative:         "#F8F8F8",
  "Field Commander": "#F8F8F8",
  Enforcer:          "#FDF3E7",
}

// ── Edge color/style maps ──────────────────────────────────────────────────

const EDGE_COLOR: Record<string, string> = {
  enemy:   "#C41230",
  ally:    "#1A5C38",
  mentor:  "#92400E",
  mystery: "#999999",
  family:  "#555555",
}

const EDGE_DASH: Record<string, string> = {
  enemy:   "6 4",
  ally:    "none",
  mentor:  "none",
  mystery: "2 4",
  family:  "none",
}

// ── Filter options ─────────────────────────────────────────────────────────

const RELATIONSHIP_FILTER_OPTIONS = [
  { value: "all",     label: "All Types"              },
  { value: "enemy",   label: "Enemy",   color: "#C41230" },
  { value: "ally",    label: "Ally",    color: "#1A5C38" },
  { value: "mystery", label: "Mystery", color: "#999999" },
  { value: "mentor",  label: "Mentor",  color: "#92400E" },
  { value: "family",  label: "Family",  color: "#555555" },
]

// ── Avatar helpers ─────────────────────────────────────────────────────────

function getInitials(name: string): string {
  return name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase()
}

function roleBorderColor(role: string): string {
  return ROLE_BORDER[role] ?? "#555555"
}

function roleTintColor(role: string): string {
  return ROLE_TINT[role] ?? "#F8F8F8"
}

/** Inline SVG data-URI used by Cytoscape when a portrait is unavailable */
function makeAvatarDataUri(name: string, role: string): string {
  const bg       = roleTintColor(role)
  const border   = roleBorderColor(role)
  const color    = roleBorderColor(role)
  const initials = getInitials(name)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
    <circle cx="32" cy="32" r="31" fill="${bg}" stroke="${border}" stroke-width="2"/>
    <text x="32" y="39" text-anchor="middle" font-family="Inter,sans-serif" font-size="20" font-weight="700" fill="${color}">${initials}</text>
  </svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

/** React initials avatar for the right panel */
function InitialsAvatar({ name, role, size = 64 }: { name: string; role: string; size?: number }) {
  const bg     = roleTintColor(role)
  const border = roleBorderColor(role)
  const color  = roleBorderColor(role)
  return (
    <div
      style={{
        width: size, height: size,
        borderRadius: "50%",
        background: bg,
        border: `2px solid ${border}`,
        display: "flex", alignItems: "center", justifyContent: "center",
        flexShrink: 0,
      }}
    >
      <span style={{ color, fontSize: size * 0.3, fontWeight: 700, fontFamily: "Inter, sans-serif" }}>
        {getInitials(name)}
      </span>
    </div>
  )
}

// ── Build Cytoscape elements ───────────────────────────────────────────────

// Module-level constant — stable reference, no arrow functions in layout options
// Arrow functions as layout params are recreated every render → crash in Cytoscape batch()
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const CYTOSCAPE_LAYOUT: any = {
  name: "cose",
  animate: true,
  animationDuration: 500,
  nodeRepulsion: 8000,
  idealEdgeLength: 100,
  edgeElasticity: 100,
  nestingFactor: 0.1,
  gravity: 0.25,
  numIter: 1000,
  initialTemp: 200,
  coolingFactor: 0.95,
  minTemp: 1.0,
  randomize: false,
  componentSpacing: 40,
  fit: true,
  padding: 30,
}

function buildElements(filterType: string, imgErrors: Record<string, boolean>) {
  const nodes = CHARACTERS.map(c => ({
    data: {
      id:           c.id,
      label:        c.label,
      role:         c.role,
      portrait_url: imgErrors[c.id]
        ? makeAvatarDataUri(c.label, c.role)
        : c.portrait_url,
      borderColor:  roleBorderColor(c.role),
    },
  }))

  const edges = EDGES
    .filter(e => filterType === "all" || e.type === filterType)
    .map(e => ({
      data: {
        id:        e.id,
        source:    e.source,
        target:    e.target,
        type:      e.type,
        label:     e.label,
        lineColor: EDGE_COLOR[e.type]  ?? "#999999",
        lineStyle: e.type === "enemy" ? "dashed" : e.type === "mystery" ? "dotted" : "solid",
      },
    }))

  return [...nodes, ...edges]
}

// ── Cytoscape stylesheet ───────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const STYLESHEET: any[] = [
  {
    selector: "node",
    style: {
      width:  64,
      height: 64,
      shape:  "ellipse",
      "background-color":        "#FFFFFF",
      "background-image":        "data(portrait_url)",
      "background-fit":          "cover",
      "border-width":            2,
      "border-color":            "data(borderColor)",
      label:                     "data(label)",
      "text-valign":             "bottom",
      "text-halign":             "center",
      "font-size":               11,
      "font-family":             "Inter, sans-serif",
      "font-weight":             500,
      color:                     "#0A0A0A",
      "text-margin-y":           8,
      "text-background-color":   "#FFFFFF",
      "text-background-opacity": 0.92,
      "text-background-padding": "3px",
      "text-background-shape":   "roundrectangle",
      "overlay-opacity":         0,
      "transition-property":     "opacity, border-width, width, height",
      "transition-duration":     "180ms",
    },
  },
  {
    selector: "node:selected",
    style: {
      "border-color":    "#C41230",
      "border-width":    3,
      width:             72,
      height:            72,
      "overlay-opacity": 0,
    },
  },
  {
    selector: "node.dimmed",
    style: { opacity: 0.2 },
  },
  {
    selector: "node.neighbor-dimmed",
    style: { opacity: 0.2 },
  },
  {
    selector: "node.hovered",
    style: {
      width:          72,
      height:         72,
      "border-width": 3,
      "border-color": "#C41230",
    },
  },
  {
    selector: "edge",
    style: {
      width:                     1.5,
      "line-color":              "data(lineColor)",
      "line-style":              "data(lineStyle)",
      "line-dash-pattern":       [6, 4],
      "target-arrow-color":      "data(lineColor)",
      "target-arrow-shape":      "triangle",
      "arrow-scale":             0.55,
      "curve-style":             "bezier",
      label:                     "data(label)",
      "font-size":               9,
      "font-family":             "Inter, sans-serif",
      color:                     "#999999",
      "text-rotation":           "autorotate",
      "text-background-color":   "#FFFFFF",
      "text-background-opacity": 0.85,
      "text-background-padding": "2px",
      "overlay-opacity":         0,
      opacity:                   0.7,
      "transition-property":     "opacity",
      "transition-duration":     "180ms",
    },
  },
  {
    selector: "edge.dimmed",
    style: { opacity: 0.05 },
  },
  {
    selector: "edge.highlighted",
    style: { opacity: 1, width: 2 },
  },
]

// ── Main page ──────────────────────────────────────────────────────────────

export default function GraphPage() {
  const [selectedCharacter, setSelectedCharacter] = useState<CharacterData | null>(null)
  const [panelVisible, setPanelVisible]           = useState(false)
  const [filterType, setFilterType]               = useState("all")
  const [searchQuery, setSearchQuery]             = useState("")
  const [filterOpen, setFilterOpen]               = useState(false)
  const [imgErrors, setImgErrors]                 = useState<Record<string, boolean>>({})
  // Ref for the raw div that Cytoscape will mount into
  const canvasRef = useRef<HTMLDivElement | null>(null)
  const cyRef     = useRef<cytoscape.Core | null>(null)

  // Pre-validate portrait images
  useEffect(() => {
    CHARACTERS.forEach(c => {
      const img = new Image()
      img.src = c.portrait_url
      img.onerror = () => setImgErrors(prev => ({ ...prev, [c.id]: true }))
    })
  }, [])

  const handleImgError = useCallback((id: string) => {
    setImgErrors(prev => ({ ...prev, [id]: true }))
  }, [])

  // Direct Cytoscape instantiation — avoids react-cytoscapejs class component
  // which crashes under React StrictMode double-invoke (componentDidMount fires twice,
  // second call gets a dead cy.batch reference → "n is not a function").
  // useEffect with cleanup destroys cy before the second mount, so it works correctly.
  const elements = useMemo(() => buildElements(filterType, imgErrors), [filterType, imgErrors])

  useEffect(() => {
    if (!canvasRef.current) return
    // Dynamically import cytoscape (client-only)
    let cy: cytoscape.Core | null = null
    import("cytoscape").then(({ default: Cytoscape }) => {
      if (!canvasRef.current) return
      cy = Cytoscape({
        container: canvasRef.current,
        elements,
        style: STYLESHEET,
        layout: CYTOSCAPE_LAYOUT,
        userZoomingEnabled: true,
        userPanningEnabled: true,
        boxSelectionEnabled: false,
      })
      cyRef.current = cy

      cy.on("tap", "node", evt => {
        const id   = evt.target.data("id") as string
        const char = CHARACTERS.find(c => c.id === id)
        if (char) {
          setSelectedCharacter(char)
          setPanelVisible(true)
          cy!.elements().removeClass("dimmed")
        }
      })

      cy.on("tap", evt => {
        if (evt.target === cy) {
          setSelectedCharacter(null)
          setPanelVisible(false)
          cy!.elements().removeClass("neighbor-dimmed hovered dimmed")
        }
      })

      cy.on("mouseover", "node", evt => {
        const node         = evt.target as cytoscape.NodeSingular
        const neighborhood = node.closedNeighborhood()
        cy!.elements().not(neighborhood).addClass("neighbor-dimmed")
        neighborhood.removeClass("neighbor-dimmed")
        neighborhood.edges().addClass("highlighted")
        node.addClass("hovered")
      })

      cy.on("mouseout", "node", () => {
        cy!.elements().removeClass("neighbor-dimmed hovered highlighted")
      })
    })

    // Cleanup — CRITICAL for StrictMode: destroy cy before second mount
    return () => {
      cy?.destroy()
      cyRef.current = null
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Run once on mount only

  // Update elements when filter/imgErrors change (after initial mount)
  useEffect(() => {
    const cy = cyRef.current
    if (!cy) return
    cy.batch(() => {
      cy.elements().remove()
      cy.add(elements)
      cy.layout(CYTOSCAPE_LAYOUT).run()
    })
  }, [elements])

  const handleCyInit = useCallback((_cy: cytoscape.Core) => {
    // No-op — kept for any legacy call sites; direct useEffect handles init now
  }, [])

  const zoomIn = () => {
    if (!cyRef.current) return
    const cy = cyRef.current
    cy.zoom({ level: cy.zoom() * 1.25, renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 } })
  }

  const zoomOut = () => {
    if (!cyRef.current) return
    const cy = cyRef.current
    cy.zoom({ level: cy.zoom() / 1.25, renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 } })
  }

  const fitAll = useCallback(() => { cyRef.current?.fit(undefined, 64) }, [])

  const focusNode = useCallback((id: string) => {
    if (!cyRef.current) return
    const node = cyRef.current.getElementById(id)
    if (node.length) {
      cyRef.current.animate(
        { zoom: 2.4, center: { eles: node } },
        { duration: 420, easing: "ease-in-out-cubic" }
      )
    }
  }, [])

  const handleSearch = (q: string) => {
    setSearchQuery(q)
    if (!cyRef.current) return
    const cy = cyRef.current
    if (!q.trim()) { cy.elements().removeClass("dimmed"); return }
    const lower = q.toLowerCase()
    cy.nodes().forEach(node => {
      const label: string = node.data("label") ?? ""
      const role:  string = node.data("role")  ?? ""
      const match = label.toLowerCase().includes(lower) || role.toLowerCase().includes(lower)
      if (match) node.removeClass("dimmed"); else node.addClass("dimmed")
    })
  }

  const visibleEdgeCount = EDGES.filter(e => filterType === "all" || e.type === filterType).length
  const activeFilter     = RELATIONSHIP_FILTER_OPTIONS.find(o => o.value === filterType)

  return (
    <div
      style={{
        position:      "relative",
        width:         "100%",
        height:        "calc(100vh - 80px)",
        overflow:      "hidden",
        background:    C.bg,
        fontFamily:    "Inter, sans-serif",
        display:       "flex",
        flexDirection: "column",
      }}
    >
      {/* ── Toolbar ─────────────────────────────────────────────────────── */}
      <div
        style={{
          display:      "flex",
          alignItems:   "center",
          gap:          16,
          padding:      "0 24px",
          height:       56,
          background:   C.bg,
          borderBottom: `1px solid ${C.border}`,
          flexShrink:   0,
          zIndex:       30,
        }}
        onClick={() => setFilterOpen(false)}
      >
        {/* Title */}
        <div style={{ flexShrink: 0 }}>
          <div
            style={{
              fontFamily:    "'Playfair Display', Georgia, serif",
              fontSize:      20,
              fontWeight:    700,
              color:         C.textPrimary,
              letterSpacing: "-0.01em",
              lineHeight:    1.1,
            }}
          >
            Character Network
          </div>
          <div
            style={{
              fontSize:      10,
              color:         C.textMuted,
              marginTop:     2,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              fontVariant:   "small-caps",
            }}
          >
            {CHARACTERS.length} principals · {visibleEdgeCount} relationships
          </div>
        </div>

        {/* Divider */}
        <div style={{ width: 1, height: 32, background: C.border, flexShrink: 0 }} />

        {/* Search */}
        <div style={{ position: "relative", width: 240, flexShrink: 0 }}>
          <svg
            style={{
              position: "absolute", left: 10, top: "50%",
              transform: "translateY(-50%)", pointerEvents: "none",
            }}
            width={13} height={13} fill="none" stroke={C.textMuted} strokeWidth={2} viewBox="0 0 24 24"
          >
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
          </svg>
          <input
            type="text"
            placeholder="Search characters…"
            value={searchQuery}
            onChange={e => handleSearch(e.target.value)}
            style={{
              width:         "100%",
              paddingLeft:   32,
              paddingRight:  12,
              paddingTop:    7,
              paddingBottom: 7,
              fontSize:      13,
              background:    C.bg,
              border:        `1px solid ${C.border}`,
              color:         C.textPrimary,
              outline:       "none",
              fontFamily:    "Inter, sans-serif",
              transition:    "border-color 0.15s, box-shadow 0.15s",
              boxSizing:     "border-box",
            }}
            onFocus={e => {
              e.target.style.borderColor = C.accent
              e.target.style.boxShadow   = `0 0 0 2px ${C.accent}18`
            }}
            onBlur={e => {
              e.target.style.borderColor = C.border
              e.target.style.boxShadow   = "none"
            }}
          />
        </div>

        {/* Filter dropdown */}
        <div style={{ position: "relative", flexShrink: 0 }}>
          <button
            onClick={e => { e.stopPropagation(); setFilterOpen(o => !o) }}
            style={{
              display:        "flex",
              alignItems:     "center",
              gap:            8,
              padding:        "7px 12px",
              background:     C.bg,
              border:         `1px solid ${filterType !== "all" && activeFilter?.color ? activeFilter.color + "55" : C.border}`,
              color:          filterType !== "all" && activeFilter?.color ? activeFilter.color : C.textSecondary,
              cursor:         "pointer",
              fontSize:       13,
              fontWeight:     500,
              fontFamily:     "Inter, sans-serif",
              minWidth:       140,
              justifyContent: "space-between",
            }}
          >
            <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {filterType !== "all" && activeFilter?.color && (
                <span
                  style={{
                    width: 7, height: 7, borderRadius: "50%",
                    background: activeFilter.color, display: "inline-block",
                  }}
                />
              )}
              {activeFilter?.label ?? "All Types"}
            </span>
            <svg width={10} height={10} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>

          {filterOpen && (
            <div
              style={{
                position:  "absolute",
                top:       "calc(100% + 4px)",
                left:      0,
                minWidth:  "100%",
                background: C.bg,
                border:    `1px solid ${C.border}`,
                boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
                zIndex:    50,
              }}
              onClick={e => e.stopPropagation()}
            >
              {RELATIONSHIP_FILTER_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => { setFilterType(opt.value); setFilterOpen(false) }}
                  style={{
                    display:     "flex",
                    alignItems:  "center",
                    gap:         8,
                    width:       "100%",
                    padding:     "9px 14px",
                    background:  filterType === opt.value ? C.bgSecondary : "transparent",
                    border:      "none",
                    borderLeft:  filterType === opt.value
                                   ? `2px solid ${opt.color ?? C.accent}`
                                   : "2px solid transparent",
                    color:       filterType === opt.value
                                   ? (opt.color ?? C.textPrimary)
                                   : C.textSecondary,
                    cursor:      "pointer",
                    fontSize:    13,
                    fontWeight:  filterType === opt.value ? 600 : 400,
                    fontFamily:  "Inter, sans-serif",
                    textAlign:   "left",
                  }}
                  onMouseEnter={e => {
                    if (filterType !== opt.value) e.currentTarget.style.background = C.bgSecondary
                  }}
                  onMouseLeave={e => {
                    if (filterType !== opt.value) e.currentTarget.style.background = "transparent"
                  }}
                >
                  {opt.color && (
                    <span
                      style={{
                        width: 7, height: 7, borderRadius: "50%",
                        background: opt.color, flexShrink: 0,
                      }}
                    />
                  )}
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Zoom controls */}
        <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
          {[
            { label: "−", action: zoomOut, title: "Zoom out" },
            { label: "+", action: zoomIn,  title: "Zoom in"  },
          ].map(btn => (
            <button
              key={btn.label}
              onClick={btn.action}
              title={btn.title}
              style={{
                width:          30,
                height:         30,
                display:        "flex",
                alignItems:     "center",
                justifyContent: "center",
                background:     C.bg,
                border:         `1px solid ${C.border}`,
                color:          C.textSecondary,
                fontSize:       16,
                cursor:         "pointer",
                fontFamily:     "monospace",
                transition:     "all 0.12s",
                lineHeight:     1,
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = C.borderStrong; e.currentTarget.style.color = C.textPrimary }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = C.border;       e.currentTarget.style.color = C.textSecondary }}
            >
              {btn.label}
            </button>
          ))}
          <button
            onClick={fitAll}
            title="Fit to screen"
            style={{
              width:          30,
              height:         30,
              display:        "flex",
              alignItems:     "center",
              justifyContent: "center",
              background:     C.bg,
              border:         `1px solid ${C.border}`,
              color:          C.textSecondary,
              cursor:         "pointer",
              transition:     "all 0.12s",
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = C.borderStrong; e.currentTarget.style.color = C.textPrimary }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = C.border;       e.currentTarget.style.color = C.textSecondary }}
          >
            <svg width={12} height={12} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
            </svg>
          </button>
        </div>
      </div>

      {/* ── Graph area ───────────────────────────────────────────────────── */}
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>

        {/* White canvas */}
        <div
          style={{ position: "absolute", inset: 0, zIndex: 1 }}
          onClick={() => setFilterOpen(false)}
        >
          {/* Plain div — Cytoscape is mounted directly via useEffect on canvasRef.
              react-cytoscapejs removed: its class component crashes under React StrictMode
              double-invoke (componentDidMount fires twice → cy.batch gets dead reference). */}
          <div
            ref={canvasRef}
            style={{ width: "100%", height: "100%", background: C.bg }}
          />
        </div>

        {/* ── Legend — bottom left ─────────────────────────────────────── */}
        <div
          style={{
            position:  "absolute",
            bottom:    20,
            left:      20,
            zIndex:    20,
            background: C.bg,
            border:    `1px solid ${C.border}`,
            boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
            padding:   "12px 16px",
          }}
        >
          <div
            style={{
              fontSize:      9,
              fontWeight:    700,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color:         C.textMuted,
              marginBottom:  10,
              fontVariant:   "small-caps",
            }}
          >
            Relationship Type
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
            {Object.entries(EDGE_COLOR).map(([type, color]) => (
              <div key={type} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <svg width={28} height={8} style={{ flexShrink: 0 }}>
                  <line
                    x1={0} y1={4} x2={28} y2={4}
                    stroke={color}
                    strokeWidth={1.5}
                    strokeDasharray={EDGE_DASH[type] === "none" ? undefined : EDGE_DASH[type]}
                  />
                </svg>
                <span
                  style={{
                    fontSize:      11,
                    color:         C.textSecondary,
                    textTransform: "capitalize",
                    letterSpacing: "0.04em",
                    fontVariant:   "small-caps",
                  }}
                >
                  {type}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Stats — bottom right ─────────────────────────────────────── */}
        <div
          style={{
            position:   "absolute",
            bottom:     20,
            right:      panelVisible ? 376 : 20,
            zIndex:     20,
            transition: "right 0.32s cubic-bezier(0.22,1,0.36,1)",
            background: C.bg,
            border:     `1px solid ${C.border}`,
            boxShadow:  "0 2px 8px rgba(0,0,0,0.04)",
            padding:    "8px 14px",
            fontSize:   11,
            color:      C.textMuted,
            fontFamily: "'JetBrains Mono', monospace",
            letterSpacing: "0.06em",
          }}
        >
          <span style={{ color: C.accent, fontWeight: 700 }}>{CHARACTERS.length}</span>
          {" "}nodes{" · "}
          <span style={{ color: C.accent, fontWeight: 700 }}>{visibleEdgeCount}</span>
          {" "}edges
        </div>

        {/* ── Right panel ──────────────────────────────────────────────── */}
        <div
          style={{
            position:      "absolute",
            top:           0,
            right:         0,
            bottom:        0,
            width:         360,
            transform:     panelVisible && selectedCharacter ? "translateX(0)" : "translateX(100%)",
            transition:    "transform 0.32s cubic-bezier(0.22,1,0.36,1)",
            zIndex:        25,
            background:    C.bg,
            borderLeft:    `1px solid ${C.border}`,
            display:       "flex",
            flexDirection: "column",
            overflowY:     "auto",
          }}
        >
          {selectedCharacter && (
            <CharacterPanel
              character={selectedCharacter}
              imgErrors={imgErrors}
              onImgError={handleImgError}
              onClose={() => { setSelectedCharacter(null); setPanelVisible(false) }}
              onSelectRelated={id => {
                const char = CHARACTERS.find(c => c.id === id)
                if (char) { setSelectedCharacter(char); focusNode(id) }
              }}
            />
          )}
        </div>
      </div>
    </div>
  )
}

// ── Character panel ────────────────────────────────────────────────────────

function CharacterPanel({
  character,
  imgErrors,
  onImgError,
  onClose,
  onSelectRelated,
}: {
  character:       CharacterData
  imgErrors:       Record<string, boolean>
  onImgError:      (id: string) => void
  onClose:         () => void
  onSelectRelated: (id: string) => void
}) {
  const portraitOk = !imgErrors[character.id]
  const roleColor  = roleBorderColor(character.role)

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100%" }}>

      {/* Portrait area */}
      <div style={{ position: "relative", flexShrink: 0 }}>
        <div
          style={{
            width:        "100%",
            height:       200,
            overflow:     "hidden",
            borderRadius: "0 0 12px 12px",
          }}
        >
          {portraitOk ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={character.portrait_url}
              alt={character.label}
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              onError={() => onImgError(character.id)}
            />
          ) : (
            <div
              style={{
                width:           "100%",
                height:          "100%",
                background:      roleTintColor(character.role),
                display:         "flex",
                alignItems:      "center",
                justifyContent:  "center",
              }}
            >
              <span
                style={{
                  fontSize:   72,
                  fontWeight: 700,
                  color:      roleColor,
                  opacity:    0.45,
                  fontFamily: "Inter, sans-serif",
                }}
              >
                {getInitials(character.label)}
              </span>
            </div>
          )}
        </div>

        {/* Close button */}
        <button
          onClick={onClose}
          style={{
            position:       "absolute",
            top:            12,
            right:          12,
            width:          28,
            height:         28,
            display:        "flex",
            alignItems:     "center",
            justifyContent: "center",
            background:     "rgba(255,255,255,0.92)",
            border:         `1px solid ${C.border}`,
            color:          C.textSecondary,
            cursor:         "pointer",
            transition:     "all 0.12s",
          }}
          onMouseEnter={e => { e.currentTarget.style.color = C.textPrimary; e.currentTarget.style.borderColor = C.borderStrong }}
          onMouseLeave={e => { e.currentTarget.style.color = C.textSecondary; e.currentTarget.style.borderColor = C.border }}
          aria-label="Close panel"
        >
          <svg width={11} height={11} fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Identity block */}
      <div style={{ padding: "20px 20px 0" }}>
        <h2
          style={{
            margin:        0,
            fontFamily:    "'Playfair Display', Georgia, serif",
            fontSize:      22,
            fontWeight:    700,
            color:         C.textPrimary,
            letterSpacing: "-0.02em",
            lineHeight:    1.2,
          }}
        >
          {character.label}
        </h2>
        <div
          style={{
            marginTop:     6,
            fontSize:      11,
            fontWeight:    700,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color:         C.accent,
            fontVariant:   "small-caps",
          }}
        >
          {character.role}
        </div>
        {/* Red section underline — 40px wide */}
        <div style={{ width: 40, height: 2, background: C.accent, marginTop: 8 }} />
      </div>

      {/* Scrollable content */}
      <div style={{ flex: 1, padding: "20px", overflowY: "auto" }}>

        {/* First appeared */}
        <div
          style={{
            display:    "flex",
            alignItems: "center",
            gap:        8,
            marginBottom: 20,
            padding:    "8px 12px",
            background: C.bgSecondary,
            border:     `1px solid ${C.border}`,
            borderLeft: `2px solid ${C.accent}`,
          }}
        >
          <svg width={11} height={11} fill="none" stroke={C.textMuted} strokeWidth={2} viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />
          </svg>
          <span
            style={{
              fontSize:      10,
              color:         C.textMuted,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              fontVariant:   "small-caps",
            }}
          >
            First appeared
          </span>
          <span
            style={{
              marginLeft:    "auto",
              fontSize:      11,
              fontWeight:    700,
              color:         C.textPrimary,
              fontFamily:    "'JetBrains Mono', monospace",
              letterSpacing: "0.06em",
            }}
          >
            {character.first_episode}
          </span>
        </div>

        {/* Bio */}
        <PanelSection label="Biography">
          <p
            style={{
              fontSize:   14,
              color:      C.textSecondary,
              lineHeight: 1.6,
              margin:     0,
              fontFamily: "Inter, sans-serif",
            }}
          >
            {character.bio}
          </p>
        </PanelSection>

        <Divider />

        {/* Scene appearances */}
        <PanelSection label="Scene Appearances">
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {character.episodes.map(ep => (
              <span
                key={ep}
                style={{
                  fontSize:      11,
                  fontWeight:    500,
                  padding:       "4px 10px",
                  background:    C.bgSecondary,
                  border:        `1px solid ${C.border}`,
                  color:         C.textSecondary,
                  fontFamily:    "'JetBrains Mono', monospace",
                  letterSpacing: "0.06em",
                }}
              >
                {ep}
              </span>
            ))}
          </div>
        </PanelSection>

        <Divider />

        {/* Relationships */}
        <PanelSection label="Relationships">
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {character.relationships.map(rel => {
              const targetChar = CHARACTERS.find(c => c.id === rel.target)
              if (!targetChar) return null
              const relColor = EDGE_COLOR[rel.type] ?? "#555555"

              return (
                <button
                  key={rel.target}
                  onClick={() => onSelectRelated(rel.target)}
                  style={{
                    display:    "flex",
                    alignItems: "center",
                    gap:        10,
                    padding:    "10px 12px",
                    background: C.bg,
                    border:     `1px solid ${C.border}`,
                    cursor:     "pointer",
                    textAlign:  "left",
                    transition: "all 0.12s",
                    width:      "100%",
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background  = C.bgSecondary
                    e.currentTarget.style.borderColor = C.borderStrong
                    e.currentTarget.style.borderLeftColor = relColor
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background  = C.bg
                    e.currentTarget.style.borderColor = C.border
                  }}
                >
                  {/* Target avatar */}
                  <InitialsAvatar name={targetChar.label} role={targetChar.role} size={36} />

                  {/* Arrow indicator */}
                  <svg
                    width={12} height={12} fill="none" stroke={relColor} strokeWidth={1.5}
                    viewBox="0 0 24 24" style={{ flexShrink: 0 }}
                  >
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize:     13,
                        fontWeight:   500,
                        color:        C.textPrimary,
                        marginBottom: 3,
                        overflow:     "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace:   "nowrap",
                      }}
                    >
                      {targetChar.label}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                      <span
                        style={{
                          fontSize:      9,
                          fontWeight:    700,
                          padding:       "2px 8px",
                          background:    relColor + "18",
                          color:         relColor,
                          border:        `1px solid ${relColor}33`,
                          textTransform: "uppercase",
                          letterSpacing: "0.14em",
                          fontVariant:   "small-caps",
                        }}
                      >
                        {rel.type}
                      </span>
                      {rel.evidence && (
                        <span
                          style={{
                            fontSize:   10,
                            color:      C.textMuted,
                            fontFamily: "'JetBrains Mono', monospace",
                          }}
                        >
                          {rel.evidence}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Chevron */}
                  <svg
                    width={10} height={10} fill="none" stroke={C.textMuted} strokeWidth={2}
                    viewBox="0 0 24 24" style={{ flexShrink: 0 }}
                  >
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </button>
              )
            })}
          </div>
        </PanelSection>
      </div>
    </div>
  )
}

// ── Panel sub-components ───────────────────────────────────────────────────

function PanelSection({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <div
        style={{
          fontSize:      9,
          fontWeight:    700,
          letterSpacing: "0.22em",
          textTransform: "uppercase",
          color:         C.textMuted,
          fontVariant:   "small-caps",
          marginBottom:  10,
          fontFamily:    "Inter, sans-serif",
        }}
      >
        {label}
      </div>
      {children}
    </div>
  )
}

function Divider() {
  return <div style={{ height: 1, background: C.border, marginBottom: 20 }} />
}
