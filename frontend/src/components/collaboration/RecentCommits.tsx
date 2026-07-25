"use client";
// Scrollable list of recent commits with hash, message, author, timestamp
import type { Commit } from "@/types";

interface Props {
  projectId: string;
  commits?: Commit[];
}

export default function RecentCommits({ projectId, commits = [] }: Props) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden">
      <div className="px-4 py-3 border-b border-zinc-800">
        <h3 className="text-sm font-semibold text-white">Recent Commits</h3>
      </div>
      <div className="divide-y divide-zinc-800">
        {commits.length === 0 && (
          <p className="text-zinc-500 text-sm p-4">No commits yet.</p>
        )}
        {commits.map((c) => (
          <div key={c.hash} className="px-4 py-3 flex items-start gap-3 hover:bg-zinc-800/40">
            <code className="text-xs text-orange-400 font-mono shrink-0 mt-0.5">
              {c.hash.slice(0, 7)}
            </code>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-zinc-200 truncate">{c.message}</p>
              <p className="text-xs text-zinc-500 mt-0.5">{c.author?.name}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
