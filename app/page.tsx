import { createClient } from "@/lib/supabase/server";

import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import Stats from "@/components/landing/Stats";
import HowItWorks from "@/components/landing/HowItWorks";
import Features from "@/components/landing/Features";
import ForParticipants from "@/components/landing/ForParticipants";
import ForBusinesses from "@/components/landing/ForBusinesses";
import CTA from "@/components/landing/CTA";
import FAQ from "@/components/landing/FAQ";
import Community from "@/components/landing/Community";
import Contact from "@/components/landing/Contact";
import Footer from "@/components/landing/Footer";
import Reveal from "@/components/landing/Reveal";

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

      <Stats />

      <Reveal>
        <HowItWorks />
      </Reveal>

      <Features />

      <Reveal>
        <ForParticipants />
      </Reveal>

      <Reveal>
        <ForBusinesses />
      </Reveal>

      <CTA user={user} role={role} />

      <Reveal>
        <FAQ />
      </Reveal>

      <Community />

      <Reveal>
        <Contact />
      </Reveal>

      <Footer />
    </main>
  );
}
