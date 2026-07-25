"use client";
// Custom React Flow node for a location
import { Handle, Position, type NodeProps } from "reactflow";

export default function LocationNode({ data, selected }: NodeProps) {
  return (
    <div
      className={`px-3 py-2 rounded border-2 border-dashed bg-zinc-900/80 min-w-[100px] text-center ${
        selected ? "border-blue-400" : "border-blue-600/40"
      }`}
    >
      <Handle type="target" position={Position.Top} className="!bg-blue-400" />
      <div className="text-xs text-blue-300 font-medium">{data.label}</div>
      <Handle type="source" position={Position.Bottom} className="!bg-blue-400" />
    </div>
  );
}
