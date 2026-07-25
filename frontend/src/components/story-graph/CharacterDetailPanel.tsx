"use client";
// Slide-in panel on the right showing character detail when a node is clicked
import type { Character } from "@/types";
import { useGraphStore } from "@/store/graphStore";

interface Props {
  projectId: string;
}

export default function CharacterDetailPanel({ projectId }: Props) {
  const { selectedNodeId, selectedNodeType, clearSelection } = useGraphStore();

  if (!selectedNodeId || selectedNodeType !== "character") return null;

  return (
    <div className="absolute top-0 right-0 bottom-0 w-72 z-20 bg-zinc-900 border-l border-zinc-800 overflow-y-auto shadow-2xl">
      <div className="flex items-center justify-between p-4 border-b border-zinc-800">
        <h3 className="text-sm font-semibold text-white">Character Profile</h3>
        <button onClick={clearSelection} className="text-zinc-500 hover:text-zinc-300 text-lg leading-none">
          ×
        </button>
      </div>
      <div className="p-4 space-y-4">
        {/* Character data fetched by selectedNodeId */}
        <div className="w-16 h-16 rounded-full bg-orange-500 flex items-center justify-center text-2xl text-white font-bold mx-auto">
          ?
        </div>
        <p className="text-xs text-zinc-500 text-center">Select a character node to view details</p>
      </div>
    </div>
  );
}
