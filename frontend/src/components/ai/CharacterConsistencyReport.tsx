"use client";
// Character consistency report: lists characters with trait/behavior deviations
import type { CharacterIssue } from "@/types";

interface Props {
  projectId: string;
  issues?: CharacterIssue[];
}

export default function CharacterConsistencyReport({ projectId, issues = [] }: Props) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-5">
      <h3 className="text-base font-semibold text-white mb-4">Character Consistency</h3>
      {!issues.length ? (
        <p className="text-zinc-500 text-sm">All characters are consistent with story memory.</p>
      ) : (
        <div className="space-y-3">
          {issues.map((issue) => (
            <div key={issue.id} className="flex items-start gap-3 p-3 bg-zinc-950 rounded-md border border-zinc-800">
              <div className="w-8 h-8 rounded-full bg-orange-500/20 text-orange-400 flex items-center justify-center text-xs font-bold shrink-0">
                {issue.characterName[0]}
              </div>
              <div>
                <p className="text-sm font-medium text-white">{issue.characterName}</p>
                <p className="text-xs text-zinc-400 mt-0.5">{issue.issue}</p>
                <p className="text-xs text-zinc-600 mt-1 italic">Evidence: {issue.evidence}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
