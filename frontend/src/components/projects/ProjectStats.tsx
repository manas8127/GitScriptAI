"use client";
// Stat row on project home: episode count, open MRs, last commit, contributors
interface Props {
  projectId: string;
}

export default function ProjectStats({ projectId }: Props) {
  const stats = [
    { label: "Episodes", value: "—" },
    { label: "Branches", value: "—" },
    { label: "Open MRs", value: "—" },
    { label: "Contributors", value: "—" },
  ];
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map((s) => (
        <div key={s.label} className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
          <div className="text-2xl font-bold text-white">{s.value}</div>
          <div className="text-xs text-zinc-400 mt-1">{s.label}</div>
        </div>
      ))}
    </div>
  );
}
