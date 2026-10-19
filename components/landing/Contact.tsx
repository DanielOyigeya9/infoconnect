import Link from "next/link";

export default function Contact() {
  return (
    <section
      id="contact"
      className="scroll-mt-24 bg-slate-50 py-28"
    >
      <div className="mx-auto grid max-w-7xl gap-16 px-6 lg:grid-cols-2">

        {/* Left */}

        <div>

          <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
            For Businesses
          </span>

          <h2 className="mt-6 text-5xl font-bold text-slate-900">
            Let's Discuss
            <span className="text-blue-600">
              {" "}Your Survey
            </span>
          </h2>

          <p className="mt-6 text-lg leading-8 text-slate-600">
            Looking for reliable survey participants?
            Tell us about your project and we'll help
            you reach the right audience with quality
            responses from participants around the world.
          </p>

          <div className="mt-10 space-y-5">

            <div className="flex items-center gap-3">

              ✅

              <span>
                Global participant network
              </span>

            </div>

            <div className="flex items-center gap-3">

              ✅

              <span>
                High-quality survey responses
              </span>

            </div>

            <div className="flex items-center gap-3">

              ✅

              <span>
                CSV data delivery
              </span>

            </div>

            <div className="flex items-center gap-3">

              ✅

              <span>
                Dedicated project support
              </span>

            </div>

          </div>

          <Link
            href="https://calendly.com/oyigeyadan/survey-request"
            target="_blank"
            className="mt-10 inline-flex rounded-2xl bg-blue-600 px-8 py-4 font-semibold text-white transition hover:bg-blue-700"
          >
            Book a Consultation
          </Link>

        </div>

        {/* Right */}

        <div className="rounded-3xl bg-white p-10 shadow-xl">

          <h3 className="text-3xl font-bold">
            Request a Survey
          </h3>

          <p className="mt-3 text-slate-500">
            Complete the form below and we'll contact you shortly.
          </p>

          <form
            action="https://formsubmit.co/oyigeyadan@gmail.com"
            method="POST"
            className="mt-8 space-y-5"
          >

            <input
              type="hidden"
              name="_subject"
              value="New Survey Request"
            />

            <input
              type="hidden"
              name="_captcha"
              value="false"
            />

            <input
              type="hidden"
              name="_template"
              value="table"
            />

            <input
              type="text"
              name="Company"
              placeholder="Company / Organization"
              required
              className="w-full rounded-xl border p-4"
            />

            <input
              type="text"
              name="Name"
              placeholder="Contact Name"
              required
              className="w-full rounded-xl border p-4"
            />

            <input
              type="email"
              name="Email"
              placeholder="Business Email"
              required
              className="w-full rounded-xl border p-4"
            />

            <select
              name="Survey Type"
              className="w-full rounded-xl border p-4"
            >
              <option>Market Research</option>
              <option>Customer Feedback</option>
              <option>Academic Research</option>
              <option>Product Testing</option>
              <option>Employee Survey</option>
              <option>Other</option>
            </select>

            <input
              type="text"
              name="Target Countries"
              placeholder="Target Countries"
              className="w-full rounded-xl border p-4"
            />

            <input
              type="number"
              name="Responses Needed"
              placeholder="Estimated Responses Needed"
              className="w-full rounded-xl border p-4"
            />

            <textarea
              name="Project Details"
              rows={5}
              placeholder="Tell us about your project..."
              className="w-full rounded-xl border p-4"
            />

            <button
              type="submit"
              className="w-full rounded-xl bg-blue-600 py-4 font-semibold text-white transition hover:bg-blue-700"
            >
              Send Request
            </button>

          </form>

        </div>

      </div>
    </section>
  );
}