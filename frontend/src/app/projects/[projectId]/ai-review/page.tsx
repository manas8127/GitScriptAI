// /projects/[projectId]/ai-review – standalone AI analysis for the selected script
import AIReviewDashboard from "@/components/ai/AIReviewDashboard";
import PlotHoleList from "@/components/ai/PlotHoleList";
import RetconWarningList from "@/components/ai/RetconWarningList";
import CharacterConsistencyReport from "@/components/ai/CharacterConsistencyReport";
import AgentChatPanel from "@/components/ai/AgentChatPanel";

interface Props {
  params: { projectId: string };
  searchParams: { script?: string };
}

export default function AIReviewPage({ params, searchParams }: Props) {
  return (
    <div className="p-6 space-y-6">
      <AIReviewDashboard
        projectId={params.projectId}
        scriptId={searchParams.script}
      />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <PlotHoleList projectId={params.projectId} />
        <RetconWarningList projectId={params.projectId} />
      </div>
      <CharacterConsistencyReport projectId={params.projectId} />
      <AgentChatPanel projectId={params.projectId} />
    </div>
  );
}
