import Link from "next/link";
import {
  Mail,
} from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-white">

      <div className="mx-auto max-w-7xl px-6 py-20">

        <div className="grid gap-12 lg:grid-cols-5">

          {/* Brand */}

          <div className="lg:col-span-2">

            <h2 className="text-3xl font-bold text-blue-400">
              InfoConnect
            </h2>

            <p className="mt-6 max-w-md leading-8 text-slate-400">
              Connecting businesses with verified participants
              worldwide through secure surveys and rewarding
              valuable opinions.
            </p>

            <div className="mt-8 flex gap-5">

    
              <a
                href="mailto:oyigeyadan@gmail.com"
                className="text-slate-400 transition hover:text-white"
              >
                <Mail size={22} />
              </a>

            </div>

          </div>

          {/* Platform */}

          <div>

            <h3 className="text-lg font-semibold">
              Platform
            </h3>

            <ul className="mt-6 space-y-4 text-slate-400">

              <li>
                <a href="#participants" className="hover:text-white">
                  Participants
                </a>
              </li>

              <li>
                <a href="#companies" className="hover:text-white">
                  Businesses
                </a>
              </li>

              <li>
                <a href="#how-it-works" className="hover:text-white">
                  How It Works
                </a>
              </li>

              <li>
                <a href="#faq" className="hover:text-white">
                  FAQ
                </a>
              </li>

            </ul>

          </div>

          {/* Company */}

          <div>

            <h3 className="text-lg font-semibold">
              Company
            </h3>

            <ul className="mt-6 space-y-4 text-slate-400">

              <li>

                <a
                  href="https://calendly.com/oyigeyadan/survey-request"
                  target="_blank"
                  className="hover:text-white"
                >
                  Book Consultation
                </a>

              </li>

              <li>

                <a
                  href="#contact"
                  className="hover:text-white"
                >
                  Request Survey
                </a>

              </li>

              <li>

                <Link
                  href="/auth/signup?role=participant"
                  className="hover:text-white"
                >
                  Join InfoConnect
                </Link>

              </li>

            </ul>

          </div>

          {/* Legal */}

          <div>

            <h3 className="text-lg font-semibold">
              Legal
            </h3>

            <ul className="mt-6 space-y-4 text-slate-400">

              <li>

                <Link
                  href="/privacy"
                  className="hover:text-white"
                >
                  Privacy Policy
                </Link>

              </li>

              <li>

                <Link
                  href="/terms"
                  className="hover:text-white"
                >
                  Terms of Service
                </Link>

              </li>

              <li>

                <a
                  href="mailto:oyigeyadan@gmail.com"
                  className="hover:text-white"
                >
                  Contact
                </a>

              </li>

            </ul>

          </div>

        </div>

        <div className="mt-16 border-t border-slate-800 pt-8">

          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">

            <p className="text-sm text-slate-500">

              © {new Date().getFullYear()} InfoConnect.
              All rights reserved.

            </p>

            <p className="text-sm text-slate-500">

              Built with ❤️ for participants and businesses worldwide.

            </p>

          </div>

        </div>

      </div>

    </footer>
  );
}