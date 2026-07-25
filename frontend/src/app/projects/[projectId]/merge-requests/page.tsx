// /projects/[projectId]/merge-requests – list of all MRs
import MergeRequestList from "@/components/collaboration/MergeRequestList";
import CreateMRButton from "@/components/collaboration/CreateMRButton";

interface Props {
  params: { projectId: string };
}

export default function MergeRequestsPage({ params }: Props) {
  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-white">Merge Requests</h2>
        <CreateMRButton projectId={params.projectId} />
      </div>
      <MergeRequestList projectId={params.projectId} />
    </div>
  );
}
