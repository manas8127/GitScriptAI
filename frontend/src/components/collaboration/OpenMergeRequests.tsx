"use client";
// Compact list of open MRs for the project home overview
import type { MergeRequest } from "@/types";
import Link from "next/link";

interface Props {
  projectId: string;
  mergeRequests?: MergeRequest[];
}

export default function OpenMergeRequests({ projectId, mergeRequests = [] }: Props) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden">
      <div className="px-4 py-3 border-b border-zinc-800 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white">Open Merge Requests</h3>
        <Link href={`/projects/${projectId}/merge-requests`} className="text-xs text-orange-400 hover:text-orange-300">
          View all
        </Link>
      </div>
      <div className="divide-y divide-zinc-800">
        {mergeRequests.length === 0 && (
          <p className="text-zinc-500 text-sm p-4">No open merge requests.</p>
        )}
        {mergeRequests.slice(0, 5).map((mr) => (
          <Link
            key={mr.id}
            href={`/projects/${projectId}/merge-requests/${mr.id}`}
            className="block px-4 py-3 hover:bg-zinc-800/40 transition-colors"
          >
            <p className="text-sm text-zinc-200 truncate">{mr.title}</p>
            <p className="text-xs text-zinc-500 mt-0.5">
              {mr.sourceBranch?.name} → {mr.targetBranch?.name}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
