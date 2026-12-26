import { Suspense, type ReactNode } from "react";
import { AnnouncementBar } from "@/components/store/announcement-bar";
import { CommunitySection } from "@/components/store/community-section";
import { SiteFooter } from "@/components/store/site-footer";
import { SiteHeader } from "@/components/store/site-header";
import { StoreShellProvider } from "@/components/store/store-shell-context";
import {
  getPublishedBlogPosts,
  getPublishedProducts,
  getSiteContent,
} from "@/lib/data/storefront";

export default async function StoreLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [siteContent, products, blogPosts] = await Promise.all([
    getSiteContent(),
    getPublishedProducts(),
    getPublishedBlogPosts(),
  ]);

  return (
    <StoreShellProvider products={products} blogPosts={blogPosts}>
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <AnnouncementBar text={siteContent.announcementText} />
        <Suspense fallback={<div className="h-16 border-b border-border/70 bg-background" />}>
          <SiteHeader />
        </Suspense>
        <div className="flex-1">{children}</div>
        <CommunitySection />
        <SiteFooter contact={siteContent.contact} />
      </div>
    </StoreShellProvider>
  );
}
