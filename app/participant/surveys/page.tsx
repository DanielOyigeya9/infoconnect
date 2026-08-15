import DashboardLayout from "@/components/dashboard/dashboardlayout";
import SurveyList from "@/components/surveys/SurveyList";

export default function SurveysPage() {
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="border-b border-slate-200 pb-6">
          <h1 className="text-4xl font-bold text-slate-900">
            Earn with Surveys
          </h1>

          <p className="mt-3 text-slate-500 max-w-2xl">
            Complete surveys from trusted partners and get paid directly into
            your wallet. New survey providers will be added over time to
            maximize your earning opportunities.
          </p>
        </div>

        <SurveyList />
      </div>
    </DashboardLayout>
  );
}