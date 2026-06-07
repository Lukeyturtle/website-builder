import Link from "next/link";
import { SignupForm } from "./signup-form";

export default function SignupPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Create an account</h1>
        <p className="mt-1 text-sm text-[var(--color-muted-foreground)]">
          Already have one?{" "}
          <Link href="/login" className="underline underline-offset-4">
            Log in
          </Link>
          .
        </p>
      </div>
      <SignupForm />
    </div>
  );
}
