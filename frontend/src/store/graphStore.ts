// Zustand store for Story Graph selection state
import { create } from "zustand";
import type { GraphNodeType } from "@/types";

interface GraphStore {
  selectedNodeId: string | null;
  selectedNodeType: GraphNodeType | null;
  selectNode: (id: string, type: GraphNodeType) => void;
  clearSelection: () => void;
}

export const useGraphStore = create<GraphStore>((set) => ({
  selectedNodeId: null,
  selectedNodeType: null,
  selectNode: (selectedNodeId, selectedNodeType) => set({ selectedNodeId, selectedNodeType }),
  clearSelection: () => set({ selectedNodeId: null, selectedNodeType: null }),
}));
