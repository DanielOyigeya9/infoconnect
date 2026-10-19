import Link from "next/link";
import {
  ClipboardCheck,
  Wallet,
  Globe2,
  ShieldCheck,
} from "lucide-react";

const benefits = [
  {
    title: "Complete Surveys",
    description:
      "Answer surveys that match your profile and help businesses, researchers, and organizations make better decisions.",
    icon: ClipboardCheck,
  },
  {
    title: "Earn Rewards",
    description:
      "Receive rewards for every approved survey you complete and watch your balance grow over time.",
    icon: Wallet,
  },
  {
    title: "Join From Anywhere",
    description:
      "OPINIX is open to participants worldwide, allowing you to earn regardless of where you live.",
    icon: Globe2,
  },
  {
    title: "Secure Withdrawals",
    description:
      "Request withdrawals safely through supported payment methods with transparent approval and payment tracking.",
    icon: ShieldCheck,
  },
];

const steps = [
  {
    number: "01",
    title: "Create Your Account",
    description:
      "Sign up for free and complete your participant profile.",
  },
  {
    number: "02",
    title: "Complete Surveys",
    description:
      "Answer surveys that match your interests and qualifications.",
  },
  {
    number: "03",
    title: "Earn Rewards",
    description:
      "Approved surveys increase your wallet balance automatically.",
  },
  {
    number: "04",
    title: "Request Payment",
    description:
      "Submit a withdrawal request whenever you're ready to cash out.",
  },
];

export default function ForParticipants() {
  return (
    <section
      id="participants"
      className="scroll-mt-24 py-28 bg-white"
    >
      <div className="mx-auto max-w-7xl px-6">

        {/* Heading */}

        <div className="mx-auto max-w-3xl text-center">

          <span className="rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-700">
            For Participants
          </span>

          <h2 className="mt-6 text-5xl font-bold tracking-tight text-slate-900">
            Earn Rewards
            <span className="text-blue-600">
              {" "}By Sharing Your Opinions
            </span>
          </h2>

          <p className="mt-6 text-lg leading-8 text-slate-600">
            Complete surveys from trusted businesses and researchers,
            earn rewards for your participation, and manage everything
            through your personal dashboard.
          </p>

        </div>

        {/* Benefits */}

        <div className="mt-20 grid gap-8 md:grid-cols-2">

          {benefits.map((benefit) => {

            const Icon = benefit.icon;

            return (

              <div
                key={benefit.title}
                className="group rounded-3xl border border-slate-200 bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-blue-200 hover:shadow-xl"
              >

                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">

                  <Icon size={30} />

                </div>

                <h3 className="mt-8 text-2xl font-bold text-slate-900">
                  {benefit.title}
                </h3>

                <p className="mt-4 leading-7 text-slate-600">
                  {benefit.description}
                </p>

              </div>

            );

          })}

        </div>

        {/* Timeline */}

        <div className="mt-24">

          <h3 className="text-center text-4xl font-bold text-slate-900">
            How It Works
          </h3>

          <div className="mt-14 grid gap-8 md:grid-cols-4">

            {steps.map((step) => (

              <div
                key={step.number}
                className="relative rounded-3xl border border-slate-200 bg-slate-50 p-8 text-center"
              >

                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-xl font-bold text-white">

                  {step.number}

                </div>

                <h4 className="mt-6 text-xl font-bold text-slate-900">
                  {step.title}
                </h4>

                <p className="mt-3 text-slate-600 leading-7">
                  {step.description}
                </p>

              </div>

            ))}

          </div>

        </div>

        {/* CTA */}

        <div className="mt-24 rounded-3xl bg-gradient-to-r from-green-600 to-emerald-600 p-12 text-center text-white">

          <h3 className="text-4xl font-bold">
            Ready to Start Earning?
          </h3>

          <p className="mx-auto mt-5 max-w-2xl text-lg text-green-100">
            Join participants from around the world and start earning
            rewards by completing surveys that match your profile.
          </p>

          <Link
            href="/auth/signup?role=participant"
            className="mt-10 inline-flex rounded-2xl bg-white px-8 py-4 text-lg font-semibold text-green-700 transition hover:scale-105"
          >
            Start Earning Today
          </Link>

        </div>

      </div>
    </section>
  );
}