"use client";
// Side-by-side or unified diff viewer between two commit hashes or branches
import type { ScriptDiff } from "@/types";

interface Props {
  projectId: string;
  fromHash?: string;
  toHash?: string;
  diff?: ScriptDiff;
}

export default function DiffViewer({ projectId, fromHash, toHash, diff }: Props) {
  return (
    <div className="rounded-lg border border-zinc-800 overflow-hidden font-mono text-sm">
      {/* Header */}
      <div className="bg-zinc-900 border-b border-zinc-800 px-4 py-2 flex items-center gap-3 text-zinc-400 text-xs">
        <span className="text-red-400">- {diff?.deletions ?? 0} deletions</span>
        <span className="text-green-400">+ {diff?.additions ?? 0} additions</span>
      </div>
      {/* Diff hunks */}
      <div className="divide-y divide-zinc-800 bg-zinc-950 max-h-[60vh] overflow-y-auto">
        {diff?.hunks.map((hunk, i) => (
          <div key={i}>
            <div className="bg-zinc-800/50 px-4 py-1 text-xs text-zinc-500">{hunk.header}</div>
            {hunk.lines.map((line, j) => (
              <div
                key={j}
                className={`px-4 py-0.5 ${
                  line.type === "addition"
                    ? "bg-green-950/40 text-green-300"
                    : line.type === "deletion"
                    ? "bg-red-950/40 text-red-300"
                    : "text-zinc-400"
                }`}
              >
                <span className="select-none mr-4 text-zinc-600 w-8 inline-block text-right">
                  {line.lineNumber}
                </span>
                {line.type === "addition" ? "+ " : line.type === "deletion" ? "- " : "  "}
                {line.content}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
