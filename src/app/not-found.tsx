import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-center">
      <span className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-xs font-medium">
        <span className="size-1.5 rounded-full bg-black" aria-hidden />
        404 · Page Not Found
      </span>
      <h1 className="mt-4 font-heading text-4xl font-medium tracking-tight sm:text-5xl">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        The item or page you&apos;re looking for may have moved or is no longer
        available.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button asChild className="h-10 px-6">
          <Link href="/">Back to Home</Link>
        </Button>
        <Button asChild variant="outline" className="h-10 bg-white px-6">
          <Link href="/shop">Browse Shop</Link>
        </Button>
      </div>
    </main>
  );
}
