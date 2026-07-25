"use client";
// Fixed top navigation bar: logo, global search, user avatar, notifications
import Link from "next/link";
import { usePathname } from "next/navigation";
import NotificationBell from "./NotificationBell";
import UserMenu from "./UserMenu";

export default function TopNav() {
  return (
    <header className="fixed top-0 inset-x-0 z-50 h-14 border-b border-zinc-800 bg-zinc-900/80 backdrop-blur flex items-center px-4 gap-4">
      <Link href="/projects" className="flex items-center gap-2 font-bold text-white mr-4">
        {/* GitScript AI logo */}
        <span className="text-orange-400 font-mono">{"{ }"}</span>
        <span>GitScript AI</span>
      </Link>
      {/* Global search */}
      <div className="flex-1 max-w-md">
        <input
          className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-1.5 text-sm text-zinc-300 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
          placeholder="Search scripts, characters, episodes..."
        />
      </div>
      <div className="ml-auto flex items-center gap-3">
        <NotificationBell />
        <UserMenu />
      </div>
    </header>
  );
}
