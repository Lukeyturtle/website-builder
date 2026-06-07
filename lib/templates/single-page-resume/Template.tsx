import type { SinglePageResumeContent } from "./schema";

export function SinglePageResumeTemplate({ content }: { content: SinglePageResumeContent }) {
  return (
    <div className="min-h-screen bg-stone-50 font-serif text-stone-900">
      <main className="mx-auto max-w-2xl px-6 py-20">
        <h1 className="text-4xl">{content.name}</h1>
        <p className="mt-1 text-stone-600">{content.headline}</p>
        <p className="mt-6 whitespace-pre-line leading-relaxed">{content.bio}</p>

        <section className="mt-12">
          <h2 className="text-xl">{content.experience.heading}</h2>
          <ul className="mt-4 space-y-6">
            {content.experience.jobs.map((j, i) => (
              <li key={i}>
                <div className="flex items-baseline justify-between gap-4">
                  <div>
                    <div className="font-medium">
                      {j.role} · {j.company}
                    </div>
                  </div>
                  <div className="text-sm text-stone-500">{j.period}</div>
                </div>
                <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-stone-700">
                  {j.summary}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-12">
          <h2 className="text-xl">{content.links.heading}</h2>
          <ul className="mt-4 space-y-1">
            {content.links.items.map((l, i) => (
              <li key={i}>
                {l.href ? (
                  <a href={l.href} className="underline underline-offset-4 hover:no-underline">
                    {l.label}
                  </a>
                ) : (
                  <span>{l.label}</span>
                )}
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
