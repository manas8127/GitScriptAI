"use client";
// Retcon warnings: cases where new script contradicts established story facts
import type { RetconWarning } from "@/types";

interface Props {
  projectId: string;
  warnings?: RetconWarning[];
}

export default function RetconWarningList({ projectId, warnings = [] }: Props) {
  if (!warnings.length) {
    return <p className="text-zinc-500 text-sm py-4 text-center">No retcon conflicts detected.</p>;
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-white">Retcon Warnings ({warnings.length})</h3>
      {warnings.map((w) => (
        <div key={w.id} className="border border-yellow-800/40 rounded-md p-3 bg-yellow-950/10 space-y-1">
          <p className="text-sm text-zinc-200">{w.description}</p>
          <p className="text-xs text-yellow-400">
            Conflicts with Episode {w.conflictingEpisodeNumber}
          </p>
        </div>
      ))}
    </div>
  );
}
