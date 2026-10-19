import Link from "next/link";
import {
  Users,
  Globe2,
  FileSpreadsheet,
  Handshake,
} from "lucide-react";

const features = [
  {
    title: "Verified Participants",
    description:
      "Connect with real participants from different countries and collect authentic survey responses for your research or business.",
    icon: Users,
  },
  {
    title: "Global Reach",
    description:
      "Access participants from around the world instead of relying on a single market, helping you gather broader and more diverse insights.",
    icon: Globe2,
  },
  {
    title: "Clean Data Delivery",
    description:
      "Receive organized survey responses in CSV format, ready for Excel, Google Sheets, or your preferred analytics tools.",
    icon: FileSpreadsheet,
  },
  {
    title: "Dedicated Support",
    description:
      "Our team works with you from survey planning to final delivery, ensuring you receive quality responses throughout the process.",
    icon: Handshake,
  },
];

export default function ForBusinesses() {
  return (
    <section
      id="companies"
      className="scroll-mt-24 bg-slate-50 py-28"
    >
      <div className="mx-auto max-w-7xl px-6">

        {/* Heading */}

        <div className="mx-auto max-w-3xl text-center">

          <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
            For Businesses
          </span>

          <h2 className="mt-6 text-5xl font-bold tracking-tight text-slate-900">
            Need Reliable
            <span className="text-blue-600">
              {" "}Survey Participants?
            </span>
          </h2>

          <p className="mt-6 text-lg leading-8 text-slate-600">
            Whether you're a startup, researcher, organization,
            or growing business, OPINIX helps you collect
            high-quality survey responses from verified participants
            across the globe.
          </p>

        </div>

        {/* Cards */}

        <div className="mt-20 grid gap-8 md:grid-cols-2">

          {features.map((feature) => {

            const Icon = feature.icon;

            return (

              <div
                key={feature.title}
                className="group rounded-3xl border border-slate-200 bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-blue-200 hover:shadow-xl"
              >

                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">

                  <Icon size={30} />

                </div>

                <h3 className="mt-8 text-2xl font-bold text-slate-900">
                  {feature.title}
                </h3>

                <p className="mt-4 leading-7 text-slate-600">
                  {feature.description}
                </p>

              </div>

            );

          })}

        </div>

        {/* CTA */}

        <div className="mt-20 rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-700 p-12 text-center text-white">

          <h3 className="text-4xl font-bold">
            Ready to Collect Better Insights?
          </h3>

          <p className="mx-auto mt-5 max-w-2xl text-lg text-blue-100">
            Tell us about your survey and we'll help you reach the
            right participants while delivering clean, organized
            results you can immediately use.
          </p>

          <Link
            href="#contact"
            className="mt-10 inline-flex rounded-2xl bg-white px-8 py-4 text-lg font-semibold text-blue-700 transition hover:scale-105"
          >
            Request a Survey
          </Link>

          <a
  href="https://calendly.com/oyigeyadan/survey-request"
  target="_blank"
  rel="noopener noreferrer"
  className="..."
>
  Book a Consultation
</a>

        </div>

      </div>
    </section>
  );
}