"use client";

import {
  Bell,
  Menu,
  Search,
} from "lucide-react";

interface Props {
  onMenuClick: () => void;
}

export default function AdminTopbar({
  onMenuClick,
}: Props) {
  return (
    <header className="sticky top-0 z-30 border-b bg-white">

      <div className="flex h-20 items-center justify-between px-6">

        <div className="flex items-center gap-4">

          <button
            onClick={onMenuClick}
            className="lg:hidden"
          >
            <Menu size={28} />
          </button>

          <div className="relative hidden md:block">

            <Search
              size={18}
              className="absolute left-4 top-3 text-slate-400"
            />

            <input
              placeholder="Search..."
              className="w-80 rounded-xl border bg-slate-50 py-3 pl-11 pr-4 outline-none"
            />

          </div>

        </div>

        <div className="flex items-center gap-5">

          <button className="relative rounded-full p-2 hover:bg-slate-100">

            <Bell size={21} />

            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />

          </button>

          <div className="flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-600 font-bold text-white">

              D

            </div>

            <div className="hidden md:block">

              <h3 className="font-semibold">
                Daniel
              </h3>

              <p className="text-sm text-slate-500">
                Administrator
              </p>

            </div>

          </div>

        </div>

      </div>

    </header>
  );
}