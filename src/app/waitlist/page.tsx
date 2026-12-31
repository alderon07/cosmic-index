import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Waitlist Retired",
  description:
    "The public Cosmic Index waitlist has been retired. Sign in to manage billing and subscription access.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function WaitlistPage() {
  return (
    <div className="reading-container">
      <div className="rounded-xl border border-border bg-card p-5 sm:p-8">
        <h1 className="page-title">
          Waitlist Retired
        </h1>
        <p className="mt-4 text-sm text-muted-foreground">
          The public waitlist is no longer active. If you already have an account,
          open billing to review subscription access.
        </p>
        <p className="mt-4 text-sm">
          <Link href="/settings/billing" className="inline-flex min-h-11 items-center rounded-md bg-primary px-4 font-display text-primary-foreground hover:bg-primary/90">
            Open Billing
          </Link>
        </p>
      </div>
    </div>
  );
}
