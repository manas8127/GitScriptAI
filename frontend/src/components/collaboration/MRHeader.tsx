"use client";
// Header for a single MR detail page: title, status, merge/close actions
import type { MergeRequest } from "@/types";

interface Props {
  projectId: string;
  mrId: string;
  mr?: MergeRequest;
}

export default function MRHeader({ projectId, mrId, mr }: Props) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <h2 className="text-xl font-bold text-white">{mr?.title ?? "Loading..."}</h2>
        <p className="text-sm text-zinc-400 mt-1">
          <span className="font-mono text-orange-400">{mr?.sourceBranch?.name}</span>
          {" → "}
          <span className="font-mono text-zinc-300">{mr?.targetBranch?.name}</span>
          {mr?.author && ` · opened by ${mr.author.name}`}
        </p>
      </div>
      <div className="flex gap-2 shrink-0">
        <button className="px-4 py-2 rounded-md text-sm border border-zinc-700 text-zinc-300 hover:bg-zinc-800">
          Close MR
        </button>
        <button className="px-4 py-2 rounded-md text-sm bg-green-600 hover:bg-green-700 text-white font-medium">
          Merge
        </button>
      </div>
    </div>
  );
}
