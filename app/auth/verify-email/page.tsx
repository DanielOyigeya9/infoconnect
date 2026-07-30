"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

import AuthLayout from "@/components/auth/AuthLayout";
import AuthCard from "@/components/auth/AuthCard";
import AuthButton from "@/components/auth/AuthButton";

function VerifyEmailContent() {
  const searchParams = useSearchParams();

  const email = searchParams.get("email");

  return (
    <AuthCard
      title="📧 Verify Your Email"
      subtitle="One last step before you can start earning."
    >
      <div className="space-y-6">

        <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5">

          <p className="text-slate-700">
            We've sent a verification email to:
          </p>

          <p className="mt-2 break-all font-bold text-blue-600">
            {email ?? "your email"}
          </p>

        </div>

        <p className="leading-7 text-slate-600">
          Click the verification link in your inbox to activate your
          InfoConnect account.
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
              className="w-full rounded-xl border border-slate-300 py-3 font-semibold transition hover:bg-slate-100"
            >
              Back to Login
            </button>

          </Link>

        </div>

      </div>
    </AuthCard>
  );
}

export default function VerifyEmailPage() {
  return (
    <AuthLayout>
      <Suspense
        fallback={
          <AuthCard
            title="Loading..."
            subtitle="Please wait..."
          >
            <div className="py-10 text-center">
              Loading...
            </div>
          </AuthCard>
        }
      >
        <VerifyEmailContent />
      </Suspense>
    </AuthLayout>
  );
}
