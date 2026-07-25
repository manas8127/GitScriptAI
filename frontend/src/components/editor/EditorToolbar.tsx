"use client";
// Top bar inside the editor: branch name, commit button, run-AI button, collaborator avatars
import CollaboratorAvatars from "@/components/collaboration/CollaboratorAvatars";
import CommitModal from "./CommitModal";
import { useState } from "react";

interface Props {
  projectId: string;
  branch: string;
  scriptId?: string;
}

export default function EditorToolbar({ projectId, branch, scriptId }: Props) {
  const [commitOpen, setCommitOpen] = useState(false);

  return (
    <div className="h-11 bg-zinc-900 border-b border-zinc-800 flex items-center px-4 gap-3 shrink-0">
      {/* Branch pill */}
      <span className="flex items-center gap-1.5 text-xs font-mono bg-zinc-800 text-zinc-300 px-2 py-1 rounded">
        <span className="text-orange-400">⎇</span>
        {branch}
      </span>

      <div className="flex-1" />

      <CollaboratorAvatars scriptId={scriptId ?? ""} />

      {/* Run AI Review */}
      <button className="text-xs px-3 py-1.5 rounded bg-violet-600 hover:bg-violet-700 text-white font-medium transition-colors">
        AI Review
      </button>

      {/* Commit */}
      <button
        onClick={() => setCommitOpen(true)}
        className="text-xs px-3 py-1.5 rounded bg-orange-500 hover:bg-orange-600 text-white font-medium transition-colors"
      >
        Commit
      </button>

      {commitOpen && (
        <CommitModal
          projectId={projectId}
          scriptId={scriptId}
          onClose={() => setCommitOpen(false)}
        />
      )}
    </div>
  );
}
