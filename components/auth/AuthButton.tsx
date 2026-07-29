import { ButtonHTMLAttributes } from "react";

interface AuthButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
}

export default function AuthButton({
  loading,
  children,
  ...props
}: AuthButtonProps) {
  return (
    <button
      {...props}
      className="
        flex
        w-full
        items-center
        justify-center
        rounded-xl
        bg-gradient-to-r
        from-blue-600
        to-cyan-500
        px-5
        py-3
        font-semibold
        text-white
        shadow-lg
        transition-all
        duration-300
        hover:-translate-y-1
        hover:shadow-xl
        disabled:cursor-not-allowed
        disabled:opacity-60
      "
    >
      {loading ? "Please wait..." : children}
    </button>
  );
}