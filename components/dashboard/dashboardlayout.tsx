"use client";

import { useState } from "react";
import Sidebar from "./sidebar";
import Topbar from "./topbar";
import SupportButton from "@/components/support/SupportButton";  
 
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-slate-100 lg:flex">

      <Sidebar
        open={open}
        onClose={() => setOpen(false)}
      />

      <div className="flex flex-1 min-w-0 flex-col">

        <Topbar
          onMenuClick={() => setOpen(true)}
        />

        <main className="flex-1 p-4 md:p-8">
          {children}
          <SupportButton />
        </main>

      </div>

    </div>
  );
}