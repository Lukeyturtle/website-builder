import type { MinimalPortfolioContent } from "./schema";

export function MinimalPortfolioTemplate({ content }: { content: MinimalPortfolioContent }) {
  const { hero, about, projects, contact } = content;
  return (
    <div className="min-h-screen bg-white text-neutral-900">
      <main className="mx-auto max-w-3xl px-6 py-20">
        <section className="flex flex-col items-start gap-6">
          {hero.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={hero.avatar}
              alt={hero.name}
              className="h-24 w-24 rounded-full object-cover"
            />
          ) : null}
          <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">{hero.name}</h1>
          <p className="text-lg text-neutral-600">{hero.tagline}</p>
        </section>

        <section className="mt-20">
          <h2 className="text-sm font-medium uppercase tracking-widest text-neutral-500">
            {about.heading}
          </h2>
          <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-neutral-800">
            {about.body}
          </p>
        </section>

        <section className="mt-20">
          <h2 className="text-sm font-medium uppercase tracking-widest text-neutral-500">
            {projects.heading}
          </h2>
          <ul className="mt-6 grid grid-cols-1 gap-8 sm:grid-cols-2">
            {projects.items.map((p, i) => (
              <li key={i} className="group">
                {p.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={p.image}
                    alt={p.title}
                    className="aspect-[4/3] w-full rounded-md object-cover"
                  />
                ) : (
                  <div className="aspect-[4/3] w-full rounded-md bg-neutral-100" />
                )}
                <h3 className="mt-3 text-base font-medium">
                  {p.link ? (
                    <a
                      href={p.link}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:underline"
                    >
                      {p.title}
                    </a>
                  ) : (
                    p.title
                  )}
                </h3>
                <p className="mt-1 text-sm text-neutral-600">{p.description}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-20">
          <h2 className="text-sm font-medium uppercase tracking-widest text-neutral-500">
            {contact.heading}
          </h2>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-base">
            {contact.email ? (
              <a href={`mailto:${contact.email}`} className="hover:underline">
                {contact.email}
              </a>
            ) : null}
            {contact.twitter ? (
              <a href={contact.twitter} target="_blank" rel="noreferrer" className="hover:underline">
                Twitter
              </a>
            ) : null}
            {contact.github ? (
              <a href={contact.github} target="_blank" rel="noreferrer" className="hover:underline">
                GitHub
              </a>
            ) : null}
            {contact.linkedin ? (
              <a
                href={contact.linkedin}
                target="_blank"
                rel="noreferrer"
                className="hover:underline"
              >
                LinkedIn
              </a>
            ) : null}
          </div>
        </section>
      </main>
    </div>
  );
}
