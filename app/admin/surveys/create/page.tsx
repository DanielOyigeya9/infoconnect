import SurveyForm from "@/components/admin/SurveyForm";

export default function CreateSurveyPage() {
  return (
    <div className="mx-auto max-w-4xl p-8">

      <h1 className="mb-8 text-4xl font-bold">
        Create Survey
      </h1>

      <SurveyForm />

    </div>
  );
}