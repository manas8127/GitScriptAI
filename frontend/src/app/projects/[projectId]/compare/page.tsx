// /projects/[projectId]/compare – side-by-side diff viewer between two revisions
import DiffViewer from "@/components/editor/DiffViewer";
import CommitTimeline from "@/components/collaboration/CommitTimeline";

interface Props {
  params: { projectId: string };
  searchParams: { from?: string; to?: string };
}

export default function ComparePage({ params, searchParams }: Props) {
  return (
    <div className="p-6 space-y-4">
      <h2 className="text-xl font-semibold text-white">Compare Revisions</h2>
      <CommitTimeline
        projectId={params.projectId}
        from={searchParams.from}
        to={searchParams.to}
      />
      <DiffViewer
        projectId={params.projectId}
        fromHash={searchParams.from}
        toHash={searchParams.to}
      />
    </div>
  );
}
