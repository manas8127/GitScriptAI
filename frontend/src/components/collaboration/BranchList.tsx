"use client";
// Table of branches: name, author, last commit, ahead/behind, merge/delete actions
interface Props {
  projectId: string;
}

export default function BranchList({ projectId }: Props) {
  return (
    <div className="border border-zinc-800 rounded-lg overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-zinc-900 border-b border-zinc-800">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-zinc-400">Branch</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-zinc-400">Last Commit</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-zinc-400">Author</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-zinc-400">Status</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800 bg-zinc-950">
          {/* rows populated from API */}
        </tbody>
      </table>
    </div>
  );
}
