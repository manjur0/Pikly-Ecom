import Link from "next/link";
import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="pikly-container flex h-16 items-center justify-between">
        <Link
          href="/"
          className="font-heading text-xl font-bold tracking-tight text-foreground"
        >
          PIKLY
        </Link>
        <Link
          href="/"
          className="text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          Back to store
        </Link>
      </header>
      <main className="pikly-container flex flex-1 items-center justify-center py-10">
        {children}
      </main>
    </div>
  );
}
