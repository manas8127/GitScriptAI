"use client";
// Bell icon with unread badge; opens a notification dropdown
export default function NotificationBell() {
  return (
    <button className="relative p-2 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800">
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 10-12 0v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
      </svg>
      {/* Unread dot */}
      <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-orange-500 rounded-full" />
    </button>
  );
}
