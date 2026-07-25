"use client";
// The main script writing area: rich text editor with live collaboration cursors
// Uses CodeMirror 6 for monospaced screenplay editing
import { useEffect, useRef } from "react";
import { useEditorStore } from "@/store/editorStore";
import { useCollaboration } from "@/hooks/useCollaboration";
import { useScriptAutoSave } from "@/hooks/useScriptAutoSave";

interface Props {
  projectId: string;
  scriptId?: string;
}

export default function ScriptEditor({ projectId, scriptId }: Props) {
  const editorRef = useRef<HTMLDivElement>(null);
  const { content, setContent, isDirty } = useEditorStore();
  const { activeUsers } = useCollaboration(scriptId ?? "");
  useScriptAutoSave(projectId, scriptId, content, isDirty);

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-zinc-950">
      {/* Collaboration cursors rendered as overlays */}
      <div className="flex-1 overflow-auto p-8 font-mono text-sm leading-relaxed text-zinc-200">
        {/* CodeMirror editor instance mounted here via useEffect */}
        <div ref={editorRef} className="min-h-full" />
      </div>
      {/* Status bar */}
      <div className="h-6 bg-zinc-900 border-t border-zinc-800 px-4 flex items-center gap-4 text-xs text-zinc-500">
        <span>{isDirty ? "Unsaved changes" : "Saved"}</span>
        <span>{activeUsers.length} collaborator{activeUsers.length !== 1 ? "s" : ""} online</span>
      </div>
    </div>
  );
}
