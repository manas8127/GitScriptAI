// /projects/[projectId]/branches – list branches, create/delete
import BranchList from "@/components/collaboration/BranchList";
import CreateBranchButton from "@/components/collaboration/CreateBranchButton";

interface Props {
  params: { projectId: string };
}

export default function BranchesPage({ params }: Props) {
  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-white">Branches</h2>
        <CreateBranchButton projectId={params.projectId} />
      </div>
      <BranchList projectId={params.projectId} />
    </div>
  );
}
