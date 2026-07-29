import Link from "next/link";
import { User } from "@supabase/supabase-js";

interface NavbarProps {
  user: User | null;
  role: string | null;
}

export default function Navbar({
  user,
  role,
}: NavbarProps) {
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
          className="text-2xl font-bold text-blue-600"
        >
          InfoConnect
        </Link>

        <nav className="hidden items-center gap-8 lg:flex">

          <a href="#features" className="hover:text-blue-600">
            Features
          </a>

          <a href="#how-it-works" className="hover:text-blue-600">
            How It Works
          </a>

          <a href="#companies" className="hover:text-blue-600">
            For Companies
          </a>

          <a href="#faq" className="hover:text-blue-600">
            FAQ
          </a>

          <a href="#contact" className="hover:text-blue-600">
            Contact
          </a>

        </nav>

        <div className="flex items-center gap-4">

          {!user ? (
            <>
              <Link
                href="/auth/login"
                className="font-medium text-slate-700 hover:text-blue-600"
              >
                Login
              </Link>

              <Link
                href="/auth/signup?role=participant"
                className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
              >
                Get Started
              </Link>
            </>
          ) : (
            <Link
              href={dashboardLink}
              className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
            >
              Dashboard
            </Link>
          )}

        </div>

      </div>

    </header>
  );
}