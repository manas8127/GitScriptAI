"use client";
// Horizontal timeline of commits between two selected points; used in Compare page
interface Props {
  projectId: string;
  from?: string;
  to?: string;
}

export default function CommitTimeline({ projectId, from, to }: Props) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2">
      <span className="text-xs text-zinc-500">Comparing</span>
      <code className="text-xs font-mono bg-zinc-800 text-orange-400 px-2 py-0.5 rounded">
        {from?.slice(0, 7) ?? "HEAD~1"}
      </code>
      <span className="text-zinc-600">→</span>
      <code className="text-xs font-mono bg-zinc-800 text-orange-400 px-2 py-0.5 rounded">
        {to?.slice(0, 7) ?? "HEAD"}
      </code>
    </div>
  );
}
