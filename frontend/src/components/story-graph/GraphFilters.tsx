"use client";
// Filter controls: show/hide node types, filter by episode range
export default function GraphFilters({ projectId }: { projectId: string }) {
  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 bg-zinc-900/90 border border-zinc-800 rounded-full px-4 py-2">
      {["Characters", "Events", "Locations", "Episodes"].map((f) => (
        <button
          key={f}
          className="text-xs text-zinc-400 hover:text-zinc-100 px-2 py-1 rounded-full hover:bg-zinc-800 transition-colors"
        >
          {f}
        </button>
      ))}
    </div>
  );
}
