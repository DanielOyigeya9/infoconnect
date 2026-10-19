import {
  Wallet,
  Flame,
  CalendarClock,
  Users,
  ShieldCheck,
  Globe,
} from "lucide-react";

const reasons = [
  {
    icon: Wallet,
    title: "Real money, not points",
    description:
      "Every reward lands straight in your OPINIX wallet as cash you can withdraw — no fake coins, no fine print.",
    accent: "bg-blue-50 text-blue-600",
  },
  {
    icon: Flame,
    title: "Daily Spin & Streaks",
    description:
      "Spin the free wheel every day to grow your streak and multiply every reward you earn — up to 2x.",
    accent: "bg-orange-50 text-orange-500",
  },
  {
    icon: CalendarClock,
    title: "Cash-out day, every month",
    description:
      "Withdrawal windows open on schedule with live countdowns and final-call alerts, so you never miss a payout.",
    accent: "bg-green-50 text-green-600",
  },
  {
    icon: Users,
    title: "Get paid to invite friends",
    description:
      "Share your referral code and earn a bonus every time a friend completes their first survey.",
    accent: "bg-purple-50 text-purple-600",
  },
  {
    icon: Globe,
    title: "Trusted global providers",
    description:
      "Surveys come from established international research platforms, so your opinions reach real companies.",
    accent: "bg-cyan-50 text-cyan-600",
  },
  {
    icon: ShieldCheck,
    title: "Your data stays yours",
    description:
      "We never sell your personal information. Answer honestly, earn fairly, and stay in control.",
    accent: "bg-slate-100 text-slate-700",
  },
];

export default function Features() {
  return (
    <section id="features" className="scroll-mt-24 bg-slate-50 px-6 py-20 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-blue-600">
            Why OPINIX
          </p>

          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Built to reward you, not waste your time
          </h2>

          <p className="mt-4 text-lg text-slate-600">
            Everything on OPINIX is designed around one idea:
            your opinions have real value.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {reasons.map((reason) => {
            const Icon = reason.icon;

            return (
              <div
                key={reason.title}
                className="group rounded-3xl border border-slate-200 bg-white p-8 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
              >
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl ${reason.accent} transition-transform duration-200 group-hover:scale-110`}
                >
                  <Icon size={24} />
                </div>

                <h3 className="mt-6 text-xl font-bold text-slate-900">
                  {reason.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {reason.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
