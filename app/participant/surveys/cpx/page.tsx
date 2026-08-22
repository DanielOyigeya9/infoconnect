import DashboardLayout from "@/components/dashboard/dashboardlayout";

export default function CPXPage() {
  return (
    <DashboardLayout>

      <div className="rounded-2xl bg-white p-8 shadow">

        <h1 className="text-3xl font-bold">
          CPX Research
        </h1>

        <p className="mt-4 text-slate-500">
          The CPX Offerwall will appear here.
        </p>

        <div className="mt-8 rounded-xl border-2 border-dashed border-slate-300 p-20 text-center text-slate-400">
          CPX Widget Placeholder
        </div>

      </div>

    </DashboardLayout>
  );
}