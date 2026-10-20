import { admin } from "@/lib/supabase/admin";
import {
  WHATSAPP_JOIN_REWARD,
  WHATSAPP_GROUP_LINK,
} from "@/lib/rewards";

export default async function AdminWhatsAppJoinsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;

  const { data: claims, error } = await admin
    .from("whatsapp_join_requests")
    .select(`
      id,
      user_id,
      phone,
      status,
      created_at,
      reviewed_at
    `)
    .order("created_at", {
      ascending: false,
    });

  if (error) {
    console.error(
      "Admin whatsapp joins error:",
      error
    );
  }

  const rows = claims || [];

  const userIds = [
    ...new Set(rows.map((row) => row.user_id)),
  ];

  const { data: profiles } =
    userIds.length > 0
      ? await admin
          .from("profiles")
          .select("id, full_name, country")
          .in("id", userIds)
      : { data: [] };

  const profileMap = new Map(
    (profiles || []).map((profile) => [
      profile.id,
      profile,
    ])
  );

  const pending = rows.filter(
    (row) => row.status === "pending"
  );

  const reviewed = rows.filter(
    (row) => row.status !== "pending"
  );

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-slate-900">
            WhatsApp Join Claims
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Check each number against the{" "}
            <a
              href={WHATSAPP_GROUP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-emerald-600 hover:underline"
            >
              group participant list
            </a>
            {" "}before verifying. Verifying pays a one-time{" "}
            <span className="font-semibold">
              ${WHATSAPP_JOIN_REWARD.toFixed(2)}
            </span>{" "}
            reward to the member.
          </p>

          {pending.length > 0 && (
            <span className="mt-3 inline-flex rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-700">
              {pending.length} waiting for review
            </span>
          )}

          {params?.verified && (
            <div className="mt-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
              Claim verified — reward credited.
            </div>
          )}

          {params?.declined && (
            <div className="mt-4 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm font-medium text-orange-700">
              Claim declined — the member was notified and
              can re-claim after joining.
            </div>
          )}
        </div>

        {/* Pending */}
        <section className="space-y-4">
          {pending.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
              No claims waiting. 🎉
            </div>
          ) : (
            pending.map((claim) => {
              const profile = profileMap.get(
                claim.user_id
              );

              return (
                <div
                  key={claim.id}
                  className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-lg font-bold text-slate-900">
                        {profile?.full_name ||
                          "Unknown member"}
                      </p>

                      <p className="mt-0.5 text-sm text-slate-500">
                        {profile?.country || "—"} · claimed{" "}
                        {new Date(
                          claim.created_at
                        ).toLocaleString()}
                      </p>

                      <p className="mt-2 rounded-lg bg-slate-900 px-3 py-2 font-mono text-base font-bold tracking-wide text-emerald-300">
                        {claim.phone}
                      </p>
                    </div>

                    <div className="flex shrink-0 gap-3">
                      <form
                        action={`/api/admin/whatsapp-joins/${claim.id}/review`}
                        method="POST"
                      >
                        <input
                          type="hidden"
                          name="action"
                          value="verify"
                        />

                        <button
                          type="submit"
                          className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700"
                        >
                          In the group — verify
                        </button>
                      </form>

                      <form
                        action={`/api/admin/whatsapp-joins/${claim.id}/review`}
                        method="POST"
                      >
                        <input
                          type="hidden"
                          name="action"
                          value="decline"
                        />

                        <button
                          type="submit"
                          className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
                        >
                          Not found
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </section>

        {/* Recently reviewed */}
        {reviewed.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-4 text-lg font-bold text-slate-900">
              Recently reviewed
            </h2>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              {reviewed.slice(0, 20).map((claim) => {
                const profile = profileMap.get(
                  claim.user_id
                );

                return (
                  <div
                    key={claim.id}
                    className="flex items-center justify-between gap-4 border-b border-slate-100 p-4 last:border-b-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-800">
                        {profile?.full_name ||
                          "Unknown member"}
                      </p>

                      <p className="text-sm text-slate-500">
                        {claim.phone}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${
                        claim.status === "verified"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {claim.status}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
