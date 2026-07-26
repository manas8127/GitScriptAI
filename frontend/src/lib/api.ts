// Typed API client wrapping fetch with auth headers and base URL
//
// All named functions map 1-to-1 to real backend routes registered in
// backend/app/main.py.  The generic `api` object remains for ad-hoc use.
//
// NOTE: GET /api/merge/{story_id}/cached does NOT exist in the backend —
// no router is registered for it in main.py.  That function is intentionally
// absent here until the backend route is added.

export const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// ---------------------------------------------------------------------------
// Error type
// ---------------------------------------------------------------------------

export class APIError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "APIError";
  }
}

// ---------------------------------------------------------------------------
// Core request helper
// ---------------------------------------------------------------------------

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (!res.ok) {
    const detail = await res.text().catch(() => res.statusText);
    throw new APIError(res.status, detail);
  }
  return res.json() as Promise<T>;
}

// ---------------------------------------------------------------------------
// Generic helpers (kept for ad-hoc use in hooks / pages)
// ---------------------------------------------------------------------------

export const api = {
  get: <T>(path: string, token?: string) =>
    request<T>(path, { method: "GET" }, token),

  post: <T>(path: string, body: unknown, token?: string) =>
    request<T>(path, { method: "POST", body: JSON.stringify(body) }, token),

  put: <T>(path: string, body: unknown, token?: string) =>
    request<T>(path, { method: "PUT", body: JSON.stringify(body) }, token),

  patch: <T>(path: string, body: unknown, token?: string) =>
    request<T>(path, { method: "PATCH", body: JSON.stringify(body) }, token),

  delete: <T>(path: string, token?: string) =>
    request<T>(path, { method: "DELETE" }, token),
};

// ---------------------------------------------------------------------------
// /api/git  — prefix registered in main.py as prefix="/api/git"
// ---------------------------------------------------------------------------

export const gitApi = {
  /** GET /api/git/stories */
  listStories: (): Promise<unknown[]> =>
    request("/api/git/stories"),

  /** POST /api/git/stories */
  createStory: (body: { title: string; description?: string; genre?: string }): Promise<unknown> =>
    request("/api/git/stories", { method: "POST", body: JSON.stringify(body) }),

  /** GET /api/git/stories/{id}/branches */
  listBranches: (storyId: string): Promise<unknown[]> =>
    request(`/api/git/stories/${storyId}/branches`),

  /** POST /api/git/stories/{id}/branches */
  createBranch: (storyId: string, body: { name: string; description?: string }): Promise<unknown> =>
    request(`/api/git/stories/${storyId}/branches`, {
      method: "POST",
      body: JSON.stringify(body),
    }),

  /** GET /api/git/stories/{id}/branches/{name}/commits */
  listCommits: (storyId: string, branchName: string): Promise<unknown[]> =>
    request(`/api/git/stories/${storyId}/branches/${branchName}/commits`),

  /** GET /api/git/commits/{hash}/diff */
  getCommitDiff: (hash: string): Promise<unknown> =>
    request(`/api/git/commits/${hash}/diff`),

  /** POST /api/git/commits/{hash}/rollback */
  rollbackCommit: (hash: string): Promise<unknown> =>
    request(`/api/git/commits/${hash}/rollback`, { method: "POST" }),

  /** GET /api/git/stories/{id}/episodes */
  listEpisodes: (storyId: string): Promise<unknown> =>
    request(`/api/git/stories/${storyId}/episodes`),

  /** GET /api/git/episodes/{id} */
  getEpisode: (id: string): Promise<unknown> =>
    request(`/api/git/episodes/${id}`),
};

// ---------------------------------------------------------------------------
// /api/review  and  /api/rewrite
// — review router has no own prefix; registered in main.py as prefix="/api"
// ---------------------------------------------------------------------------

export const reviewApi = {
  /** POST /api/review/analyze  body: { episode_id } */
  analyze: (episodeId: string): Promise<unknown> =>
    request("/api/review/analyze", {
      method: "POST",
      body: JSON.stringify({ episode_id: episodeId }),
    }),

  /** POST /api/rewrite/dialogue  body: { text, context, episode_id } */
  rewriteDialogue: (body: {
    text: string;
    context: string;
    episode_id: string;
  }): Promise<unknown> =>
    request("/api/rewrite/dialogue", {
      method: "POST",
      body: JSON.stringify(body),
    }),
};

// ---------------------------------------------------------------------------
// /api/graph
// — graph router has prefix="/graph"; registered in main.py as prefix="/api"
// — final paths: /api/graph/...
// ---------------------------------------------------------------------------

export const graphApi = {
  /** GET /api/graph/{story_id}/nodes-edges */
  getNodesEdges: (storyId: string): Promise<unknown> =>
    request(`/api/graph/${storyId}/nodes-edges`),

  /** GET /api/graph/characters/{id} */
  getCharacter: (id: string): Promise<unknown> =>
    request(`/api/graph/characters/${id}`),
};

// ---------------------------------------------------------------------------
// /api/search
// — search router has no own prefix; registered in main.py as prefix="/api"
// ---------------------------------------------------------------------------

export const searchApi = {
  /** POST /api/search  body: { query } */
  search: (query: string): Promise<unknown> =>
    request("/api/search", {
      method: "POST",
      body: JSON.stringify({ query }),
    }),

  /** GET /api/search/health */
  health: (): Promise<{ status: string }> =>
    request("/api/search/health"),
};

// ---------------------------------------------------------------------------
// /api/localization
// — localization router has prefix="/localization"; registered at prefix="/api"
// — final paths: /api/localization/...
// ---------------------------------------------------------------------------

export const localizationApi = {
  /** GET /api/localization/episode/{id}/{lang} */
  getEpisode: (id: string, lang: string): Promise<unknown> =>
    request(`/api/localization/episode/${id}/${lang}`),
};

// ---------------------------------------------------------------------------
// /api/video
// — video router has prefix="/video"; registered in main.py as prefix="/api"
// — final paths: /api/video/...
// ---------------------------------------------------------------------------

export const videoApi = {
  /** POST /api/video/generate  body: { episode_id, scene_text } */
  generate: (body: { episode_id: string; scene_text: string }): Promise<unknown> =>
    request("/api/video/generate", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  /** GET /api/video/tts-lines */
  getTtsLines: (): Promise<unknown[]> =>
    request("/api/video/tts-lines"),
};

// ---------------------------------------------------------------------------
// /api/agent
// — agent_sse router has no own prefix; registered in main.py as prefix="/api"
// — /api/agent/run is SSE — use createRunEventSource(), not fetch
// ---------------------------------------------------------------------------

export const agentApi = {
  /** GET /api/agent/locations */
  getLocations: (): Promise<unknown[]> =>
    request("/api/agent/locations"),

  /** GET /api/agent/gantt */
  getGantt: (): Promise<unknown[]> =>
    request("/api/agent/gantt"),

  /**
   * GET /api/agent/run  — Server-Sent Events stream.
   * Returns a native EventSource.  Uses API_BASE so the URL is
   * never hardcoded to localhost.
   *
   * Usage:
   *   const es = agentApi.createRunEventSource();
   *   es.onmessage = (e) => { ... };
   *   es.onerror  = ()  => { es.close(); };
   */
  createRunEventSource: (): EventSource =>
    new EventSource(`${API_BASE}/api/agent/run`),
};
