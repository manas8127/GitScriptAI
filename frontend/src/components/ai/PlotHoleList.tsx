"use client";
// List of detected plot holes with severity badges and cited past episodes
import type { PlotHoleIssue } from "@/types";

interface Props {
  projectId: string;
  issues?: PlotHoleIssue[];
}

const SEVERITY_COLOR = {
  low: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  medium: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  high: "bg-red-500/10 text-red-400 border-red-500/20",
};

export default function PlotHoleList({ projectId, issues = [] }: Props) {
  if (!issues.length) {
    return <p className="text-zinc-500 text-sm py-4 text-center">No plot holes detected.</p>;
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-white">Plot Holes ({issues.length})</h3>
      {issues.map((issue) => (
        <div key={issue.id} className="border border-zinc-800 rounded-md p-3 space-y-2 bg-zinc-950">
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm text-zinc-200 leading-snug">{issue.description}</p>
            <span className={`shrink-0 text-xs px-2 py-0.5 rounded border ${SEVERITY_COLOR[issue.severity]}`}>
              {issue.severity}
            </span>
          </div>
          {issue.citedEpisodes.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {issue.citedEpisodes.map((ep) => (
                <span key={ep} className="text-xs bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded">
                  Ep {ep}
                </span>
              ))}
            </div>
          )}
          {issue.suggestedFix && (
            <p className="text-xs text-violet-300 italic">Suggestion: {issue.suggestedFix}</p>
          )}
        </div>
      ))}
    </div>
  );
}
