import { ReactNode } from "react";

interface WalletCardProps {
  title: string;
  amount: number;
  icon?: ReactNode;
  color?: string;
}

export default function WalletCard({
  title,
  amount,
  icon,
  color = "from-blue-600 to-indigo-600",
}: WalletCardProps) {
  return (
    <div
      className={`rounded-2xl bg-gradient-to-r ${color} p-6 text-white shadow-lg transition hover:scale-[1.02]`}
    >
      <div className="flex items-center justify-between">

        <div>

          <p className="text-sm opacity-80">
            {title}
          </p>

          <h2 className="mt-3 text-4xl font-bold">
            ${amount.toFixed(2)}
          </h2>

        </div>

        <div className="rounded-xl bg-white/20 p-4">
          {icon}
        </div>

      </div>

    </div>
  );
}