import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function MarketingPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col px-6">
      <header className="flex items-center justify-between py-6">
        <Link href="/" className="text-base font-semibold tracking-tight">
          websitebuilder
        </Link>
        <nav className="flex items-center gap-2">
          <Button asChild variant="ghost">
            <Link href="/login">Log in</Link>
          </Button>
          <Button asChild>
            <Link href="/signup">Get started</Link>
          </Button>
        </nav>
      </header>

      <section className="flex flex-1 flex-col items-start justify-center gap-6 py-20">
        <h1 className="text-5xl font-semibold tracking-tight md:text-6xl">
          A portfolio site,
          <br />
          without the code.
        </h1>
        <p className="max-w-xl text-lg text-[var(--color-muted-foreground)]">
          Pick a template, edit the words and images, hit publish. Use a free subdomain or bring
          your own custom domain.
        </p>
        <div className="flex items-center gap-3">
          <Button asChild size="lg">
            <Link href="/signup">Create your site</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/login">I already have an account</Link>
          </Button>
        </div>
      </section>

      <footer className="border-t border-[var(--color-border)] py-6 text-sm text-[var(--color-muted-foreground)]">
        Built with Next.js + Supabase.
      </footer>
    </main>
  );
}
