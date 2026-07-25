import ProjectCard from "@/components/projects/ProjectCard";
import NewProjectButton from "@/components/projects/NewProjectButton";

// /projects – lists all projects the user belongs to
export default function ProjectsDashboardPage() {
  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Your Projects</h1>
          <p className="text-zinc-400 text-sm mt-1">
            Audio dramas, screenplays, and series you collaborate on.
          </p>
        </div>
        <NewProjectButton />
      </div>
      {/* Project grid populated via client-side fetch */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {/* <ProjectCard /> items rendered here */}
      </div>
    </div>
  );
}
