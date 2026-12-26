import type { Metadata } from "next";
import { Suspense } from "react";
import { BlogManager } from "@/components/admin/marketing-managers";
import { Skeleton } from "@/components/ui/skeleton";
import { getAdminBlogData } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Admin Blog" };

async function BlogContent() {
  const posts = await getAdminBlogData();
  return <BlogManager posts={posts} />;
}

export default function AdminBlogPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-medium tracking-tight">Blog &amp; Editorial</h1>
        <p className="mt-1 text-sm text-muted-foreground">Write and publish editorial articles with Tiptap rich text.</p>
      </div>
      <Suspense fallback={<Skeleton className="h-80 w-full rounded-2xl" />}>
        <BlogContent />
      </Suspense>
    </div>
  );
}
