"use client";

import { useState } from "react";
import AdminSidebar from "./AdminSidebar";
import AdminTopbar from "./AdminTopbar";

interface Props {
  children: React.ReactNode;
}

export default function AdminLayout({
  children,
}: Props) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-100">

      <div className="flex">

        <AdminSidebar
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <div className="flex flex-1 flex-col">

          <AdminTopbar
            onMenuClick={() => setSidebarOpen(true)}
          />

          <main className="flex-1 p-6 md:p-8">
            {children}
          </main>

        </div>

      </div>

    </div>
  );
}