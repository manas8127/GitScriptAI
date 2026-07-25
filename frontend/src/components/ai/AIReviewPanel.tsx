"use client";
// Collapsible right panel inside the editor showing live AI analysis results
import { useState } from "react";
import type { AIReviewResult } from "@/types";
import PlotHoleList from "./PlotHoleList";
import RetconWarningList from "./RetconWarningList";
import DialogueSuggestions from "./DialogueSuggestions";

interface Props {
  projectId: string;
  reviewResult?: AIReviewResult;
  isLoading?: boolean;
}

type Tab = "plot" | "retcon" | "dialogue" | "agents";

export default function AIReviewPanel({ projectId, reviewResult, isLoading }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>("plot");
  const [collapsed, setCollapsed] = useState(false);

  if (collapsed) {
    return (
      <button
        onClick={() => setCollapsed(false)}
        className="w-8 shrink-0 bg-zinc-900 border-l border-zinc-800 flex items-center justify-center text-zinc-500 hover:text-orange-400"
      >
        <span className="rotate-90 text-xs font-mono">AI</span>
      </button>
    );
  }

  const TABS: { id: Tab; label: string }[] = [
    { id: "plot", label: "Plot" },
    { id: "retcon", label: "Retcon" },
    { id: "dialogue", label: "Dialogue" },
    { id: "agents", label: "Agents" },
  ];

  return (
    <aside className="w-80 shrink-0 bg-zinc-900 border-l border-zinc-800 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800">
        <span className="text-sm font-semibold text-white flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-violet-500 animate-pulse" />
          AI Intelligence
        </span>
        <button onClick={() => setCollapsed(true)} className="text-zinc-500 hover:text-zinc-300 text-xs">
          collapse
        </button>
      </div>

      {/* Score badge */}
      {reviewResult && (
        <div className="px-4 py-2 border-b border-zinc-800 flex items-center gap-3">
          <div className="text-2xl font-bold text-orange-400">{reviewResult.overallScore}</div>
          <div className="text-xs text-zinc-400">consistency score</div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-zinc-800">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`flex-1 py-2 text-xs font-medium transition-colors ${
              activeTab === t.id
                ? "text-orange-400 border-b-2 border-orange-500"
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto p-3">
        {isLoading ? (
          <div className="text-center text-zinc-500 text-sm py-8">Analyzing story memory...</div>
        ) : (
          <>
            {activeTab === "plot" && <PlotHoleList projectId={projectId} issues={reviewResult?.plotHoles} />}
            {activeTab === "retcon" && <RetconWarningList projectId={projectId} warnings={reviewResult?.retconWarnings} />}
            {activeTab === "dialogue" && <DialogueSuggestions suggestions={reviewResult?.dialogueSuggestions} />}
            {activeTab === "agents" && <AgentQuickChat projectId={projectId} />}
          </>
        )}
      </div>
    </aside>
  );
}

// Inline sub-component for quick agent chat inside the panel
function AgentQuickChat({ projectId }: { projectId: string }) {
  return (
    <div className="space-y-2">
      <p className="text-xs text-zinc-500">Ask a Creator Agent</p>
      <input
        className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-xs text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
        placeholder="e.g. Would this plot twist contradict Ep 7?"
      />
    </div>
  );
}
