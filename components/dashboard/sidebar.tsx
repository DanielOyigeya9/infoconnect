"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";

import {
  LayoutDashboard,
  ClipboardList,
  Wallet,
  Users,
  User,
  ListChecks,
  Settings,
  LogOut,
  X,
  Receipt,
  Gift,
  MessageCircle,
  Send,
  MessageSquare,
} from "lucide-react";

const links = [
  {
    name: "Dashboard",
    href: "/participant",
    icon: LayoutDashboard,
  },
  {
    name: "Surveys",
    href: "/participant/surveys",
    icon: ClipboardList,
  },
  {
    name: "Tasks",
    href: "/participant/tasks",
    icon: ListChecks,
  },
  {
    name: "Rewards",
    href: "/participant/rewards",
    icon: Gift,
  },
  {
    name: "Wallet",
    href: "/participant/wallet",
    icon: Wallet,
  },
  {
    name: "Transactions",
    href: "/participant/transactions",
    icon: Receipt,
  },
  {
    name: "Referrals",
    href: "/participant/referrals",
    icon: Users,
  },
  {
    name: "Profile",
    href: "/participant/profile",
    icon: User,
  },
  {
    name: "Settings",
    href: "/participant/settings",
    icon: Settings,
  },
];

const communities = [
  {
    name: "WhatsApp",
    href: "https://chat.whatsapp.com/FGvjEeTws82DAC6ww4m0Cu",
    icon: MessageCircle,
  },
  {
    name: "Telegram",
    href: "https://t.me/opinixearn",
    icon: Send,
  },
  {
    name: "Discord",
    href: "https://discord.gg/fRZnVNMPz",
    icon: MessageSquare,
  },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const router = useRouter();

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error(error);
      return;
    }

    router.push("/auth/login");
    router.refresh();
  }

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed lg:sticky
          top-0
          left-0
          z-50
          h-dvh
          w-64
          bg-slate-900
          text-white
          flex
          flex-col
          transition-transform
          duration-300
          ${
            open ? "translate-x-0" : "-translate-x-full"
          }
          lg:translate-x-0
        `}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 p-6">
          <div>
            <h1 className="text-2xl font-bold text-blue-400">
              OPINIX
            </h1>

            <p className="mt-1 text-xs text-slate-400">
              Earn • Learn • Grow
            </p>
          </div>

          <button
            onClick={onClose}
            className="lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={22} />
          </button>
        </div>

        {/* Navigation + Community */}
        <div className="flex-1 overflow-y-auto">
          <nav className="space-y-2 p-4">
            {links.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={onClose}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-300 transition hover:bg-slate-800 hover:text-white"
                >
                  <Icon size={20} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Community */}
          <div className="px-4 pb-4">
            <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-3">
              <p className="mb-3 px-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Join our community
              </p>

              <div className="space-y-1">
                {communities.map((community) => {
                  const Icon = community.icon;

                  return (
                    <a
                      key={community.name}
                      href={community.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white"
                    >
                      <Icon size={18} />
                      <span>{community.name}</span>
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Logout */}
        <div className="border-t border-slate-800 p-4">
          <button
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-500 py-3 font-semibold transition hover:bg-red-600"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
