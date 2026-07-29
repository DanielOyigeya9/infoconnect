import {
  Building2,
  Users,
  ClipboardCheck,
  BarChart3,
  Wallet,
} from "lucide-react";

const steps = [
  {
    icon: Building2,
    title: "Businesses Submit Surveys",
    description:
      "Businesses and researchers tell us about the audience they want to reach.",
  },
  {
    icon: Users,
    title: "We Match Participants",
    description:
      "InfoConnect connects the survey with participants who fit the required profile.",
  },
  {
    icon: ClipboardCheck,
    title: "Participants Complete Surveys",
    description:
      "Participants answer surveys and their submissions are reviewed for quality.",
  },
  {
    icon: BarChart3,
    title: "Businesses Receive Results",
    description:
      "Completed responses are organized and delivered in clean, ready-to-use datasets.",
  },
  {
    icon: Wallet,
    title: "Participants Get Rewarded",
    description:
      "Approved surveys are credited to participants' wallets and can be withdrawn securely.",
  },
];

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="py-28 bg-white"
    >
      <div className="mx-auto max-w-7xl px-6">

        <div className="mx-auto max-w-3xl text-center">

          <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
            How It Works
          </span>

          <h2 className="mt-6 text-5xl font-bold text-slate-900">
            How
            <span className="text-blue-600">
              {" "}InfoConnect
            </span>
            {" "}Works
          </h2>

          <p className="mt-6 text-lg text-slate-600">
            InfoConnect connects businesses looking for quality survey
            responses with participants who earn rewards for sharing
            their opinions.
          </p>

        </div>

        <div className="relative mt-24">

          <div className="absolute left-1/2 top-0 hidden h-full w-1 -translate-x-1/2 bg-slate-200 lg:block"></div>

          <div className="space-y-16">

            {steps.map((step, index) => {

              const Icon = step.icon;

              return (

                <div
                  key={step.title}
                  className={`flex flex-col items-center gap-10 lg:flex-row ${
                    index % 2 === 1
                      ? "lg:flex-row-reverse"
                      : ""
                  }`}
                >

                  <div className="w-full lg:w-1/2">

                    <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm transition hover:shadow-xl">

                      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">

                        <Icon size={30} />

                      </div>

                      <h3 className="mt-6 text-2xl font-bold">
                        {step.title}
                      </h3>

                      <p className="mt-4 leading-7 text-slate-600">
                        {step.description}
                      </p>

                    </div>

                  </div>

                  <div className="relative z-10 hidden lg:flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-xl font-bold text-white">
                    {index + 1}
                  </div>

                  <div className="hidden lg:block w-1/2"></div>

                </div>

              );

            })}

          </div>

        </div>

      </div>
    </section>
  );
}