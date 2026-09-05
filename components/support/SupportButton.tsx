"use client";

import { useState } from "react";
import { useForm, ValidationError } from "@formspree/react";

export default function SupportButton() {
  const [open, setOpen] = useState(false);
  const [state, handleSubmit] = useForm("mrpglobk");

  function closeModal() {
    if (state.submitting) return;

    setOpen(false);
  }

  return (
    <>
      {/* Floating Support Button */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Contact support"
        className="fixed bottom-5 right-5 z-[9998] flex items-center gap-2 rounded-full bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-slate-800 hover:shadow-xl active:scale-95 sm:px-5"
      >
        {/* Support Icon */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="h-5 w-5"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8.625 9.75a.75.75 0 01.75-.75h5.25a.75.75 0 010 1.5h-5.25a.75.75 0 01-.75-.75z"
          />

          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8.625 13.5a.75.75 0 01.75-.75h3.75a.75.75 0 010 1.5h-3.75a.75.75 0 01-.75-.75z"
          />

          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 3.75a8.25 8.25 0 00-8.25 8.25c0 1.66.49 3.2 1.34 4.49L3.75 20.25l4.13-1.34A8.21 8.21 0 0012 20.25a8.25 8.25 0 100-16.5z"
          />
        </svg>

        <span>Support</span>
      </button>

      {/* Support Modal */}
      {open && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-slate-200 px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Contact Support
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Tell us what went wrong and we'll help you out.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={state.submitting}
                aria-label="Close support form"
                className="ml-4 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="text-xl leading-none">×</span>
              </button>
            </div>

            {/* Success State */}
            {state.succeeded ? (
              <div className="px-5 py-10 text-center sm:px-6">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="h-7 w-7 text-emerald-600"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>

                <h3 className="mt-4 text-xl font-bold text-slate-900">
                  Message sent
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                  Thanks for contacting us. Your support request has been
                  received successfully.
                </p>

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="mt-6 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  Close
                </button>
              </div>
            ) : (
              /* Form */
              <form
                onSubmit={handleSubmit}
                className="space-y-5 px-5 py-5 sm:px-6 sm:py-6"
              >
                {/* Name */}
                <div>
                  <label
                    htmlFor="support-name"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Name
                  </label>

                  <input
                    id="support-name"
                    type="text"
                    name="name"
                    placeholder="Your name"
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                  />

                  <ValidationError
                    prefix="Name"
                    field="name"
                    errors={state.errors}
                    className="mt-1 text-sm text-red-600"
                  />
                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor="support-email"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Email
                  </label>

                  <input
                    id="support-email"
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                  />

                  <ValidationError
                    prefix="Email"
                    field="email"
                    errors={state.errors}
                    className="mt-1 text-sm text-red-600"
                  />
                </div>

                {/* Category */}
                <div>
                  <label
                    htmlFor="support-category"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    What do you need help with?
                  </label>

                  <select
                    id="support-category"
                    name="category"
                    defaultValue=""
                    required
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                  >
                    <option value="" disabled>
                      Select a category
                    </option>

                    <option value="Account problem">
                      Account problem
                    </option>

                    <option value="Survey problem">
                      Survey problem
                    </option>

                    <option value="Wallet problem">
                      Wallet / balance problem
                    </option>

                    <option value="Withdrawal problem">
                      Withdrawal problem
                    </option>

                    <option value="Payment problem">
                      Payment problem
                    </option>

                    <option value="Bug report">
                      Bug / technical issue
                    </option>

                    <option value="Other">
                      Other
                    </option>
                  </select>

                  <ValidationError
                    prefix="Category"
                    field="category"
                    errors={state.errors}
                    className="mt-1 text-sm text-red-600"
                  />
                </div>

                {/* Message */}
                <div>
                  <label
                    htmlFor="support-message"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Describe the problem
                  </label>

                  <textarea
                    id="support-message"
                    name="message"
                    rows={5}
                    required
                    placeholder="Please explain what happened..."
                    className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                  />

                  <ValidationError
                    prefix="Message"
                    field="message"
                    errors={state.errors}
                    className="mt-1 text-sm text-red-600"
                  />
                </div>

                {/* Hidden Page Information */}
                <input
                  type="hidden"
                  name="page_url"
                  value={
                    typeof window !== "undefined"
                      ? window.location.href
                      : ""
                  }
                  readOnly
                />

                <input
                  type="hidden"
                  name="user_agent"
                  value={
                    typeof navigator !== "undefined"
                      ? navigator.userAgent
                      : ""
                  }
                  readOnly
                />

                {/* General Form Error */}
               {state.errors && (
  <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
    Something went wrong while sending your message. Please
    check the form and try again.
  </div>
)}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={state.submitting}
                  className="flex w-full items-center justify-center rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {state.submitting ? (
                    <>
                      <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Sending...
                    </>
                  ) : (
                    "Send Message"
                  )}
                </button>

                <p className="text-center text-xs leading-5 text-slate-400">
                  Please don't include passwords, private keys, or other
                  sensitive account credentials.
                </p>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}