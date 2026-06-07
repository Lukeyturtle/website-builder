import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-start justify-center gap-4 px-6">
      <h1 className="text-3xl font-semibold tracking-tight">Not found</h1>
      <p className="text-[var(--color-muted-foreground)]">
        That site doesn&apos;t exist, isn&apos;t published yet, or its domain hasn&apos;t finished
        verifying.
      </p>
      <Link href="/" className="underline underline-offset-4">
        Back to home
      </Link>
    </main>
  );
}
