import { ArrowDownLeft, ArrowUpRight } from "lucide-react";

interface TransactionCardProps {
  title: string;
  date: string;
  amount: string;
  type: "credit" | "debit";
}

export default function TransactionCard({
  title,
  date,
  amount,
  type,
}: TransactionCardProps) {
  const isCredit = type === "credit";

  return (
    <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition">

      <div className="flex items-center gap-4">

        <div
          className={`rounded-full p-3 ${
            isCredit
              ? "bg-green-100 text-green-600"
              : "bg-red-100 text-red-600"
          }`}
        >
          {isCredit ? (
            <ArrowDownLeft size={20} />
          ) : (
            <ArrowUpRight size={20} />
          )}
        </div>

        <div>
          <h3 className="font-semibold">{title}</h3>
          <p className="text-sm text-slate-500">{date}</p>
        </div>

      </div>

      <span
        className={`font-bold ${
          isCredit ? "text-green-600" : "text-red-600"
        }`}
      >
        {amount}
      </span>

    </div>
  );
}