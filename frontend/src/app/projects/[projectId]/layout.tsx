import ProjectSidebar from "@/components/layout/ProjectSidebar";

interface Props {
  children: React.ReactNode;
  params: { projectId: string };
}

// Per-project layout adds a left sidebar with branches / episodes nav
export default function ProjectLayout({ children, params }: Props) {
  return (
    <div className="flex h-[calc(100vh-56px)]">
      <ProjectSidebar projectId={params.projectId} />
      <main className="flex-1 overflow-auto bg-zinc-950">{children}</main>
    </div>
  );
}
