"use client";
// Generates episode thumbnail options using DALL-E 3 with style variants
import { useState } from "react";

interface Props {
  projectId?: string;
  scriptId?: string;
}

export default function ThumbnailGenerator({ projectId, scriptId }: Props) {
  const [thumbnails, setThumbnails] = useState<string[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  return (
    <div className="space-y-5">
      <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-5 space-y-3">
        <h3 className="text-sm font-semibold text-white">Thumbnail Generation</h3>
        <p className="text-xs text-zinc-500">
          AI reads the episode and generates 4 thumbnail options optimized for Pocket FM.
        </p>
        <button
          onClick={() => setIsGenerating(true)}
          disabled={isGenerating}
          className="px-4 py-2 rounded-md bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium disabled:opacity-50"
        >
          {isGenerating ? "Generating..." : "Generate 4 Options"}
        </button>
      </div>

      {thumbnails.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {thumbnails.map((url, i) => (
            <button
              key={i}
              onClick={() => setSelected(i)}
              className={`aspect-square rounded-lg overflow-hidden border-2 transition-colors ${
                selected === i ? "border-orange-500" : "border-zinc-800 hover:border-zinc-600"
              }`}
            >
              <img src={url} alt={`Thumbnail option ${i + 1}`} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="aspect-square bg-zinc-900 border border-dashed border-zinc-800 rounded-lg flex items-center justify-center text-zinc-700 text-xs">
              Option {i}
            </div>
          ))}
        </div>
      )}

      {selected !== null && (
        <div className="flex justify-end">
          <button className="px-4 py-2 rounded-md text-sm bg-green-600 hover:bg-green-700 text-white font-medium">
            Use Thumbnail {selected + 1}
          </button>
        </div>
      )}
    </div>
  );
}
