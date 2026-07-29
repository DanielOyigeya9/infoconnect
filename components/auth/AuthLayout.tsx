import { ReactNode } from "react";
import AuthLogo from "./AuthLogo";

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({
  children,
}: AuthLayoutProps) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-50">

      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-sky-500 to-cyan-500 opacity-10" />

      {/* Decorative Blobs */}
      <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" />
      <div className="absolute -right-40 bottom-20 h-96 w-96 rounded-full bg-cyan-400/20 blur-3xl" />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl items-center justify-between px-6 lg:px-12">

        {/* LEFT SIDE */}
        <section className="hidden w-1/2 lg:block">

          <AuthLogo />

          <h1 className="mt-10 max-w-xl text-6xl font-black leading-tight tracking-tight text-slate-900">
            Earn Money
            <br />
            By Sharing
            <br />
            Your Opinions.
          </h1>

          <p className="mt-6 max-w-lg text-lg leading-8 text-slate-600">
            Join people around the world completing surveys,
            earning rewards, and getting paid securely with
            InfoConnect.
          </p>

          {/* Fake Dashboard Preview */}
          <div className="mt-12 w-[420px] rounded-3xl bg-white p-8 shadow-2xl">

            <div className="flex items-center justify-between">

              <div>

                <p className="text-slate-500">
                  Available Balance
                </p>

                <h2 className="mt-2 text-5xl font-black text-slate-900">
                  $52.40
                </h2>

              </div>

              <div className="rounded-2xl bg-green-100 px-4 py-2 font-semibold text-green-600">
                +$2.15
              </div>

            </div>

            <div className="mt-8 space-y-4">

              <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4">

                <div>

                  <p className="font-semibold">
                    Survey Completed
                  </p>

                  <p className="text-sm text-slate-500">
                    CPX Research
                  </p>

                </div>

                <span className="font-bold text-green-600">
                  +$2.15
                </span>

              </div>

              <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4">

                <div>

                  <p className="font-semibold">
                    Weekly Earnings
                  </p>

                  <p className="text-sm text-slate-500">
                    Last 7 days
                  </p>

                </div>

                <span className="font-bold text-blue-600">
                  $14.90
                </span>

              </div>

            </div>

          </div>

        </section>

        {/* RIGHT SIDE */}
        <section className="flex w-full items-center justify-center lg:w-1/2">
          {children}
        </section>

      </div>

    </main>
  );
}