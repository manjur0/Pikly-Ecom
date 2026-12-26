"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  BarChart3,
  Boxes,
  FileText,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Mail,
  MessageSquare,
  Package,
  RotateCcw,
  Search,
  Settings,
  Shield,
  ShoppingBag,
  Star,
  Store,
  Tag,
  Users,
} from "lucide-react";
import { signOutAction } from "@/app/actions/auth";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Separator } from "@/components/ui/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import type { UserRole } from "@/types/database";

interface NavGroup {
  label: string;
  adminOnly?: boolean;
  items: { href: string; label: string; icon: typeof LayoutDashboard }[];
}

const ADMIN_NAV_GROUPS: NavGroup[] = [
  {
    label: "Operations",
    items: [
      { href: "/admin", label: "Overview", icon: LayoutDashboard },
      { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
      { href: "/admin/products", label: "Products", icon: Package },
      { href: "/admin/inventory", label: "Inventory", icon: Boxes },
      { href: "/admin/categories", label: "Categories", icon: FolderTree },
    ],
  },
  {
    label: "Customer Care",
    items: [
      { href: "/admin/customers", label: "Customers", icon: Users },
      { href: "/admin/reviews", label: "Reviews", icon: Star },
      { href: "/admin/returns", label: "Returns", icon: RotateCcw },
      { href: "/admin/messages", label: "Messages", icon: MessageSquare },
    ],
  },
  {
    label: "Management",
    adminOnly: true,
    items: [
      { href: "/admin/coupons", label: "Coupons", icon: Tag },
      { href: "/admin/content", label: "Content", icon: FileText },
      { href: "/admin/blog", label: "Blog", icon: FileText },
      { href: "/admin/subscribers", label: "Subscribers", icon: Mail },
      { href: "/admin/reports", label: "Reports", icon: BarChart3 },
      { href: "/admin/settings", label: "Settings", icon: Settings },
      { href: "/admin/staff", label: "Staff", icon: Shield },
    ],
  },
];

export function AdminShell({
  role,
  userSummary,
  children,
}: {
  role: UserRole;
  userSummary: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [commandOpen, setCommandOpen] = useState(false);

  const visibleGroups = useMemo(
    () =>
      ADMIN_NAV_GROUPS.filter((group) => !group.adminOnly || role === "admin"),
    [role]
  );

  const flatItems = useMemo(
    () => visibleGroups.flatMap((g) => g.items),
    [visibleGroups]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const segments = pathname.split("/").filter(Boolean);
  const currentTitle =
    flatItems.find((item) => item.href === pathname)?.label ??
    segments[segments.length - 1] ??
    "Overview";

  return (
    <SidebarProvider>
      <Sidebar className="border-r border-border bg-white">
        <SidebarHeader className="px-4 py-4">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 font-heading text-lg font-bold tracking-tight"
          >
            <span className="inline-flex size-6 items-center justify-center rounded-md bg-black text-xs font-bold text-white">
              P
            </span>
            <span>PIKLY ADMIN</span>
          </Link>
        </SidebarHeader>

        <SidebarContent>
          {visibleGroups.map((group) => (
            <SidebarGroup key={group.label}>
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active =
                      item.href === "/admin"
                        ? pathname === "/admin"
                        : pathname === item.href ||
                          pathname.startsWith(`${item.href}/`);
                    return (
                      <SidebarMenuItem key={item.href}>
                        <SidebarMenuButton asChild isActive={active}>
                          <Link href={item.href}>
                            <Icon className="size-4" />
                            <span>{item.label}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </SidebarContent>

        <SidebarFooter className="border-t border-border/70 p-3">
          {userSummary}
          <form action={signOutAction} className="mt-2">
            <Button
              type="submit"
              variant="outline"
              size="sm"
              className="w-full justify-start bg-background text-xs"
            >
              <LogOut className="mr-2 size-3.5" />
              Sign out
            </Button>
          </form>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="bg-background">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-border/70 bg-background/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <SidebarTrigger />
            <Separator orientation="vertical" className="h-4" />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href="/admin">Admin</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                {pathname !== "/admin" && (
                  <>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbPage className="capitalize">
                        {currentTitle}
                      </BreadcrumbPage>
                    </BreadcrumbItem>
                  </>
                )}
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setCommandOpen(true)}
              className="h-8 bg-white px-3 text-xs text-muted-foreground"
            >
              <Search className="mr-1.5 size-3.5" />
              <span className="hidden sm:inline">Quick jump</span>
              <kbd className="ml-2 hidden rounded bg-card px-1.5 py-0.5 text-[10px] sm:inline">
                ⌘K
              </kbd>
            </Button>

            <Button asChild variant="ghost" size="sm" className="text-xs">
              <Link href="/">
                <Store className="mr-1.5 size-3.5" />
                Storefront
              </Link>
            </Button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </SidebarInset>

      <CommandDialog
        open={commandOpen}
        onOpenChange={setCommandOpen}
        title="Admin Quick Jump"
        description="Jump directly to any Pikly admin module."
      >
        <CommandInput placeholder="Search admin modules..." />
        <CommandList>
          <CommandEmpty>No modules found.</CommandEmpty>
          <CommandGroup heading="Modules">
            {flatItems.map((item) => (
              <CommandItem
                key={item.href}
                value={item.label}
                onSelect={() => {
                  setCommandOpen(false);
                  router.push(item.href);
                }}
              >
                {item.label}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </SidebarProvider>
  );
}
