"use client";
// Main generation hub: tabs for Audio, Storyboard, Thumbnail, Voice Cast
import { useState } from "react";
import AudioPreviewGenerator from "./AudioPreviewGenerator";
import StoryboardGenerator from "./StoryboardGenerator";
import ThumbnailGenerator from "./ThumbnailGenerator";

interface Props {
  projectId?: string;
  scriptId?: string;
}

type Tab = "audio" | "storyboard" | "thumbnail";

export default function GenerationStudio({ projectId, scriptId }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>("audio");

  const TABS: { id: Tab; label: string; icon: string }[] = [
    { id: "audio", label: "Audio Preview", icon: "🎙" },
    { id: "storyboard", label: "Storyboard", icon: "🎞" },
    { id: "thumbnail", label: "Thumbnail", icon: "🖼" },
  ];

  return (
    <div className="space-y-6">
      {/* Tab bar */}
      <div className="flex gap-1 border-b border-zinc-800">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-medium transition-colors border-b-2 -mb-px ${
              activeTab === t.id
                ? "border-orange-500 text-orange-400"
                : "border-transparent text-zinc-500 hover:text-zinc-300"
            }`}
          >
            <span>{t.icon}</span>
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div>
        {activeTab === "audio" && (
          <AudioPreviewGenerator projectId={projectId} scriptId={scriptId} />
        )}
        {activeTab === "storyboard" && (
          <StoryboardGenerator projectId={projectId} scriptId={scriptId} />
        )}
        {activeTab === "thumbnail" && (
          <ThumbnailGenerator projectId={projectId} scriptId={scriptId} />
        )}
      </div>
    </div>
  );
}
