"use client";
// Legend overlay for the story graph node types
export default function GraphLegend() {
  const items = [
    { color: "bg-orange-500", label: "Character" },
    { color: "bg-violet-500", label: "Event" },
    { color: "bg-blue-500", label: "Location" },
  ];
  return (
    <div className="absolute bottom-4 left-4 z-10 bg-zinc-900/90 border border-zinc-800 rounded-lg p-3 space-y-2">
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-2">
          <span className={`w-3 h-3 rounded-full ${item.color}`} />
          <span className="text-xs text-zinc-300">{item.label}</span>
        </div>
      ))}
    </div>
  );
}
