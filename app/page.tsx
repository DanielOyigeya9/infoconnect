import { createClient } from "@/lib/supabase/server";

import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import Stats from "@/components/landing/Stats";
import Features from "@/components/landing/Features";
import HowItWorks from "@/components/landing/HowItWorks";
import FAQ from "@/components/landing/FAQ";
import CTA from "@/components/landing/CTA";
import Footer from "@/components/landing/Footer";
import ForBusinesses from "@/components/landing/ForBusinesses";
import ForParticipants from "@/components/landing/ForParticipants";
import Contact from "@/components/landing/Contact";

export default async function HomePage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let role: string | null = null;

  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    role = profile?.role ?? null;
  }

  return (
    <main className="overflow-x-hidden bg-white">
      <Navbar user={user} role={role} />

      <Hero user={user} role={role} />

      <ForBusinesses />

      <ForParticipants />

      <HowItWorks />

      <FAQ />

      <Contact />

      {/* Community Section */}
      <section className="border-t border-slate-200 bg-slate-50 px-6 py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-blue-600">
              Stay Connected
            </p>

            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Join the Opinix Community
            </h2>

            <p className="mt-4 text-base leading-7 text-slate-600 sm:text-lg">
              Join our community to stay updated on new opportunities,
              announcements, earning activities, and everything happening
              across Opinix.
            </p>
          </div>

          <div className="mx-auto mt-10 grid max-w-4xl gap-5 sm:grid-cols-3">
            {/* WhatsApp */}
            <a
              href="https://chat.whatsapp.com/FGvjEeTws82DAC6ww4m0Cu"
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-2xl">
                💬
              </div>

              <h3 className="mt-4 text-lg font-semibold text-slate-900">
                WhatsApp
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Join the Opinix community on WhatsApp.
              </p>

              <span className="mt-4 inline-block text-sm font-semibold text-green-600">
                Join Community →
              </span>
            </a>

            {/* Telegram */}
            <a
              href="https://t.me/opinixearn"
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sky-100 text-2xl">
                ✈️
              </div>

              <h3 className="mt-4 text-lg font-semibold text-slate-900">
                Telegram
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Get Opinix updates and opportunities on Telegram.
              </p>

              <span className="mt-4 inline-block text-sm font-semibold text-sky-600">
                Join Telegram →
              </span>
            </a>

            {/* Discord */}
            <a
              href="https://discord.gg/fRZnVNMPz"
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100 text-2xl">
                🎮
              </div>

              <h3 className="mt-4 text-lg font-semibold text-slate-900">
                Discord
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Connect with other Opinix members on Discord.
              </p>

              <span className="mt-4 inline-block text-sm font-semibold text-indigo-600">
                Join Server →
              </span>
            </a>
          </div>

          <div className="mt-10 text-center">
            <p className="text-sm text-slate-500">
              Can’t find your country on Opinix?
              <span className="font-medium text-slate-700">
                {" "}
                contact us through our website.
              </span>
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
