# GitScript AI — Technical Architecture Diagram
# Paste into https://mermaid.live to render

```mermaid
%%{init: {
  'theme': 'base',
  'themeVariables': {
    'primaryColor': '#C41230',
    'primaryTextColor': '#FFFFFF',
    'primaryBorderColor': '#A50F28',
    'lineColor': '#555555',
    'secondaryColor': '#F8F8F8',
    'tertiaryColor': '#FDEAEC',
    'background': '#FFFFFF',
    'mainBkg': '#FFFFFF',
    'nodeBorder': '#D0D0D0',
    'clusterBkg': '#F8F8F8',
    'titleColor': '#0A0A0A',
    'edgeLabelBackground': '#FFFFFF',
    'fontFamily': 'Inter, sans-serif'
  }
}}%%

graph TB
    %% ── USER LAYER ──────────────────────────────────────────────────────────
    subgraph USER["👤  Creator — Writer / Director / Producer"]
        direction LR
        U1["Script Editor\n/editor"]
        U2["Knowledge Graph\n/graph"]
        U3["Story Memory\n/search"]
        U4["Scene Preview\n/merge"]
        U5["Localization\n/localization"]
        U6["Production Agent\n/agent"]
        U7["Dashboard\n/dashboard"]
    end

    %% ── FRONTEND LAYER ──────────────────────────────────────────────────────
    subgraph FE["⚛️  Frontend — Next.js 14 App Router · Tailwind CSS · Vercel"]
        direction TB
        FE1["Monaco Editor\n@monaco-editor/react\nssr:false"]
        FE2["Cytoscape.js\nDirect DOM via useEffect\ncose layout — no plugin"]
        FE3["SSE Consumer\nfetch + ReadableStream\nEventSource API"]
        FE4["Sora Video Player\nNative HTML5 video\nCustom controls"]
        FE5["Audio Playback\nnew Audio() per character\nNo library"]
    end

    %% ── BACKEND LAYER ───────────────────────────────────────────────────────
    subgraph BE["🐍  Backend — FastAPI Python 3.11 · Railway · asyncpg"]
        direction TB

        subgraph GIT["Git Versioning API"]
            B_GIT["POST /api/git/stories\nGET /api/git/branches\nGET /api/git/commits\nPOST /api/git/rollback"]
        end

        subgraph REVIEW["AI Review API"]
            B_REVIEW["POST /api/review/analyze-stream\nStreamingResponse SSE\n7 finding types"]
        end

        subgraph GRAPH["Knowledge Graph API"]
            B_GRAPH["GET /api/graph/nodes-edges\nGET /api/graph/characters/{id}\n10 nodes · 24 edges"]
        end

        subgraph SEARCH["Story Memory API"]
            B_SEARCH["POST /api/search\nRAG over pgvector\nSHA-256 cache lookup"]
        end

        subgraph MERGE["Merge + Video API"]
            B_MERGE["GET /api/merge/cached\nPOST /api/video/generate\nGET /api/video/tts-lines"]
        end

        subgraph LOC["Localization API"]
            B_LOC["GET /api/localization/episode/{id}/{lang}\nfr · de · es · ru"]
        end

        subgraph AGENT["Production Agent API"]
            B_AGENT["GET /api/agent/run — SSE\nGET /api/agent/locations\nGET /api/agent/gantt\n7 sequential GPT calls"]
        end
    end

    %% ── DATA LAYER ──────────────────────────────────────────────────────────
    subgraph DATA["🗄️  Data Layer — PostgreSQL + pgvector · Supabase"]
        DB1[("scripts\nbranches · commits\nepisodes")]
        DB2[("episode_chunks\nvector(1536)\nIVFFlat index")]
        DB3[("review_cache\nrewrite_cache\nsearch_cache")]
        DB4[("characters\nstory_nodes\nstory_edges")]
    end

    %% ── OPENAI SERVICES ─────────────────────────────────────────────────────
    subgraph AI["🤖  OpenAI Model Stack"]
        direction TB

        subgraph TEXT["Text Generation"]
            AI1["gpt-5.6-terra\nAnalysis · Merge · Translation\nRichest reasoning · 1.5s"]
            AI2["gpt-5.6-luna\nAgent pipeline · Rewriter\nFastest · 1.3s"]
            AI3["gpt-5.6-sol\nLightweight tasks\n2.5s"]
        end

        subgraph VOICE["Voice & Audio"]
            AI4["gpt-4o-mini-tts\nCharacter voices\n6 voice profiles · 1.7s/line"]
        end

        subgraph VISION["Image & Video"]
            AI5["gpt-image-2\nCharacter portraits\nHigh quality · 1024×1024"]
            AI6["sora-2\nScene preview video\n8s · 1280×720 · direct HTTP"]
        end

        subgraph EMBED["Embeddings"]
            AI7["text-embedding-3-small\n1536 dimensions\nMultilingual · $0.02/1M tok"]
        end
    end

    %% ── CONNECTIONS: User → Frontend ────────────────────────────────────────
    U1 --> FE1
    U2 --> FE2
    U3 --> FE3
    U4 --> FE4
    U4 --> FE5
    U5 --> FE3
    U6 --> FE3
    U7 --> FE1

    %% ── CONNECTIONS: Frontend → Backend ─────────────────────────────────────
    FE1 -->|"REST"| B_GIT
    FE1 -->|"SSE stream"| B_REVIEW
    FE2 -->|"REST"| B_GRAPH
    FE3 -->|"REST"| B_SEARCH
    FE3 -->|"SSE stream"| B_AGENT
    FE4 -->|"REST"| B_MERGE
    FE5 -->|"REST"| B_MERGE
    FE3 -->|"REST"| B_LOC

    %% ── CONNECTIONS: Backend → Data ─────────────────────────────────────────
    B_GIT --> DB1
    B_REVIEW --> DB3
    B_GRAPH --> DB4
    B_SEARCH --> DB2
    B_AGENT --> DB3

    %% ── CONNECTIONS: Backend → AI ───────────────────────────────────────────
    B_REVIEW -->|"stream=True\nmax_completion_tokens=800"| AI1
    B_MERGE -->|"merge synthesis"| AI1
    B_LOC -->|"translation"| AI1
    B_AGENT -->|"7 sequential calls\nstream=True"| AI2
    B_REVIEW -->|"rewrite"| AI2
    B_MERGE -->|"TTS voices\ngpt-4o-mini-tts"| AI4
    B_LOC -->|"multilingual TTS"| AI4
    B_GRAPH -->|"portrait gen"| AI5
    B_MERGE -->|"direct HTTP\nPOST /v1/videos"| AI6
    B_SEARCH -->|"chunk embedding\nbatch ingest"| AI7

    %% ── STYLES ──────────────────────────────────────────────────────────────
    classDef userStyle fill:#FDEAEC,stroke:#C41230,color:#0A0A0A,font-weight:bold
    classDef feStyle fill:#F0F4FF,stroke:#3730A3,color:#0A0A0A
    classDef beStyle fill:#F8F8F8,stroke:#D0D0D0,color:#0A0A0A
    classDef dataStyle fill:#ECFDF5,stroke:#059669,color:#0A0A0A
    classDef aiTextStyle fill:#C41230,stroke:#A50F28,color:#FFFFFF,font-weight:bold
    classDef aiVoiceStyle fill:#7C3AED,stroke:#6D28D9,color:#FFFFFF,font-weight:bold
    classDef aiVisionStyle fill:#0A0A0A,stroke:#374151,color:#FFFFFF,font-weight:bold
    classDef aiEmbedStyle fill:#1A5C38,stroke:#065F46,color:#FFFFFF,font-weight:bold

    class U1,U2,U3,U4,U5,U6,U7 userStyle
    class FE1,FE2,FE3,FE4,FE5 feStyle
    class B_GIT,B_REVIEW,B_GRAPH,B_SEARCH,B_MERGE,B_LOC,B_AGENT beStyle
    class DB1,DB2,DB3,DB4 dataStyle
    class AI1,AI2,AI3 aiTextStyle
    class AI4 aiVoiceStyle
    class AI5,AI6 aiVisionStyle
    class AI7 aiEmbedStyle
```

---

## How to render

1. Open [https://mermaid.live](https://mermaid.live)
2. Paste the mermaid block above (without the triple backticks)
3. Export as SVG or PNG at 2x for the presentation

## Diagram description

The diagram shows the full service topology of GitScript AI:

- **User layer** — 7 pages, each triggering a different service path
- **Frontend** — Next.js with specialist components (Monaco, Cytoscape, SSE consumer, video player)
- **Backend** — 7 FastAPI service groups, each with its own endpoints
- **Data layer** — PostgreSQL + pgvector with 4 table groups
- **AI layer** — 7 OpenAI models, colour-coded by modality (red=text, purple=voice, black=vision, green=embeddings)

The critical paths highlighted:
- **Run Analysis**: `editor → B_REVIEW → gpt-5.6-terra → SSE stream → Monaco annotations`
- **Scene Preview**: `merge page → B_MERGE → sora-2 (direct HTTP) → MP4 download → HTML5 player`
- **Production Agent**: `agent page → B_AGENT → 7× gpt-5.6-luna → SSE → live output panel`
