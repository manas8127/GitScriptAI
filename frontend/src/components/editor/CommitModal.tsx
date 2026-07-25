"use client";
// Modal for writing a commit message and saving a script version to Databricks Delta
interface Props {
  projectId: string;
  scriptId?: string;
  onClose: () => void;
}

export default function CommitModal({ projectId, scriptId, onClose }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="bg-zinc-900 border border-zinc-700 rounded-lg p-6 w-full max-w-md space-y-4">
        <h3 className="text-white font-semibold">Commit Changes</h3>
        <textarea
          className="w-full bg-zinc-800 border border-zinc-700 rounded-md p-3 text-sm text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none h-24"
          placeholder="Commit message (e.g. 'Add twist in Ep 12 Act 2')..."
        />
        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-md text-sm text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
          >
            Cancel
          </button>
          <button className="px-4 py-2 rounded-md text-sm bg-orange-500 hover:bg-orange-600 text-white font-medium">
            Commit
          </button>
        </div>
      </div>
    </div>
  );
}
