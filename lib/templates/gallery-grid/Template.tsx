import type { GalleryGridContent } from "./schema";

export function GalleryGridTemplate({ content }: { content: GalleryGridContent }) {
  const { header, gallery, footer } = content;
  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <header className="mx-auto max-w-6xl px-6 py-16">
        <h1 className="text-4xl font-semibold tracking-tight md:text-6xl">{header.title}</h1>
        <p className="mt-3 text-lg text-neutral-600">{header.subtitle}</p>
      </header>

      <main className="mx-auto max-w-6xl px-6 pb-20">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {gallery.items.map((item, i) => (
            <figure key={i} className="overflow-hidden rounded-md bg-white shadow-sm">
              {item.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.image}
                  alt={item.caption}
                  className="aspect-square w-full object-cover"
                />
              ) : (
                <div className="aspect-square w-full bg-neutral-200" />
              )}
              <figcaption className="px-4 py-3 text-sm text-neutral-700">
                {item.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </main>

      <footer className="border-t border-neutral-200 py-8 text-center text-sm text-neutral-500">
        {footer.text}
      </footer>
    </div>
  );
}
