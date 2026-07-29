const faqs = [
  {
    question: "What is InfoConnect?",
    answer:
      "InfoConnect is a platform that connects businesses, researchers, and organizations with participants willing to complete surveys and provide valuable insights.",
  },
  {
    question: "Who can join InfoConnect?",
    answer:
      "Anyone aged 18 or above can create a participant account. InfoConnect is available to participants from countries around the world.",
  },
  {
    question: "How do participants earn rewards?",
    answer:
      "Participants earn rewards by completing approved surveys. Once a survey is reviewed and accepted, the reward is automatically added to the participant's wallet.",
  },
  {
    question: "How do withdrawals work?",
    answer:
      "Participants can request withdrawals directly from their wallet. Requests are reviewed by our team before payment is processed through the selected payment method.",
  },
  {
    question: "How do businesses use InfoConnect?",
    answer:
      "Businesses submit survey requests, specify their target audience, and receive organized survey responses after participants complete the survey.",
  },
  {
    question: "What types of organizations can use InfoConnect?",
    answer:
      "InfoConnect is suitable for startups, businesses, researchers, universities, NGOs, nonprofits, and government organizations looking to collect survey responses.",
  },
  {
    question: "How are participants matched with surveys?",
    answer:
      "Participants receive surveys based on their profile information and the requirements provided by the business or researcher.",
  },
  {
    question: "How can I request a survey for my business?",
    answer:
      "Simply use the 'Request a Survey' form or book a consultation through the contact section of our website. Our team will guide you through the process.",
  },
];

export default function FAQ() {
  return (
    <section
      id="faq"
      className="bg-slate-50 py-28"
    >
      <div className="mx-auto max-w-4xl px-6">

        <div className="text-center">

          <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
            FAQ
          </span>

          <h2 className="mt-6 text-5xl font-bold text-slate-900">
            Frequently Asked Questions
          </h2>

          <p className="mt-6 text-lg text-slate-600">
            Everything you need to know about InfoConnect.
          </p>

        </div>

        <div className="mt-16 space-y-6">

          {faqs.map((faq) => (

            <details
              key={faq.question}
              className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
            >

              <summary className="cursor-pointer list-none text-xl font-semibold text-slate-900 flex items-center justify-between">

                {faq.question}

                <span className="text-blue-600 text-2xl transition group-open:rotate-45">
                  +
                </span>

              </summary>

              <p className="mt-5 leading-8 text-slate-600">
                {faq.answer}
              </p>

            </details>

          ))}

        </div>

      </div>
    </section>
  );
}