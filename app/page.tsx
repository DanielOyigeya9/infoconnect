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

      <Contact />{/* Community Section */}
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
        Join thousands of people building their earning journey with Opinix.
        Get updates, new opportunities, announcements, and community news.
      </p>
    </div>

    <div className="mx-auto mt-12 grid max-w-5xl gap-6 md:grid-cols-3">

      {/* WhatsApp */}
      <a
        href="https://chat.whatsapp.com/FGvjEeTws82DAC6ww4m0Cu"
        target="_blank"
        rel="noopener noreferrer"
        className="group flex items-center gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
      >
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#E8FFF0]">
          <img
            src="https://cdn.simpleicons.org/whatsapp/25D366"
            alt="WhatsApp"
            className="h-9 w-9"
          />
        </div>

        <div className="min-w-0">
          <h3 className="text-lg font-bold text-slate-900">
            WhatsApp
          </h3>

          <p className="mt-1 text-sm leading-6 text-slate-500">
            Join our WhatsApp community.
          </p>

          <span className="mt-3 inline-block text-sm font-semibold text-[#25D366]">
            Join Community →
          </span>
        </div>
      </a>

      {/* Telegram */}
      <a
        href="https://t.me/opinixearn"
        target="_blank"
        rel="noopener noreferrer"
        className="group flex items-center gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
      >
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#EAF7FF]">
          <img
            src="https://cdn.simpleicons.org/telegram/26A5E4"
            alt="Telegram"
            className="h-9 w-9"
          />
        </div>

        <div className="min-w-0">
          <h3 className="text-lg font-bold text-slate-900">
            Telegram
          </h3>

          <p className="mt-1 text-sm leading-6 text-slate-500">
            Get earning updates on Telegram.
          </p>

          <span className="mt-3 inline-block text-sm font-semibold text-[#26A5E4]">
            Join Telegram →
          </span>
        </div>
      </a>

      {/* Discord */}
      <a
        href="https://discord.gg/fRZnVNMPz"
        target="_blank"
        rel="noopener noreferrer"
        className="group flex items-center gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
      >
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#F0F0FF]">
          <img
            src="https://cdn.simpleicons.org/discord/5865F2"
            alt="Discord"
            className="h-9 w-9"
          />
        </div>

        <div className="min-w-0">
          <h3 className="text-lg font-bold text-slate-900">
            Discord
          </h3>

          <p className="mt-1 text-sm leading-6 text-slate-500">
            Connect with the Opinix community.
          </p>

          <span className="mt-3 inline-block text-sm font-semibold text-[#5865F2]">
            Join Server →
          </span>
        </div>
      </a>

    </div>

    <div className="mt-10 text-center">
      <p className="text-sm text-slate-500">
        Can’t find your country on Opinix?
        <span className="font-medium text-slate-700">
          {" "}
          Let us know in the comments or contact us through our website.
        </span>
      </p>
    </div>
  </div>
</section>

      <Footer />
    </main>
  );
}
