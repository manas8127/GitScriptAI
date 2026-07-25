"use client";
// Threaded inline comments on a merge request, with resolve functionality
import type { MRComment } from "@/types";
import { useState } from "react";

interface Props {
  mrId: string;
  comments?: MRComment[];
}

export default function InlineCommentThread({ mrId, comments = [] }: Props) {
  const [newComment, setNewComment] = useState("");

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-zinc-300">Discussion ({comments.length})</h3>
      {comments.map((c) => (
        <div key={c.id} className={`flex gap-3 ${c.isResolved ? "opacity-50" : ""}`}>
          <div className="w-7 h-7 rounded-full bg-zinc-700 text-zinc-300 flex items-center justify-center text-xs font-bold shrink-0">
            {c.author?.name?.[0] ?? "?"}
          </div>
          <div className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg p-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-medium text-zinc-300">{c.author?.name}</span>
              <span className="text-xs text-zinc-600">{new Date(c.createdAt).toLocaleDateString()}</span>
            </div>
            <p className="text-sm text-zinc-200">{c.body}</p>
          </div>
        </div>
      ))}
      <div className="flex gap-3 items-start">
        <div className="w-7 h-7 rounded-full bg-orange-500 text-white flex items-center justify-center text-xs font-bold shrink-0">
          Y
        </div>
        <div className="flex-1 space-y-2">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-3 text-sm text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none h-20"
            placeholder="Leave a comment..."
          />
          <button className="px-4 py-2 rounded-md text-sm bg-orange-500 hover:bg-orange-600 text-white font-medium">
            Comment
          </button>
        </div>
      </div>
    </div>
  );
}
