"use client";
// Stacked avatar circles showing who is currently editing the same script
import type { ActiveUser } from "@/types";

interface Props {
  scriptId: string;
  activeUsers?: ActiveUser[];
}

const COLORS = ["bg-orange-500", "bg-violet-500", "bg-blue-500", "bg-green-500", "bg-pink-500"];

export default function CollaboratorAvatars({ scriptId, activeUsers = [] }: Props) {
  if (!activeUsers.length) return null;

  return (
    <div className="flex -space-x-2">
      {activeUsers.slice(0, 4).map((u, i) => (
        <div
          key={u.userId}
          title={u.user.name}
          className={`w-7 h-7 rounded-full border-2 border-zinc-900 ${COLORS[i % COLORS.length]} flex items-center justify-center text-white text-xs font-bold`}
        >
          {u.user.name[0]}
        </div>
      ))}
      {activeUsers.length > 4 && (
        <div className="w-7 h-7 rounded-full border-2 border-zinc-900 bg-zinc-700 flex items-center justify-center text-zinc-300 text-xs">
          +{activeUsers.length - 4}
        </div>
      )}
    </div>
  );
}
