import { unstable_cache } from "next/cache";
import { admin } from "@/lib/supabase/admin";
import {
  MIN_WITHDRAWAL,
  FIRST_WITHDRAWAL_MIN,
  money,
} from "@/lib/withdrawals";

// -----------------------------------------
// Truthful landing stats — pulled live from
// our own database, revalidated hourly.
// No made-up marketing numbers.
// -----------------------------------------

const getLiveStats = unstable_cache(
  async () => {
    try {
      const { count } = await admin
        .from("profiles")
        .select("id", { count: "exact", head: true });

      return { members: count ?? 0 };
    } catch {
      // Never break the landing page over a stat.
      return { members: 0 };
    }
  },
  ["landing-stats"],
  { revalidate: 60 * 60 }
);

export default async function Stats() {
  const { members } = await getLiveStats();

  const stats = [
    {
      value: members.toLocaleString(),
      label: "Members earning with us",
    },
    {
      value: money(MIN_WITHDRAWAL),
      label: `Cash-out minimum (${money(FIRST_WITHDRAWAL_MIN)} first time)`,
    },
  ];

  return (
    <section className="bg-slate-900 px-6 py-14 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="grid gap-10 text-center sm:grid-cols-2">
          {stats.map((stat) => (
            <div key={stat.label}>
              <p className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-5xl">
                {stat.value}
              </p>

              <p className="mt-2 text-sm font-medium uppercase tracking-wider text-slate-400">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-10 text-center text-xs font-medium tracking-wide text-slate-500">
          Real numbers, straight from our database.
          We&apos;re early — and we&apos;re honest.
        </p>
      </div>
    </section>
  );
}
