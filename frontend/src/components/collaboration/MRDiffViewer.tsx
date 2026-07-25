"use client";
// Diff viewer specific to MR context — wraps DiffViewer with MR metadata
import DiffViewer from "@/components/editor/DiffViewer";

interface Props {
  projectId: string;
  mrId: string;
}

export default function MRDiffViewer({ projectId, mrId }: Props) {
  // diff data fetched via useMRDiff hook
  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-zinc-300">Script Changes</h3>
      <DiffViewer projectId={projectId} />
    </div>
  );
}
