"use client";
// Custom React Flow node for a story event (plot point)
import { Handle, Position, type NodeProps } from "reactflow";

export default function EventNode({ data, selected }: NodeProps) {
  return (
    <div
      className={`px-4 py-2 rounded-full border-2 bg-zinc-900 min-w-[100px] text-center shadow-md ${
        selected ? "border-violet-400" : "border-violet-600/50"
      }`}
    >
      <Handle type="target" position={Position.Left} className="!bg-violet-400" />
      <div className="text-xs font-medium text-zinc-100">{data.label}</div>
      {data.episode && <div className="text-xs text-violet-400 mt-0.5">Ep {data.episode}</div>}
      <Handle type="source" position={Position.Right} className="!bg-violet-400" />
    </div>
  );
}
