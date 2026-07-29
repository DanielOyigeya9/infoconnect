"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import { supabase } from "@/lib/supabase/client";

import AuthLayout from "@/components/auth/AuthLayout";
import AuthCard from "@/components/auth/AuthCard";
import AuthInput from "@/components/auth/AuthInput";
import PasswordInput from "@/components/auth/PasswordInput";
import AuthButton from "@/components/auth/AuthButton";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

   toast.success("Welcome back!");

setTimeout(() => {
  router.push("/participant");
}, 800);
  }

  return (
    <AuthLayout>
      <AuthCard
        title="Welcome Back 👋"
        subtitle="Login to continue earning rewards with InfoConnect."
      >
        <form onSubmit={handleLogin} className="space-y-5">

          <AuthInput
            label="Email Address"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <PasswordInput
            label="Password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <div className="flex items-center justify-end">

           <Link
  href="/auth/forgot-password"
  className="text-sm text-blue-600 hover:underline"
>
  Forgot Password?
</Link>

          </div>

          <AuthButton
            type="submit"
            loading={loading}
          >
            Continue
          </AuthButton>

          <p className="text-center text-sm text-slate-500">

            Don't have an account?{" "}

            <Link
              href="/auth/signup"
              className="font-semibold text-blue-600 hover:underline"
            >
              Create Account
            </Link>

          </p>

        </form>
      </AuthCard>
    </AuthLayout>
  );
}