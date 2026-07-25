"use client";
// Button + modal wizard to create a new project
import { useState } from "react";

export default function NewProjectButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="px-4 py-2 rounded-md text-sm bg-orange-500 hover:bg-orange-600 text-white font-medium"
      >
        New Project
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="bg-zinc-900 border border-zinc-700 rounded-lg p-6 w-full max-w-md space-y-4">
            <h3 className="text-white font-semibold text-lg">Create Project</h3>
            <input className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-orange-500" placeholder="Project name" />
            <textarea className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none h-20" placeholder="Short description..." />
            <select className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:ring-2 focus:ring-orange-500">
              <option value="">Select genre...</option>
              {["Romance", "Thriller", "Fantasy", "Drama", "Horror", "Sci-Fi"].map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
            <div className="flex justify-end gap-2">
              <button onClick={() => setOpen(false)} className="px-4 py-2 text-sm text-zinc-400 hover:text-zinc-100">Cancel</button>
              <button className="px-4 py-2 rounded-md text-sm bg-orange-500 hover:bg-orange-600 text-white font-medium">Create Project</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
