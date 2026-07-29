import DashboardLayout from "@/components/dashboard/dashboardlayout";
import TransactionCard from "@/components/dashboard/TransactionCard";
import { createClient } from "@/lib/supabase/server";

export default async function TransactionsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <DashboardLayout>
        <div className="p-6">
          <h1 className="text-2xl font-bold">
            Please log in
          </h1>
        </div>
      </DashboardLayout>
    );
  }

  const { data: transactions, error } = await supabase
    .from("transactions")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error(error);
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">

        <div>
          <h1 className="text-4xl font-bold">
            Transactions
          </h1>

          <p className="mt-2 text-slate-500">
            View all your earnings and withdrawals.
          </p>
        </div>

        <div className="space-y-4">

          {transactions && transactions.length > 0 ? (
            transactions.map((transaction) => (
              <TransactionCard
                key={transaction.id}
                title={transaction.source}
                date={new Date(transaction.created_at).toLocaleString()}
                amount={`${
                  transaction.type === "credit" ? "+" : "-"
                }$${Number(transaction.amount).toFixed(2)}`}
                type={transaction.type}
              />
            ))
          ) : (
            <div className="rounded-xl border bg-white p-8 text-center text-slate-500">
              No transactions yet.
            </div>
          )}

        </div>

      </div>
    </DashboardLayout>
  );
}