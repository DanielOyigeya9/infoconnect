const communities = [
  {
    name: "WhatsApp",
    description: "Chat with the community and get help fast.",
    cta: "Join Community",
    href: "https://chat.whatsapp.com/FGvjEeTws82DAC6ww4m0Cu",
    iconBg: "bg-[#E8FFF0]",
    accent: "text-[#25D366]",
    icon: "https://cdn.simpleicons.org/whatsapp/25D366",
  },
  {
    name: "Telegram",
    description: "Get earning updates and new opportunities.",
    cta: "Join Telegram",
    href: "https://t.me/opinixearn",
    iconBg: "bg-[#EAF7FF]",
    accent: "text-[#26A5E4]",
    icon: "https://cdn.simpleicons.org/telegram/26A5E4",
  },
  {
    name: "Discord",
    description: "Connect with other OPINIX earners.",
    cta: "Join Server",
    href: "https://discord.gg/fRZnVNMPz",
    iconBg: "bg-[#F0F0FF]",
    accent: "text-[#5865F2]",
    icon: "https://cdn.simpleicons.org/discord/5865F2",
  },
];

export default function Community() {
  return (
    <section className="border-t border-slate-200 bg-slate-50 px-6 py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-blue-600">
            Stay Connected
          </p>

          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Join the OPINIX Community
          </h2>

          <p className="mt-4 text-base leading-7 text-slate-600 sm:text-lg">
            A growing community is building their
            earning journey with OPINIX. Get updates,
            new opportunities, announcements, and
            community news.
          </p>
        </div>

        <div className="mx-auto mt-12 grid max-w-5xl gap-6 md:grid-cols-3">
          {communities.map((community) => (
            <a
              key={community.name}
              href={community.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
            >
              <div
                className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl ${community.iconBg}`}
              >
                <img
                  src={community.icon}
                  alt={community.name}
                  className="h-9 w-9"
                />
              </div>

              <div className="min-w-0">
                <h3 className="text-lg font-bold text-slate-900">
                  {community.name}
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  {community.description}
                </p>

                <span
                  className={`mt-3 inline-block text-sm font-semibold ${community.accent}`}
                >
                  {community.cta} →
                </span>
              </div>
            </a>
          ))}
        </div>

        <div className="mt-10 text-center">
          <p className="text-sm text-slate-500">
            Can&apos;t find your country on OPINIX?{" "}
            <span className="font-medium text-slate-700">
              <a href="#contact" className="text-blue-600 hover:underline">
                Contact us
              </a>{" "}
              and let us know — we expand where our
              members need us.
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
