"use client";
// Custom React Flow node for a character entity
import { Handle, Position, type NodeProps } from "reactflow";

export default function CharacterNode({ data, selected }: NodeProps) {
  return (
    <div
      className={`px-4 py-3 rounded-lg border-2 bg-zinc-900 min-w-[120px] text-center shadow-lg ${
        selected ? "border-orange-400" : "border-orange-600/50"
      }`}
    >
      <Handle type="target" position={Position.Top} className="!bg-orange-400" />
      <div className="w-8 h-8 rounded-full bg-orange-500 text-white text-xs font-bold flex items-center justify-center mx-auto mb-2">
        {(data.label as string)[0]}
      </div>
      <div className="text-xs font-semibold text-white">{data.label}</div>
      {data.role && <div className="text-xs text-zinc-400 mt-0.5">{data.role}</div>}
      <Handle type="source" position={Position.Bottom} className="!bg-orange-400" />
    </div>
  );
}
