"use client";

import Link from "next/link";

import {
  LayoutDashboard,
  ClipboardList,
  ListChecks,
  FileText,
  Users,
  Building2,
  CalendarDays,
  CreditCard,
  BarChart3,
  Settings,
  MessageCircle,
  X,
  Icon,
} from "lucide-react";

const links = [
  {
    name: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    name: "Surveys",
    href: "/admin/surveys",
    icon: ClipboardList,
  },
  {
    name: "Tasks",
    href: "/admin/tasks",
    icon: ListChecks,
  },
   {
    name: "Tasks Subs",
    href: "/admin/tasks/submissions",
    icon: ListChecks,
  },
  {
    name: "Responses",
    href: "/admin/responses",
    icon: FileText,
  },
  {
    name: "Participants",
    href: "/admin/participants",
    icon: Users,
  },
  {
    name: "Companies",
    href: "/admin/companies",
    icon: Building2,
  },
  {
    name: "Research Calls",
    href: "/admin/calls",
    icon: CalendarDays,
  },
  {
    name: "Payments",
    href: "/admin/payments",
    icon: CreditCard,
  },
  {
    name: "WhatsApp Joins",
    href: "/admin/whatsapp-joins",
    icon: MessageCircle,
  },
  {
    name: "Analytics",
    href: "/admin/analytics",
    icon: BarChart3,
  },
  {
    name: "Settings",
    href: "/admin/settings",
    icon: Settings,
  },
];

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function AdminSidebar({
  open,
  onClose,
}: Props) {
  return (
    <>
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      <aside
        className={`
          fixed lg:sticky
          top-0
          left-0
          z-50
          h-screen
          w-72
          bg-slate-900
          text-white
          transition-transform
          duration-300
          flex
          flex-col
          ${
            open
              ? "translate-x-0"
              : "-translate-x-full"
          }
          lg:translate-x-0
        `}
      >
        <div className="flex items-center justify-between border-b border-slate-800 p-6">
          <div>
            <h1 className="text-3xl font-bold text-blue-400">
              OPINIX
            </h1>

            <p className="mt-1 text-sm text-slate-400">
              Admin Portal
            </p>
          </div>

          <button
            onClick={onClose}
            className="lg:hidden"
            type="button"
            aria-label="Close sidebar"
          >
            <X />
          </button>
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto p-5">
          {links.map((link) => {
            const Icon = link.icon;

            return (
              <Link
                key={link.name}
                href={link.href}
                onClick={onClose}
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-300 transition hover:bg-slate-800 hover:text-white"
              >
                <Icon size={20} />
                <span>{link.name}</span>
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
}