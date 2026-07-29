import DashboardLayout from "@/components/dashboard/dashboardlayout";
import SurveyList from "@/components/surveys/SurveyList"

export default function SurveysPage() {
  return (
    <DashboardLayout>
      <div className="space-y-8">

        <div>

          <h1 className="text-4xl font-bold">
            Available Surveys
          </h1>

          <p className="mt-2 text-slate-500">
            Complete surveys and earn rewards.
          </p>

        </div>

        <SurveyList />

      </div>
    </DashboardLayout>
  );
}