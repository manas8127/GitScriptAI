"use client";
// Dedicated AI Review page dashboard: score, summary, run-review button
import type { AIReviewResult } from "@/types";

interface Props {
  projectId: string;
  scriptId?: string;
  reviewResult?: AIReviewResult;
}

export default function AIReviewDashboard({ projectId, scriptId, reviewResult }: Props) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-white">AI Script Intelligence</h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            RAG-powered analysis over all {projectId} episodes
          </p>
        </div>
        <button className="px-4 py-2 rounded-md bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium">
          Run Analysis
        </button>
      </div>

      {reviewResult ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Consistency Score" value={`${reviewResult.overallScore}/100`} color="text-orange-400" />
          <StatCard label="Plot Holes" value={String(reviewResult.plotHoles.length)} color="text-red-400" />
          <StatCard label="Retcon Warnings" value={String(reviewResult.retconWarnings.length)} color="text-yellow-400" />
          <StatCard label="Dialogue Tips" value={String(reviewResult.dialogueSuggestions.length)} color="text-blue-400" />
        </div>
      ) : (
        <p className="text-zinc-500 text-sm">No analysis run yet. Click Run Analysis to start.</p>
      )}

      {reviewResult?.summary && (
        <div className="mt-4 p-3 bg-zinc-800 rounded-md text-sm text-zinc-300 border-l-2 border-violet-500">
          {reviewResult.summary}
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="bg-zinc-800 rounded-md p-4 text-center">
      <div className={`text-2xl font-bold ${color}`}>{value}</div>
      <div className="text-xs text-zinc-400 mt-1">{label}</div>
    </div>
  );
}
