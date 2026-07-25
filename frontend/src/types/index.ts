// ─── Domain Models ────────────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  role: "writer" | "editor" | "director" | "admin";
  createdAt: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  genre: string;
  ownerId: string;
  collaborators: ProjectCollaborator[];
  defaultBranch: string;
  episodeCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectCollaborator {
  userId: string;
  user: User;
  role: "owner" | "writer" | "reviewer" | "viewer";
  joinedAt: string;
}

// ─── Script / Version Control ─────────────────────────────────────────────────

export interface Script {
  id: string;
  projectId: string;
  title: string;
  episodeNumber: number;
  content: string; // raw script text
  contentDelta?: object; // rich-text delta (Quill/ProseMirror)
  branchId: string;
  commitHash: string;
  wordCount: number;
  status: ScriptStatus;
  createdAt: string;
  updatedAt: string;
}

export type ScriptStatus = "draft" | "in_review" | "approved" | "published";

export interface Branch {
  id: string;
  projectId: string;
  name: string;
  description?: string;
  createdByUserId: string;
  createdByUser: User;
  baseBranchId?: string;
  headCommitHash: string;
  isDefault: boolean;
  isProtected: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Commit {
  hash: string;
  branchId: string;
  message: string;
  authorId: string;
  author: User;
  scriptId: string;
  parentHash?: string;
  diff?: ScriptDiff;
  createdAt: string;
}

export interface ScriptDiff {
  additions: number;
  deletions: number;
  hunks: DiffHunk[];
}

export interface DiffHunk {
  header: string;
  lines: DiffLine[];
}

export interface DiffLine {
  type: "context" | "addition" | "deletion";
  content: string;
  lineNumber: number;
}

// ─── Merge Requests ───────────────────────────────────────────────────────────

export interface MergeRequest {
  id: string;
  projectId: string;
  title: string;
  description: string;
  sourceBranchId: string;
  sourceBranch: Branch;
  targetBranchId: string;
  targetBranch: Branch;
  authorId: string;
  author: User;
  reviewers: MergeRequestReviewer[];
  status: MRStatus;
  aiReview?: AIReviewResult;
  comments: MRComment[];
  createdAt: string;
  updatedAt: string;
  mergedAt?: string;
}

export type MRStatus = "open" | "closed" | "merged" | "draft";

export interface MergeRequestReviewer {
  userId: string;
  user: User;
  status: "pending" | "approved" | "changes_requested";
  reviewedAt?: string;
}

export interface MRComment {
  id: string;
  mergeRequestId: string;
  authorId: string;
  author: User;
  body: string;
  lineRef?: string; // reference to a specific script line
  isResolved: boolean;
  createdAt: string;
}

// ─── AI Intelligence ──────────────────────────────────────────────────────────

export interface AIReviewResult {
  id: string;
  scriptId: string;
  runAt: string;
  status: "running" | "complete" | "failed";
  plotHoles: PlotHoleIssue[];
  retconWarnings: RetconWarning[];
  characterInconsistencies: CharacterIssue[];
  dialogueSuggestions: DialogueSuggestion[];
  overallScore: number; // 0–100
  summary: string;
}

export interface PlotHoleIssue {
  id: string;
  severity: "low" | "medium" | "high";
  description: string;
  lineRange: [number, number];
  citedEpisodes: string[];
  suggestedFix?: string;
}

export interface RetconWarning {
  id: string;
  description: string;
  conflictingEpisodeId: string;
  conflictingEpisodeNumber: number;
  lineRange: [number, number];
}

export interface CharacterIssue {
  id: string;
  characterName: string;
  issue: string;
  lineRange: [number, number];
  evidence: string;
}

export interface DialogueSuggestion {
  id: string;
  originalText: string;
  suggestedText: string;
  reason: string;
  lineRange: [number, number];
}

// ─── Story Graph ──────────────────────────────────────────────────────────────

export interface StoryGraph {
  projectId: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
  updatedAt: string;
}

export type GraphNodeType = "character" | "location" | "event" | "episode";

export interface GraphNode {
  id: string;
  type: GraphNodeType;
  label: string;
  data: Record<string, unknown>;
  x?: number;
  y?: number;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  label: string;
  weight?: number;
}

export interface Character {
  id: string;
  projectId: string;
  name: string;
  description: string;
  traits: string[];
  firstAppearanceEpisode: number;
  episodeAppearances: number[];
  relationships: CharacterRelationship[];
}

export interface CharacterRelationship {
  characterId: string;
  characterName: string;
  relationshipType: string;
  description?: string;
}

// ─── Multimodal Generation ────────────────────────────────────────────────────

export interface GenerationJob {
  id: string;
  scriptId: string;
  projectId: string;
  type: GenerationType;
  status: "queued" | "processing" | "complete" | "failed";
  input: GenerationInput;
  output?: GenerationOutput;
  createdAt: string;
  completedAt?: string;
}

export type GenerationType =
  | "audio_preview"
  | "storyboard"
  | "thumbnail"
  | "voice_cast";

export interface GenerationInput {
  scriptText: string;
  voiceMapping?: Record<string, string>;
  style?: string;
  episodeNumber?: number;
}

export interface GenerationOutput {
  audioUrl?: string;
  imageUrls?: string[];
  thumbnailUrl?: string;
  metadata?: Record<string, unknown>;
}

// ─── Real-time Collaboration ───────────────────────────────────────────────────

export interface CollaborationSession {
  scriptId: string;
  activeUsers: ActiveUser[];
}

export interface ActiveUser {
  userId: string;
  user: User;
  cursorPosition?: CursorPosition;
  color: string;
  lastSeenAt: string;
}

export interface CursorPosition {
  line: number;
  ch: number;
}

// ─── Agent Responses ──────────────────────────────────────────────────────────

export type AgentType = "director" | "editor" | "producer" | "marketing" | "localization";

export interface AgentResponse {
  agentType: AgentType;
  message: string;
  suggestions?: AgentSuggestion[];
  citations?: EpisodeCitation[];
  runAt: string;
}

export interface AgentSuggestion {
  id: string;
  text: string;
  confidence: number;
  lineRange?: [number, number];
}

export interface EpisodeCitation {
  episodeId: string;
  episodeNumber: number;
  excerptText: string;
  relevance: string;
}

// ─── UI State ─────────────────────────────────────────────────────────────────

export interface EditorState {
  scriptId: string;
  content: string;
  isDirty: boolean;
  isSaving: boolean;
  lastSavedAt?: string;
  activePanel: "ai-review" | "history" | "comments" | "agents" | null;
}

export interface Notification {
  id: string;
  type: "info" | "success" | "warning" | "error";
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}
