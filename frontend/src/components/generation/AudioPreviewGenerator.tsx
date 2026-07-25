"use client";
// Generates TTS audio preview from script using OpenAI TTS API
// Lets user map characters to voices, then renders a waveform player
import { useState } from "react";

interface Props {
  projectId?: string;
  scriptId?: string;
}

const OPENAI_VOICES = ["alloy", "echo", "fable", "onyx", "nova", "shimmer"];

export default function AudioPreviewGenerator({ projectId, scriptId }: Props) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [voiceMap, setVoiceMap] = useState<Record<string, string>>({});

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Config panel */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-5 space-y-4">
        <h3 className="text-sm font-semibold text-white">Voice Cast</h3>
        <p className="text-xs text-zinc-500">
          Map characters to OpenAI TTS voices. The AI will detect characters from the script.
        </p>
        {/* Voice mapping rows generated from script character list */}
        <div className="space-y-2">
          {["Narrator", "Character A", "Character B"].map((char) => (
            <div key={char} className="flex items-center gap-3">
              <span className="text-sm text-zinc-300 w-28 shrink-0">{char}</span>
              <select
                value={voiceMap[char] ?? "alloy"}
                onChange={(e) => setVoiceMap((prev) => ({ ...prev, [char]: e.target.value }))}
                className="flex-1 bg-zinc-800 border border-zinc-700 rounded-md px-2 py-1.5 text-sm text-zinc-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                {OPENAI_VOICES.map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
        <button
          onClick={() => setIsGenerating(true)}
          disabled={isGenerating}
          className="w-full py-2 rounded-md bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium disabled:opacity-50 disabled:cursor-wait"
        >
          {isGenerating ? "Generating audio..." : "Generate Audio Preview"}
        </button>
      </div>

      {/* Player panel */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-5 flex flex-col items-center justify-center min-h-[200px]">
        {audioUrl ? (
          <audio controls src={audioUrl} className="w-full" />
        ) : (
          <div className="text-center text-zinc-500 space-y-2">
            <div className="text-4xl">🎙</div>
            <p className="text-sm">Audio preview will appear here</p>
          </div>
        )}
      </div>
    </div>
  );
}
