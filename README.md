# GitScript AI

> Git-native, AI-assisted collaboration for long-form audio drama writers.

GitScript AI gives writing rooms version control, story memory, AI review, and cinematic scene previews in one workspace. It was built as a HackCulture Zero to One MVP for Pocket FM's creator-superpowers challenge.

![GitScript AI product overview](docs/images/product-overview.png)

## Why GitScript AI

Serialized audio dramas can span hundreds of episodes and multiple writing teams. Keeping character history, plot continuity, and production context aligned is difficult when work is spread across documents and chat threads. GitScript AI brings those workflows into a shared, story-aware workspace.

## Highlights

| Capability | What it provides |
| --- | --- |
| Script versioning | Commits, branches, diffs, merge requests, and rollback designed for writers |
| Story memory | Semantic search across episode history to surface continuity conflicts and relevant context |
| AI review | Director, editor, producer, marketing, and localization perspectives on each change |
| Dialogue assistance | In-context rewrites that preserve a character's established voice |
| Story graph | Interactive character, event, and location relationships |
| Scene generation | Storyboards, voice previews, and cinematic video previews for approved scenes |
| Localization | Translation and voice-preview workflows for multiple languages |
| Production agent | A streamed production brief with location, schedule, and outreach support |

The seeded demo story, **Naagin Ka Badla**, is a 52-episode supernatural thriller with deliberately planted continuity conflicts for the review workflow to find.

## Architecture

```text
Next.js 14 frontend
        |
        | REST + WebSocket/SSE
        v
FastAPI backend ---- PostgreSQL + pgvector
        |                    |
        |                    +-- scripts, versions, story entities
        v
OpenAI services / optional Databricks Vector Search
```

## Tech stack

- Frontend: Next.js 14, TypeScript, Tailwind CSS, Zustand, Monaco Editor, Cytoscape, React Flow
- Backend: FastAPI, SQLAlchemy, asyncpg, pgvector, Pydantic
- AI: OpenAI text, embeddings, image, text-to-speech, and video APIs
- Infrastructure: Docker Compose, PostgreSQL 16 with pgvector

## Quick start

### Prerequisites

- Node.js 20+
- Python 3.11+
- Docker Desktop with Docker Compose
- An OpenAI API key for live AI features (optional when `DEMO_MODE=True`)

### 1. Configure environment variables

Create a local configuration file. It is ignored by Git and must never be committed.

```powershell
Copy-Item .env.example .env
```

On macOS or Linux:

```bash
cp .env.example .env
```

Set `OPENAI_API_KEY` and replace `SECRET_KEY` with a long, random value before running outside local development. `DATABRICKS_HOST` and `DATABRICKS_TOKEN` are optional.

### 2. Start with Docker

```bash
docker compose up --build
```

Then open:

- App: <http://localhost:3000>
- API: <http://localhost:8000>
- API documentation: <http://localhost:8000/docs>

### 3. Or run services locally

Start PostgreSQL first:

```bash
docker compose up -d postgres
```

Run the backend:

```bash
cd backend
pip install poetry
poetry install
poetry run uvicorn app.main:app --reload --port 8000
```

Run the frontend in another terminal:

```bash
cd frontend
npm install
npm run dev
```

## Demo mode

`DEMO_MODE=True` is the default. It serves pre-generated demo results for story-memory search, AI review, scene preview, audio, and portraits, so the core experience works without live model calls. Set `DEMO_MODE=False` in your local `.env` to enable live OpenAI requests.

## Project layout

```text
backend/       FastAPI application, agents, APIs, services, and data models
frontend/      Next.js application and UI components
data/seed/     Demo story, character, episode, and Git-history seed data
scripts/       Optional portrait and text-to-speech asset generation
databricks/    Optional Delta Lake and vector-search notebooks
docs/images/   Documentation assets, including the README product screenshot
```

## Security

- Keep secrets only in `.env`; use `.env.example` as the safe template.
- Do not commit API keys, tokens, private keys, or local databases.
- Rotate a credential immediately if it is ever committed or shared.

## Development checks

```bash
# Frontend
cd frontend
npm run type-check
npm run lint

# Backend
cd backend
poetry run ruff check .
poetry run pytest
```

## License

This project was created for a hackathon. Add the license appropriate for your intended distribution before publishing or reusing it.
