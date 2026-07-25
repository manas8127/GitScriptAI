// Hook: fetches and manages story graph nodes/edges from the API
// Maps API StoryGraph to React Flow nodes and edges
import { useState, useEffect, useCallback } from "react";
import type { Node, Edge } from "reactflow";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { useGraphStore } from "@/store/graphStore";
import type { StoryGraph } from "@/types";

export function useStoryGraph(projectId: string) {
  const token = useAuthStore((s) => s.token);
  const { selectNode } = useGraphStore();
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    setIsLoading(true);
    api
      .get<StoryGraph>(`/api/v1/projects/${projectId}/story-graph`, token)
      .then((graph) => {
        setNodes(
          graph.nodes.map((n) => ({
            id: n.id,
            type: n.type,
            position: { x: n.x ?? 0, y: n.y ?? 0 },
            data: { label: n.label, ...n.data },
          }))
        );
        setEdges(
          graph.edges.map((e) => ({
            id: e.id,
            source: e.source,
            target: e.target,
            label: e.label,
            animated: true,
            style: { stroke: "#52525b" },
          }))
        );
      })
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, [projectId, token]);

  const onNodeClick = useCallback(
    (node: Node) => {
      selectNode(node.id, node.type as any);
    },
    [selectNode]
  );

  return { nodes, edges, isLoading, onNodeClick };
}
