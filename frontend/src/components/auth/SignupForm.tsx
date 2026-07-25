"use client";
import Link from "next/link";

export default function SignupForm() {
  return (
    <div className="w-full max-w-sm space-y-6">
      <div className="text-center">
        <div className="text-3xl font-bold text-white mb-1">
          <span className="text-orange-400 font-mono">{"{ }"}</span> GitScript AI
        </div>
        <p className="text-zinc-400 text-sm">Create your writer account</p>
      </div>
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-zinc-400">Full Name</label>
          <input
            type="text"
            className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
            placeholder="Your name"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-zinc-400">Email</label>
          <input
            type="email"
            className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
            placeholder="you@pocketfm.com"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-zinc-400">Role</label>
          <select className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:ring-2 focus:ring-orange-500">
            <option value="writer">Writer</option>
            <option value="editor">Editor</option>
            <option value="director">Director</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-zinc-400">Password</label>
          <input
            type="password"
            className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
            placeholder="••••••••"
          />
        </div>
        <button className="w-full py-2.5 rounded-md bg-orange-500 hover:bg-orange-600 text-white font-medium text-sm transition-colors">
          Create Account
        </button>
      </div>
      <p className="text-center text-zinc-500 text-sm">
        Already have an account?{" "}
        <Link href="/login" className="text-orange-400 hover:text-orange-300">
          Sign in
        </Link>
      </p>
    </div>
  );
}
