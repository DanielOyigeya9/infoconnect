const stats = [
  { label: "Active teams", value: "2.4k+" },
  { label: "Responses collected", value: "1.8M" },
  { label: "Average satisfaction", value: "4.9/5" },
];

export default function Stats() {
  return (
    <section className="border-y border-slate-200 bg-white/70 px-6 py-12 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
            <p className="text-3xl font-semibold text-slate-900">{stat.value}</p>
            <p className="mt-2 text-sm font-medium text-slate-600">{stat.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
