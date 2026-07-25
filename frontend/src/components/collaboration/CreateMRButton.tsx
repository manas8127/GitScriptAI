"use client";
// Button + modal to open a new merge request
import { useState } from "react";

export default function CreateMRButton({ projectId }: { projectId: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="px-4 py-2 rounded-md text-sm bg-orange-500 hover:bg-orange-600 text-white font-medium"
      >
        New Merge Request
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="bg-zinc-900 border border-zinc-700 rounded-lg p-6 w-full max-w-md space-y-4">
            <h3 className="text-white font-semibold">Open Merge Request</h3>
            <input className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-orange-500" placeholder="Title" />
            <textarea className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none h-24" placeholder="Description..." />
            <div className="flex justify-end gap-2">
              <button onClick={() => setOpen(false)} className="px-4 py-2 text-sm text-zinc-400 hover:text-zinc-100">Cancel</button>
              <button className="px-4 py-2 rounded-md text-sm bg-orange-500 hover:bg-orange-600 text-white font-medium">Open MR</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
