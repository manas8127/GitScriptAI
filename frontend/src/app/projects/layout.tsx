import AppShell from "@/components/layout/AppShell";

// Shared layout for all authenticated project pages
export default function ProjectsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppShell>{children}</AppShell>;
}
