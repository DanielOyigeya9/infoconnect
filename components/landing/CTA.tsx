import Link from "next/link";
import { User } from "@supabase/supabase-js";

interface CTAProps {
  user: User | null;
  role: string | null;
}

export default function CTA({
  user,
  role,
}: CTAProps) {
  let dashboardLink = "/participant";

  if (role === "admin") {
    dashboardLink = "/admin";
  }

  return (
    <section
      id="cta"
      className="bg-gradient-to-r from-blue-600 to-indigo-700 py-24 text-white"
    >
      <div className="mx-auto max-w-6xl px-6">

        <div className="grid gap-12 lg:grid-cols-2">

          {/* Participants */}

          <div className="rounded-3xl bg-white/10 p-8 backdrop-blur">

            <h2 className="text-3xl font-bold">
              Earn Money Completing Surveys
            </h2>

            <p className="mt-4 text-blue-100">
              Be one of the first to earn rewards by
              sharing your opinions with companies
              worldwide.
            </p>

            <div className="mt-8">

              {!user ? (
                <Link
                  href="/auth/signup?role=participant"
                  className="inline-flex rounded-xl bg-white px-6 py-3 font-semibold text-blue-700 transition hover:bg-slate-100"
                >
                  Start Earning
                </Link>
              ) : (
                <Link
                  href={dashboardLink}
                  className="inline-flex rounded-xl bg-white px-6 py-3 font-semibold text-blue-700 transition hover:bg-slate-100"
                >
                  Go To Dashboard
                </Link>
              )}

            </div>

          </div>

          {/* Companies */}

          <div className="rounded-3xl bg-white/10 p-8 backdrop-blur">

            <h2 className="text-3xl font-bold">
              Need Research Participants?
            </h2>

            <p className="mt-4 text-blue-100">
              Launch surveys, collect high-quality responses,
              and receive export-ready data from verified participants.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">

              <Link
                href="https://calendly.com/oyigeyadan/survey-request"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-white px-6 py-3 font-semibold text-blue-700 transition hover:bg-slate-100"
              >
                Book a Call
              </Link>

              <Link
                href="#contact"
                className="rounded-xl border border-white px-6 py-3 font-semibold text-white transition hover:bg-white/10"
              >
                Contact Us
              </Link>

            </div>

          </div>

        </div>

      </div>
    </section>
  );
}