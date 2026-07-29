export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-20">

      <h1 className="text-5xl font-bold">
        Privacy Policy
      </h1>

      <p className="mt-4 text-slate-500">
        Last Updated: {new Date().toLocaleDateString()}
      </p>

      <div className="prose mt-12 max-w-none">

        <h2>Introduction</h2>

        <p>
          InfoConnect respects your privacy and is committed to protecting
          your personal information. This Privacy Policy explains how we
          collect, use, and protect your data when you use our platform.
        </p>

        <h2>Information We Collect</h2>

        <ul>
          <li>Name</li>
          <li>Email Address</li>
          <li>Country</li>
          <li>Survey responses</li>
          <li>Wallet activity</li>
          <li>Device and browser information</li>
        </ul>

        <h2>How We Use Your Information</h2>

        <ul>
          <li>Create and manage your account.</li>
          <li>Match you with relevant surveys.</li>
          <li>Process rewards and withdrawals.</li>
          <li>Improve platform security.</li>
          <li>Provide customer support.</li>
        </ul>

        <h2>Data Sharing</h2>

        <p>
          Survey responses may be shared with businesses and researchers.
          Personally identifiable information is never sold or shared without
          your consent unless required by law.
        </p>

        <h2>Security</h2>

        <p>
          We use industry-standard security practices to help protect your
          personal information and account.
        </p>

        <h2>Your Rights</h2>

        <p>
          You may request updates to your personal information or request
          deletion of your account by contacting us.
        </p>

        <h2>Contact</h2>

        <p>
          Email: oyigeyadan@gmail.com
        </p>

      </div>

    </main>
  );
}