"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-center">
      <span className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-xs font-medium">
        <span className="size-1.5 rounded-full bg-destructive" aria-hidden />
        Something went wrong
      </span>
      <h1 className="mt-4 font-heading text-3xl font-medium tracking-tight sm:text-4xl">
        Unexpected error occurred
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        Please try refreshing this page or return to the Pikly storefront.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button type="button" onClick={reset} className="h-10 px-6">
          Try again
        </Button>
        <Button asChild variant="outline" className="h-10 bg-white px-6">
          <Link href="/">Home</Link>
        </Button>
      </div>
    </main>
  );
}
