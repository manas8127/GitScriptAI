"use client";
// Card for a single project in the dashboard grid
import Link from "next/link";
import type { Project } from "@/types";

interface Props {
  project: Project;
}

export default function ProjectCard({ project }: Props) {
  return (
    <Link
      href={`/projects/${project.id}`}
      className="block bg-zinc-900 border border-zinc-800 rounded-lg p-5 hover:border-orange-500/40 hover:bg-zinc-800/60 transition-all group"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-lg bg-orange-500/20 text-orange-400 flex items-center justify-center text-lg font-bold">
          {project.name[0]}
        </div>
        <span className="text-xs text-zinc-600 font-mono">{project.episodeCount} eps</span>
      </div>
      <h3 className="font-semibold text-white group-hover:text-orange-300 transition-colors mb-1">
        {project.name}
      </h3>
      <p className="text-xs text-zinc-500 line-clamp-2">{project.description}</p>
      <div className="flex items-center gap-2 mt-4">
        <span className="text-xs bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded">{project.genre}</span>
        <span className="text-xs text-zinc-600">⎇ {project.defaultBranch}</span>
      </div>
    </Link>
  );
}
