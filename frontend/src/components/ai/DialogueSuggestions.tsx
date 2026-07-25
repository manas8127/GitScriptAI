"use client";
// Inline dialogue improvement suggestions with accept/reject controls
import type { DialogueSuggestion } from "@/types";

interface Props {
  suggestions?: DialogueSuggestion[];
}

export default function DialogueSuggestions({ suggestions = [] }: Props) {
  if (!suggestions.length) {
    return <p className="text-zinc-500 text-sm py-4 text-center">No dialogue suggestions.</p>;
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-white">Dialogue Improvements ({suggestions.length})</h3>
      {suggestions.map((s) => (
        <div key={s.id} className="border border-zinc-800 rounded-md p-3 space-y-2 bg-zinc-950">
          <div className="text-xs text-red-400 line-through">{s.originalText}</div>
          <div className="text-xs text-green-400">{s.suggestedText}</div>
          <div className="text-xs text-zinc-500 italic">{s.reason}</div>
          <div className="flex gap-2">
            <button className="text-xs px-2 py-1 rounded bg-green-700/20 text-green-400 hover:bg-green-700/40">
              Accept
            </button>
            <button className="text-xs px-2 py-1 rounded bg-zinc-800 text-zinc-400 hover:bg-zinc-700">
              Dismiss
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
