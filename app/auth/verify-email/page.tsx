"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

import AuthLayout from "@/components/auth/AuthLayout";
import AuthCard from "@/components/auth/AuthCard";
import AuthButton from "@/components/auth/AuthButton";

export default function VerifyEmailPage() {
  const searchParams = useSearchParams();

  const email = searchParams.get("email");

  return (
    <AuthLayout>
      <AuthCard
        title="📧 Verify Your Email"
        subtitle="One last step before you can start earning."
      >
        <div className="space-y-6">

          <div className="rounded-2xl bg-blue-50 p-5 border border-blue-100">

            <p className="text-slate-700">
              We've sent a verification email to:
            </p>

            <p className="mt-2 font-bold text-blue-600 break-all">
              {email ?? "your email"}
            </p>

          </div>

          <p className="text-slate-600 leading-7">
            Click the verification link in your inbox to activate
            your InfoConnect account.
          </p>

          <div className="space-y-3">

            <AuthButton
              type="button"
              onClick={() => window.location.reload()}
            >
              I've Verified My Email
            </AuthButton>

            <Link href="/auth/login">
              <button
                className="w-full rounded-xl border border-slate-300 py-3 font-semibold hover:bg-slate-100 transition"
              >
                Back to Login
              </button>
            </Link>

          </div>

        </div>
      </AuthCard>
    </AuthLayout>
  );
}