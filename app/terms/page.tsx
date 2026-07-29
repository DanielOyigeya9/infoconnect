export default function TermsPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-20">

      <h1 className="text-5xl font-bold">
        Terms of Service
      </h1>

      <p className="mt-4 text-slate-500">
        Last Updated: {new Date().toLocaleDateString()}
      </p>

      <div className="prose mt-12 max-w-none">

        <h2>Acceptance</h2>

        <p>
          By using InfoConnect, you agree to these Terms of Service.
        </p>

        <h2>Eligibility</h2>

        <p>
          You must be at least 18 years old to use the platform.
        </p>

        <h2>Participant Responsibilities</h2>

        <ul>
          <li>Provide accurate information.</li>
          <li>Complete surveys honestly.</li>
          <li>Do not create multiple accounts.</li>
          <li>Do not use bots or automation.</li>
        </ul>

        <h2>Business Responsibilities</h2>

        <ul>
          <li>Provide lawful survey content.</li>
          <li>Respect participant privacy.</li>
          <li>Provide accurate project requirements.</li>
        </ul>

        <h2>Payments</h2>

        <p>
          Rewards are credited after survey approval. Withdrawal requests are
          reviewed before payment is processed.
        </p>

        <h2>Account Suspension</h2>

        <p>
          We reserve the right to suspend or terminate accounts involved in
          fraudulent activity or violations of these terms.
        </p>

        <h2>Limitation of Liability</h2>

        <p>
          InfoConnect is not responsible for losses resulting from misuse of
          the platform or interruptions beyond our reasonable control.
        </p>

        <h2>Changes</h2>

        <p>
          These Terms may be updated periodically. Continued use of the
          platform indicates acceptance of any changes.
        </p>

        <h2>Contact</h2>

        <p>
          Email: oyigeyadan@gmail.com
        </p>

      </div>

    </main>
  );
}