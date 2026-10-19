"use client";

import { useState } from "react";
import Link from "next/link";
import { User } from "@supabase/supabase-js";
import { Menu, X } from "lucide-react";

interface NavbarProps {
  user: User | null;
  role: string | null;
}

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "For Participants", href: "#participants" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "For Companies", href: "#companies" },
  { label: "FAQ", href: "#faq" },
  { label: "Contact", href: "#contact" },
];

export default function Navbar({ user, role }: NavbarProps) {
  const [open, setOpen] = useState(false);

  let dashboardLink = "/auth/login";

  if (role === "admin") {
    dashboardLink = "/admin";
  }

  if (role === "participant") {
    dashboardLink = "/participant";
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
        <Link
          href="/"
          className="text-2xl font-extrabold tracking-tight text-blue-600"
        >
          OPINIX
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-8 lg:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-slate-600 transition hover:text-blue-600"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          {!user ? (
            <>
              <Link
                href="/auth/login"
                className="font-medium text-slate-700 transition hover:text-blue-600"
              >
                Login
              </Link>

              <Link
                href="/auth/signup?role=participant"
                className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-md"
              >
                Get Started
              </Link>
            </>
          ) : (
            <Link
              href={dashboardLink}
              className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-md"
            >
              Dashboard
            </Link>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="rounded-xl p-2 text-slate-700 transition hover:bg-slate-100 lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-slate-200 bg-white px-6 pb-6 pt-3 lg:hidden">
          <nav className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-blue-600"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="mt-4 flex flex-col gap-3">
            {!user ? (
              <>
                <Link
                  href="/auth/signup?role=participant"
                  onClick={() => setOpen(false)}
                  className="rounded-xl bg-blue-600 px-5 py-3 text-center font-semibold text-white shadow-sm transition hover:bg-blue-700"
                >
                  Start Earning
                </Link>

                <Link
                  href="/auth/login"
                  onClick={() => setOpen(false)}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-center font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Login
                </Link>
              </>
            ) : (
              <Link
                href={dashboardLink}
                onClick={() => setOpen(false)}
                className="rounded-xl bg-blue-600 px-5 py-3 text-center font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                Go To Dashboard
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
