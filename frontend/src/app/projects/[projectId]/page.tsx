// /projects/[projectId] – project home: recent commits, open MRs, activity feed
import RecentCommits from "@/components/collaboration/RecentCommits";
import OpenMergeRequests from "@/components/collaboration/OpenMergeRequests";
import ActivityFeed from "@/components/collaboration/ActivityFeed";
import ProjectStats from "@/components/projects/ProjectStats";

interface Props {
  params: { projectId: string };
}

export default function ProjectHomePage({ params }: Props) {
  return (
    <div className="p-6 space-y-6">
      <ProjectStats projectId={params.projectId} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentCommits projectId={params.projectId} />
        <OpenMergeRequests projectId={params.projectId} />
      </div>
      <ActivityFeed projectId={params.projectId} />
    </div>
  );
}
