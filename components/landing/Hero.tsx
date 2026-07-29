import Link from "next/link";
import { User } from "@supabase/supabase-js";

interface HeroProps {
  user: User | null;
  role: string | null;
}

export default function Hero({
  user,
  role,
}: HeroProps) {

  let dashboardLink = "/participant";

  if (role === "admin") {
    dashboardLink = "/admin";
  }

  return (

    <section className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-100">

      <div className="mx-auto max-w-4xl px-6 text-center">

        <h1 className="text-6xl font-extrabold text-slate-900">

          Get Paid For

          <span className="text-blue-600">
            {" "}Your Opinions
          </span>

        </h1>

        <p className="mt-8 text-xl text-slate-600">

          Join thousands of participants completing surveys
          and earning rewards from companies around the world.

        </p>

        <div className="mt-12 flex justify-center gap-6">

          {!user ? (

            <>
              <Link
                href="/auth/signup?role=participant"
                className="rounded-xl bg-blue-600 px-8 py-4 text-lg font-semibold text-white transition hover:bg-blue-700"
              >
                Start Earning
              </Link>

              <Link
                href="/auth/login"
                className="rounded-xl border border-blue-600 px-8 py-4 text-lg font-semibold text-blue-600 transition hover:bg-blue-50"
              >
                Login
              </Link>
            </>

          ) : (

            <Link
              href={dashboardLink}
              className="rounded-xl bg-blue-600 px-8 py-4 text-lg font-semibold text-white transition hover:bg-blue-700"
            >
              Go To Dashboard
            </Link>

          )}

        </div>

      </div>

    </section>

  );

}