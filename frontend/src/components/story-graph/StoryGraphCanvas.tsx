"use client";
// React Flow canvas showing characters, events, locations as connected nodes
// This is the Story Graph – the visual knowledge graph killer feature
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  type Node,
  type Edge,
} from "reactflow";
import "reactflow/dist/style.css";
import { useStoryGraph } from "@/hooks/useStoryGraph";
import CharacterNode from "./CharacterNode";
import EventNode from "./EventNode";
import LocationNode from "./LocationNode";

const NODE_TYPES = {
  character: CharacterNode,
  event: EventNode,
  location: LocationNode,
};

interface Props {
  projectId: string;
}

export default function StoryGraphCanvas({ projectId }: Props) {
  const { nodes, edges, isLoading, onNodeClick } = useStoryGraph(projectId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full text-zinc-500 text-sm">
        Building story graph...
      </div>
    );
  }

  return (
    <div className="h-full w-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={NODE_TYPES}
        onNodeClick={(_, node) => onNodeClick(node)}
        fitView
        className="bg-zinc-950"
      >
        <Background color="#27272a" gap={20} />
        <Controls className="bg-zinc-900 border-zinc-700" />
        <MiniMap
          className="bg-zinc-900 border-zinc-700"
          nodeColor={(n) => {
            if (n.type === "character") return "#f97316";
            if (n.type === "event") return "#8b5cf6";
            return "#3b82f6";
          }}
        />
      </ReactFlow>
    </div>
  );
}
