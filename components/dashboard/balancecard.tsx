interface BalanceCardProps {
  balance: number;
}

export default function BalanceCard({
  balance,
}: BalanceCardProps) {
  return (
    <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-8 shadow-lg">

      <p className="text-blue-100">
        Available Balance
      </p>

      <h2 className="mt-2 text-5xl font-bold">
        ${balance.toFixed(2)}
      </h2>

      <p className="mt-4 text-blue-100">
        Complete surveys to start earning.
      </p>

    </div>
  );
}