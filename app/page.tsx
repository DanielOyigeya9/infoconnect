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

      <Navbar
        user={user}
        role={role}
      />

      <Hero
        user={user}
        role={role}
      />

      <ForBusinesses />

      <ForParticipants />

      <HowItWorks />

      <FAQ />

      <Contact />

      <Footer />

    </main>

  );

}