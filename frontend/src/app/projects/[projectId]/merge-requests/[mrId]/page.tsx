// /projects/[projectId]/merge-requests/[mrId] – single MR detail + AI review + inline comments
import MRHeader from "@/components/collaboration/MRHeader";
import MRDiffViewer from "@/components/collaboration/MRDiffViewer";
import AIPullRequestReview from "@/components/ai/AIPullRequestReview";
import InlineCommentThread from "@/components/collaboration/InlineCommentThread";

interface Props {
  params: { projectId: string; mrId: string };
}

export default function MergeRequestDetailPage({ params }: Props) {
  return (
    <div className="p-6 space-y-6">
      <MRHeader projectId={params.projectId} mrId={params.mrId} />
      {/* AI Pull Request Review – the killer feature */}
      <AIPullRequestReview projectId={params.projectId} mrId={params.mrId} />
      <MRDiffViewer projectId={params.projectId} mrId={params.mrId} />
      <InlineCommentThread mrId={params.mrId} />
    </div>
  );
}
