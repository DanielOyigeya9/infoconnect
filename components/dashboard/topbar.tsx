"use client";

import {  Menu } from "lucide-react";
import { useUser } from "@/hooks/useUser";
import NotificationDropdown from "@/components/dashboard/NotificationDropdown";

interface TopbarProps {
  onMenuClick: () => void;
}

export default function Topbar({ onMenuClick }: TopbarProps) {
  const { user } = useUser();

  const fullName =
    user?.user_metadata?.full_name || "User";

  const initials = fullName
    .split(" ")
    .map((word: string) => word[0])
    .join("")
    .toUpperCase();

  const hour = new Date().getHours();

  let greeting = "Good Evening";

  if (hour < 12) greeting = "Good Morning";
  else if (hour < 18) greeting = "Good Afternoon";

  return (
    <header className="sticky top-0 z-30 h-16 md:h-20 bg-white border-b border-slate-200">
      <div className="flex h-full items-center justify-between px-4 md:px-8">

        {/* Left Side */}
        <div className="flex items-center gap-3 min-w-0">

          <button
            onClick={onMenuClick}
            className="lg:hidden flex-shrink-0"
          >
            <Menu size={26} />
          </button>

          <div className="min-w-0">

            <h2 className="text-lg md:text-3xl font-bold truncate">
              👋 {greeting},
            </h2>

            <p className="text-slate-500 truncate">
              {fullName}
            </p>

          </div>

        </div>

        {/* Right Side */}
        <div className="flex items-center gap-4">

         <NotificationDropdown />

          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold shadow-lg">

            {initials}

          </div>

        </div>

      </div>
    </header>
  );
}