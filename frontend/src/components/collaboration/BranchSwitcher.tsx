"use client";
// Branch selector dropdown in the project sidebar
import { useState } from "react";

interface Props {
  projectId: string;
}

export default function BranchSwitcher({ projectId }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-md bg-zinc-800 hover:bg-zinc-700 text-sm text-zinc-300 transition-colors"
      >
        <span className="flex items-center gap-1.5 min-w-0">
          <span className="text-orange-400">⎇</span>
          <span className="truncate font-mono">main</span>
        </span>
        <svg className="w-3 h-3 shrink-0 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <div className="absolute top-full left-0 right-0 mt-1 z-30 bg-zinc-800 border border-zinc-700 rounded-md shadow-lg overflow-hidden">
          {["main", "feature/ep-12-arc", "hotfix/plot-hole-ep8"].map((branch) => (
            <button
              key={branch}
              onClick={() => setOpen(false)}
              className="w-full text-left px-3 py-2 text-xs font-mono text-zinc-300 hover:bg-zinc-700"
            >
              {branch}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
