"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Heart, Menu, Search, ShoppingBag, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "cn";
import { useStoreShell } from "./store-shell-context";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/shop", label: "Shop" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

const HERO_OVERLAY_PATHS = new Set(["/", "/shop", "/about", "/contact"]);

export function SiteHeader() {
  const pathname = usePathname();
  const { openSearch, openCart, cartCount, wishlistSlugs } = useStoreShell();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const hasDarkHero = HERO_OVERLAY_PATHS.has(pathname);
  const isTransparent = hasDarkHero && !scrolled;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full transition-colors duration-300",
        hasDarkHero && "-mb-16",
        isTransparent
          ? "bg-transparent text-white"
          : "border-b border-border/70 bg-background/90 text-foreground backdrop-blur-md"
      )}
    >
      <div className="pikly-container flex h-16 items-center justify-between gap-4">
        {/* Brand */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-heading text-lg font-bold tracking-tight"
        >
          <span
            className={cn(
              "inline-flex size-6 items-center justify-center rounded-md text-xs font-bold",
              isTransparent
                ? "bg-white text-black"
                : "bg-black text-white"
            )}
          >
            P
          </span>
          <span>PIKLY</span>
        </Link>

        {/* Desktop Nav */}
        <NavigationMenu className="hidden md:flex">
          <NavigationMenuList className="gap-1">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <NavigationMenuItem key={link.href}>
                  <NavigationMenuLink asChild>
                    <Link
                      href={link.href}
                      className={cn(
                        "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
                        active
                          ? isTransparent
                            ? "bg-white/20 text-white"
                            : "bg-card text-foreground"
                          : isTransparent
                            ? "text-white/85 hover:bg-white/10 hover:text-white"
                            : "text-muted-foreground hover:bg-card hover:text-foreground"
                      )}
                    >
                      {link.label}
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>
              );
            })}
          </NavigationMenuList>
        </NavigationMenu>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={openSearch}
            aria-label="Search store"
            className={cn(
              isTransparent
                ? "text-white hover:bg-white/15 hover:text-white"
                : "text-foreground hover:bg-card"
            )}
          >
            <Search className="size-4" />
          </Button>

          <Button
            asChild
            variant="ghost"
            size="icon-sm"
            aria-label="Wishlist"
            className={cn(
              "relative hidden sm:inline-flex",
              isTransparent
                ? "text-white hover:bg-white/15 hover:text-white"
                : "text-foreground hover:bg-card"
            )}
          >
            <Link href="/account/wishlist">
              <Heart className="size-4" />
              {wishlistSlugs.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-black text-[10px] text-white">
                  {wishlistSlugs.length}
                </span>
              )}
            </Link>
          </Button>

          <Button
            asChild
            variant="ghost"
            size="icon-sm"
            aria-label="Account"
            className={cn(
              "hidden sm:inline-flex",
              isTransparent
                ? "text-white hover:bg-white/15 hover:text-white"
                : "text-foreground hover:bg-card"
            )}
          >
            <Link href="/account">
              <User className="size-4" />
            </Link>
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={openCart}
            aria-label="Open bag"
            className={cn(
              "relative",
              isTransparent
                ? "text-white hover:bg-white/15 hover:text-white"
                : "text-foreground hover:bg-card"
            )}
          >
            <ShoppingBag className="size-4" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-black text-[10px] font-medium text-white">
                {cartCount}
              </span>
            )}
          </Button>

          <Button
            asChild
            size="sm"
            className={cn(
              "ml-1 hidden h-8 px-4 text-xs sm:inline-flex",
              isTransparent
                ? "bg-white text-black hover:bg-white/90"
                : "bg-black text-white hover:bg-black/85"
            )}
          >
            <Link href="/shop">Shop all items</Link>
          </Button>

          {/* Mobile Menu */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Open navigation menu"
                className={cn(
                  "md:hidden",
                  isTransparent
                    ? "text-white hover:bg-white/15 hover:text-white"
                    : "text-foreground hover:bg-card"
                )}
              >
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 bg-background">
              <SheetHeader>
                <SheetTitle className="font-heading text-xl font-bold">
                  PIKLY
                </SheetTitle>
              </SheetHeader>
              <nav className="mt-6 flex flex-col gap-2">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-card"
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  href="/account"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-card"
                >
                  My Account
                </Link>
                <Button
                  asChild
                  className="mt-4 h-10 w-full"
                  onClick={() => setMobileOpen(false)}
                >
                  <Link href="/shop">Shop all items</Link>
                </Button>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
