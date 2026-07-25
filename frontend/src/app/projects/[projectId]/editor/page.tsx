"use client";
// /projects/[projectId]/editor – full-screen script editor with AI panel
import ScriptEditor from "@/components/editor/ScriptEditor";
import EditorToolbar from "@/components/editor/EditorToolbar";
import AIReviewPanel from "@/components/ai/AIReviewPanel";
import CollaboratorAvatars from "@/components/collaboration/CollaboratorAvatars";
import CommitModal from "@/components/editor/CommitModal";

interface Props {
  params: { projectId: string };
  searchParams: { branch?: string; script?: string };
}

export default function EditorPage({ params, searchParams }: Props) {
  return (
    <div className="flex flex-col h-full">
      <EditorToolbar
        projectId={params.projectId}
        branch={searchParams.branch ?? "main"}
        scriptId={searchParams.script}
      />
      <div className="flex flex-1 overflow-hidden">
        <ScriptEditor
          projectId={params.projectId}
          scriptId={searchParams.script}
        />
        <AIReviewPanel projectId={params.projectId} />
      </div>
    </div>
  );
}
