"use client";
// List of open merge requests with status badges and AI review indicator
import type { MergeRequest } from "@/types";
import Link from "next/link";

interface Props {
  projectId: string;
  mergeRequests?: MergeRequest[];
}

const STATUS_STYLES = {
  open: "bg-green-500/10 text-green-400 border-green-500/20",
  merged: "bg-violet-500/10 text-violet-400 border-violet-500/20",
  closed: "bg-zinc-700/30 text-zinc-500 border-zinc-600/20",
  draft: "bg-zinc-700/30 text-zinc-400 border-zinc-600/20",
};

export default function MergeRequestList({ projectId, mergeRequests = [] }: Props) {
  if (!mergeRequests.length) {
    return (
      <div className="border border-zinc-800 rounded-lg p-8 text-center text-zinc-500 text-sm">
        No merge requests yet.
      </div>
    );
  }

  return (
    <div className="border border-zinc-800 rounded-lg divide-y divide-zinc-800 overflow-hidden">
      {mergeRequests.map((mr) => (
        <Link
          key={mr.id}
          href={`/projects/${projectId}/merge-requests/${mr.id}`}
          className="flex items-start gap-4 px-5 py-4 bg-zinc-950 hover:bg-zinc-900 transition-colors"
        >
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-xs px-2 py-0.5 rounded border ${STATUS_STYLES[mr.status]}`}>
                {mr.status}
              </span>
              {mr.aiReview && (
                <span className="text-xs px-2 py-0.5 rounded border bg-violet-500/10 text-violet-400 border-violet-500/20">
                  AI Reviewed
                </span>
              )}
            </div>
            <p className="text-sm font-medium text-white truncate">{mr.title}</p>
            <p className="text-xs text-zinc-500 mt-0.5">
              {mr.sourceBranch?.name} → {mr.targetBranch?.name} · by {mr.author?.name}
            </p>
          </div>
          <div className="text-xs text-zinc-600 shrink-0 mt-1">
            {mr.comments?.length ?? 0} comments
          </div>
        </Link>
      ))}
    </div>
  );
}
