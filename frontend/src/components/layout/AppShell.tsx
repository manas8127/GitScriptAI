"use client";
// Top-level app shell: persistent top navbar + main content area
import TopNav from "./TopNav";

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <TopNav />
      <div className="pt-14">{children}</div>
    </div>
  );
}
