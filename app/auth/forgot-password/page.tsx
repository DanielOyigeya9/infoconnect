"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase/client";
import { toast } from "react-hot-toast";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleReset() {
    if (!email) {
      toast.error("Please enter your email.");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    });

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    setSent(true);

    toast.success("Password reset email sent.");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6">

      <div className="w-full max-w-md rounded-3xl bg-white p-10 shadow-lg">

        {!sent ? (
          <>

            <h1 className="text-3xl font-bold">
              Forgot Password
            </h1>

            <p className="mt-3 text-slate-500">
              Enter your email and we'll send you a password reset link.
            </p>

            <div className="mt-8">

              <label className="mb-2 block font-medium">
                Email
              </label>

              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
              />

            </div>

            <button
              onClick={handleReset}
              disabled={loading}
              className="mt-8 w-full rounded-xl bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>

            <Link
              href="/auth/login"
              className="mt-6 block text-center text-blue-600 hover:underline"
            >
              Back to Login
            </Link>

          </>
        ) : (
          <>

            <div className="text-center">

              <div className="mb-6 text-6xl">
                📧
              </div>

              <h1 className="text-3xl font-bold">
                Check Your Email
              </h1>

              <p className="mt-4 text-slate-500">
                We've sent you a password reset link.
              </p>

              <p className="mt-2 text-sm text-slate-400">
                If you don't see it, check your spam folder.
              </p>

              <Link
                href="/auth/login"
                className="mt-8 inline-block rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
              >
                Back to Login
              </Link>

            </div>

          </>
        )}

      </div>

    </div>
  );
}