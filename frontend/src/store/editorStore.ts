// Zustand store for the script editor state
import { create } from "zustand";

interface EditorStore {
  content: string;
  isDirty: boolean;
  isSaving: boolean;
  lastSavedAt?: string;
  activePanel: "ai-review" | "history" | "comments" | "agents" | null;
  setContent: (content: string) => void;
  setIsSaving: (saving: boolean) => void;
  setLastSavedAt: (ts: string) => void;
  setActivePanel: (panel: EditorStore["activePanel"]) => void;
  markClean: () => void;
}

export const useEditorStore = create<EditorStore>((set) => ({
  content: "",
  isDirty: false,
  isSaving: false,
  lastSavedAt: undefined,
  activePanel: null,
  setContent: (content) => set({ content, isDirty: true }),
  setIsSaving: (isSaving) => set({ isSaving }),
  setLastSavedAt: (lastSavedAt) => set({ lastSavedAt }),
  setActivePanel: (activePanel) => set({ activePanel }),
  markClean: () => set({ isDirty: false }),
}));
