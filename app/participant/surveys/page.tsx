import Link from "next/link";
import DashboardLayout from "@/components/dashboard/dashboardlayout";
import SurveyList from "@/components/surveys/SurveyList";

const providers = [
  {
    name: "RapidoReach",
    description: "Complete paid surveys and earn rewards.",
    href: "/participant/surveys/rapidoreach",
<<<<<<< HEAD
    logo: "surveys/rapidoreach.png",
=======
    logo: "/participant/surveys/rapidoreach.png",
>>>>>>> ce14563edbdc0d725e8533aaa4edb02cb2567f67
  },
  {
    name: "TheoremReach",
    description:
      "Discover available surveys and earn while sharing your opinions.",
    href: "/participant/surveys/theoremreach",
    logo: "/providers/theoremreach.png",
  },
  {
    name: "Wannads",
    description:
      "Earn rewards through surveys and other earning opportunities.",
    href: "/participant/surveys/wannads",
    logo: "/providers/wannads.png",
  },
];

export default function SurveysPage() {
  return (
    <DashboardLayout>
      <div className="space-y-10">
        {/* Header */}
        <div className="border-b border-slate-200 pb-6">
          <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
            Earn with Surveys
          </h1>

          <p className="mt-3 max-w-2xl text-sm text-slate-500 sm:text-base">
            Choose from our survey partners or complete surveys directly
            through InfoConnect. More earning opportunities will be added
            over time.
          </p>
        </div>

        {/* Survey Providers */}
        <section>
          <div className="mb-5">
            <h2 className="text-xl font-semibold text-slate-900 sm:text-2xl">
              Survey Providers
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Choose a provider to see the earning opportunities available
              to you.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {providers.map((provider) => (
              <Link
                key={provider.name}
                href={provider.href}
                className="group block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md active:scale-[0.99]"
              >
                {/* Provider logo */}
                <div className="flex h-28 items-center justify-center rounded-xl bg-slate-50 p-5">
                  <img
                    src={provider.logo}
                    alt={`${provider.name} logo`}
                    className="max-h-16 w-auto max-w-[180px] object-contain"
                  />
                </div>

                {/* Provider information */}
                <div className="mt-5">
                  <h3 className="text-lg font-semibold text-slate-900">
                    {provider.name}
                  </h3>

                  <p className="mt-2 min-h-[42px] text-sm leading-6 text-slate-500">
                    {provider.description}
                  </p>
                </div>

                {/* Start button */}
                <div className="mt-5 flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-900">
                    Start earning
                  </span>

                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-white transition-transform duration-200 group-hover:translate-x-1">
                    →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* InfoConnect's own surveys */}
        <section>
          <div className="border-t border-slate-200 pt-8">
            <div className="mb-5">
              <h2 className="text-xl font-semibold text-slate-900 sm:text-2xl">
                InfoConnect Surveys
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Surveys created and provided directly through InfoConnect.
              </p>
            </div>

            <SurveyList />
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
