"use client";
// The killer feature: AI-generated PR review citing past episodes as evidence
import type { AgentResponse, EpisodeCitation } from "@/types";
import { useState } from "react";

interface Props {
  projectId: string;
  mrId: string;
  review?: AgentResponse;
}

export default function AIPullRequestReview({ projectId, mrId, review }: Props) {
  const [isRunning, setIsRunning] = useState(false);

  return (
    <div className="bg-zinc-900 border border-violet-800/40 rounded-lg overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800 bg-violet-950/20">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-violet-500" />
          <span className="font-semibold text-white">AI Pull Request Review</span>
          <span className="text-xs text-violet-400 bg-violet-500/10 px-2 py-0.5 rounded">
            Story Memory
          </span>
        </div>
        {!review && (
          <button
            onClick={() => setIsRunning(true)}
            disabled={isRunning}
            className="text-sm px-4 py-1.5 rounded bg-violet-600 hover:bg-violet-700 text-white font-medium disabled:opacity-50"
          >
            {isRunning ? "Analyzing..." : "Run AI Review"}
          </button>
        )}
      </div>

      {review ? (
        <div className="p-5 space-y-4">
          {/* AI summary */}
          <p className="text-sm text-zinc-200 leading-relaxed">{review.message}</p>

          {/* Suggestions with line refs */}
          {review.suggestions && review.suggestions.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">Suggestions</h4>
              {review.suggestions.map((s) => (
                <div key={s.id} className="flex items-start gap-3 p-3 bg-zinc-950 rounded border border-zinc-800">
                  <span className="text-violet-400 text-lg leading-none mt-0.5">›</span>
                  <div>
                    <p className="text-sm text-zinc-200">{s.text}</p>
                    <span className="text-xs text-zinc-500">confidence: {Math.round(s.confidence * 100)}%</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Citations — the key differentiator */}
          {review.citations && review.citations.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">
                Cited From Story Memory
              </h4>
              {review.citations.map((c, i) => (
                <Citation key={i} citation={c} />
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="p-5 text-sm text-zinc-500">
          Run AI Review to get evidence-backed suggestions from your entire episode history.
        </div>
      )}
    </div>
  );
}

function Citation({ citation }: { citation: EpisodeCitation }) {
  return (
    <div className="p-3 bg-zinc-950 rounded border-l-2 border-violet-500 border border-zinc-800 space-y-1">
      <div className="text-xs text-violet-400 font-mono">Episode {citation.episodeNumber}</div>
      <blockquote className="text-xs text-zinc-300 italic">"{citation.excerptText}"</blockquote>
      <p className="text-xs text-zinc-500">Relevance: {citation.relevance}</p>
    </div>
  );
}
