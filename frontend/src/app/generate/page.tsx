// /generate page – multimodal generation hub: audio preview, storyboard, thumbnails
import GenerationStudio from "@/components/generation/GenerationStudio";

interface Props {
  searchParams: { project?: string; script?: string };
}

export default function GeneratePage({ searchParams }: Props) {
  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Generate Assets</h1>
        <p className="text-zinc-400 text-sm mt-1">
          From one script: audio preview, voice cast, storyboard frames, thumbnails.
        </p>
      </div>
      <GenerationStudio
        projectId={searchParams.project}
        scriptId={searchParams.script}
      />
    </div>
  );
}
