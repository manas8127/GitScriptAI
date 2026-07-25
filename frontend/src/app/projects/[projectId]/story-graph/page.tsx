"use client";
// /projects/[projectId]/story-graph – interactive knowledge graph of characters/events
import StoryGraphCanvas from "@/components/story-graph/StoryGraphCanvas";
import GraphLegend from "@/components/story-graph/GraphLegend";
import GraphFilters from "@/components/story-graph/GraphFilters";
import CharacterDetailPanel from "@/components/story-graph/CharacterDetailPanel";

interface Props {
  params: { projectId: string };
}

export default function StoryGraphPage({ params }: Props) {
  return (
    <div className="relative h-full w-full bg-zinc-950">
      <GraphFilters projectId={params.projectId} />
      <StoryGraphCanvas projectId={params.projectId} />
      <GraphLegend />
      {/* Slides in on node click */}
      <CharacterDetailPanel projectId={params.projectId} />
    </div>
  );
}
