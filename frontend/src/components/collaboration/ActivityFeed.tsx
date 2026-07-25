"use client";
// Scrollable activity feed: commits, MR opens, reviews, merges
export default function ActivityFeed({ projectId }: { projectId: string }) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden">
      <div className="px-4 py-3 border-b border-zinc-800">
        <h3 className="text-sm font-semibold text-white">Activity</h3>
      </div>
      <div className="divide-y divide-zinc-800 max-h-64 overflow-y-auto">
        <p className="text-zinc-500 text-sm p-4">No activity yet.</p>
      </div>
    </div>
  );
}
