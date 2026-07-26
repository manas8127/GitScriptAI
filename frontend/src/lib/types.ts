export interface Branch {
  name: string;
  commit: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Commit {
  hash: string;
  shortHash: string;
  message: string;
  author: string;
  timestamp: string;
  branch: string;
  parentHashes: string[];
}

export interface CommitDiff {
  commit: Commit;
  filesChanged: number;
  insertions: number;
  deletions: number;
  diffs: {
    filePath: string;
    before: string;
    after: string;
  }[];
}

export interface Episode {
  id: string;
  storyId: string;
  episodeNumber: number;
  title: string;
  content: string;
  wordCount: number;
  branch: string;
  commitHash: string;
  createdAt: string;
  updatedAt: string;
}

export interface EpisodeIndex {
  storyId: string;
  totalEpisodes: number;
  branches: string[];
  episodes: {
    episodeNumber: number;
    title: string;
    branch: string;
    commitHash: string;
    wordCount: number;
  }[];
}

export type FindingSeverity = "critical" | "warning" | "info";

export interface FindingItem {
  severity: FindingSeverity;
  type: string;
  description: string;
  line_start: number;
  line_end: number;
  quote: string;
}

export interface ReviewResponse {
  episodeId: string;
  episodeNumber: number;
  title: string;
  overallScore: number;
  summary: string;
  findings: FindingItem[];
  suggestions: string[];
  reviewedAt: string;
}

export interface RewriteResponse {
  episodeId: string;
  episodeNumber: number;
  original: string;
  rewritten: string;
  changesSummary: string;
  findingsAddressed: number;
  rewrittenAt: string;
}

export interface GraphNode {
  id: string;
  label: string;
  type: "commit" | "branch" | "episode";
  branch: string;
  episodeNumber?: number;
  commitHash?: string;
  timestamp?: string;
  x?: number;
  y?: number;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  type: "parent" | "branch" | "merge";
}

export interface GraphResponse {
  storyId: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
  branches: string[];
  generatedAt: string;
}

export interface CharacterDetail {
  name: string;
  role: string;
  description: string;
  firstAppearance: number;
  episodeCount: number;
  traits: string[];
  relationships: {
    character: string;
    relationship: string;
  }[];
}

export interface SearchResult {
  episodeNumber: number;
  title: string;
  branch: string;
  excerpt: string;
  matchCount: number;
  lineNumbers: number[];
}

export interface SearchResponse {
  query: string;
  storyId: string;
  totalResults: number;
  results: SearchResult[];
  searchedAt: string;
}

export interface MergeResult {
  success: boolean;
  sourceBranch: string;
  targetBranch: string;
  mergeCommit?: string;
  conflictFiles?: string[];
  message: string;
  mergedAt: string;
}

export interface VideoResult {
  episodeNumber: number;
  title: string;
  videoUrl: string;
  thumbnailUrl?: string;
  durationSeconds: number;
  status: "pending" | "processing" | "ready" | "error";
  generatedAt: string;
}

export interface TTSLine {
  lineNumber: number;
  character: string;
  text: string;
  audioUrl?: string;
  durationMs?: number;
  emotion?: string;
}

export interface LocalizationScene {
  sceneNumber: number;
  originalText: string;
  translatedText: string;
  characterName?: string;
  culturalNotes?: string;
}

export interface LocalizationResponse {
  episodeNumber: number;
  sourceLanguage: string;
  targetLanguage: string;
  targetLanguageCode: string;
  scenes: LocalizationScene[];
  totalScenes: number;
  translatedAt: string;
}

export interface AgentStep {
  stepId: string;
  agentName: string;
  action: string;
  input?: string;
  output?: string;
  status: "pending" | "running" | "completed" | "error";
  startedAt?: string;
  completedAt?: string;
  durationMs?: number;
  metadata?: Record<string, unknown>;
}

export interface LocationCard {
  name: string;
  description: string;
  firstAppearance: number;
  episodeCount: number;
  associatedCharacters: string[];
  mood: string;
  imagePrompt?: string;
}

export interface GanttTask {
  id: string;
  name: string;
  start: string;
  end: string;
  progress: number;
  dependencies?: string[];
  assignee?: string;
  type: "episode" | "review" | "localization" | "production";
  status: "planned" | "in_progress" | "completed" | "blocked";
}
