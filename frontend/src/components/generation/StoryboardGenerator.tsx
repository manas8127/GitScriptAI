"use client";
// Generates scene-by-scene storyboard images using DALL-E 3
import { useState } from "react";

interface Props {
  projectId?: string;
  scriptId?: string;
}

interface StoryboardFrame {
  sceneNumber: number;
  description: string;
  imageUrl?: string;
  isGenerating: boolean;
}

export default function StoryboardGenerator({ projectId, scriptId }: Props) {
  const [frames, setFrames] = useState<StoryboardFrame[]>([]);
  const [style, setStyle] = useState("cinematic illustration, dark moody lighting");
  const [isExtracting, setIsExtracting] = useState(false);

  return (
    <div className="space-y-5">
      {/* Style prompt */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-5 space-y-3">
        <h3 className="text-sm font-semibold text-white">Visual Style</h3>
        <input
          value={style}
          onChange={(e) => setStyle(e.target.value)}
          className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
          placeholder="e.g. cinematic illustration, dark moody lighting..."
        />
        <button
          onClick={() => setIsExtracting(true)}
          disabled={isExtracting}
          className="px-4 py-2 rounded-md bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium disabled:opacity-50"
        >
          {isExtracting ? "Extracting scenes..." : "Extract Scenes & Generate"}
        </button>
      </div>

      {/* Frame grid */}
      {frames.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {frames.map((frame) => (
            <div key={frame.sceneNumber} className="space-y-2">
              <div className="aspect-video bg-zinc-900 border border-zinc-800 rounded-md overflow-hidden flex items-center justify-center">
                {frame.imageUrl ? (
                  <img src={frame.imageUrl} alt={`Scene ${frame.sceneNumber}`} className="w-full h-full object-cover" />
                ) : frame.isGenerating ? (
                  <div className="text-zinc-600 text-xs animate-pulse">Generating...</div>
                ) : (
                  <div className="text-zinc-700 text-xs">Scene {frame.sceneNumber}</div>
                )}
              </div>
              <p className="text-xs text-zinc-500 line-clamp-2">{frame.description}</p>
            </div>
          ))}
        </div>
      )}

      {frames.length === 0 && (
        <div className="border border-dashed border-zinc-800 rounded-lg p-12 text-center text-zinc-600 text-sm">
          Storyboard frames will appear here after generation.
        </div>
      )}
    </div>
  );
}
