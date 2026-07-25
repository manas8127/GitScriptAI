"use client";
// Left sidebar inside a project: episode list, branch switcher, nav links
import Link from "next/link";
import { usePathname } from "next/navigation";
import BranchSwitcher from "@/components/collaboration/BranchSwitcher";

interface Props {
  projectId: string;
}

const NAV_ITEMS = [
  { label: "Overview", path: "" },
  { label: "Editor", path: "/editor" },
  { label: "Branches", path: "/branches" },
  { label: "Merge Requests", path: "/merge-requests" },
  { label: "Compare", path: "/compare" },
  { label: "Story Graph", path: "/story-graph" },
  { label: "AI Review", path: "/ai-review" },
];

export default function ProjectSidebar({ projectId }: Props) {
  const pathname = usePathname();
  const base = `/projects/${projectId}`;

  return (
    <aside className="w-56 shrink-0 border-r border-zinc-800 bg-zinc-900 flex flex-col overflow-y-auto">
      <div className="p-3 border-b border-zinc-800">
        <BranchSwitcher projectId={projectId} />
      </div>
      <nav className="flex-1 p-2 space-y-0.5">
        {NAV_ITEMS.map(({ label, path }) => {
          const href = `${base}${path}`;
          const isActive = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={path}
              href={href}
              className={`block px-3 py-2 rounded-md text-sm transition-colors ${
                isActive
                  ? "bg-orange-500/10 text-orange-400 font-medium"
                  : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>
      {/* Generate panel shortcut */}
      <div className="p-3 border-t border-zinc-800">
        <Link
          href={`/generate?project=${projectId}`}
          className="block w-full text-center px-3 py-2 rounded-md text-sm bg-orange-500 hover:bg-orange-600 text-white font-medium transition-colors"
        >
          Generate Assets
        </Link>
      </div>
    </aside>
  );
}
