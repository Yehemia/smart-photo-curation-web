"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { SignOut } from "@phosphor-icons/react";
import { cn } from "cn";
import { APP_NAV_ITEMS, isNavItemActive } from "@/components/layout/nav-items";
import { BrandWordmark } from "@/components/shared/brand-wordmark";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/auth-provider";

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  function handleLogout() {
    logout();
    router.replace("/login");
  }

  return (
    <aside
      aria-label="Sidebar workspace"
      className="hidden w-60 shrink-0 flex-col justify-between border-r border-sidebar-border bg-sidebar text-sidebar-foreground lg:sticky lg:top-0 lg:flex lg:h-dvh lg:overflow-y-auto lg:overscroll-contain"
    >
      <div className="flex flex-col gap-6 p-4">
        <Link
          href="/dashboard"
          className="rounded-md p-1 transition-opacity hover:opacity-90"
        >
          <BrandWordmark subtitle="Curation Workspace" />
        </Link>

        <nav aria-label="Utama">
          <ul className="flex flex-col gap-1">
            {APP_NAV_ITEMS.map(({ href, label, Icon }) => {
              const active = isNavItemActive(pathname, href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-sidebar-primary text-sidebar-primary-foreground"
                        : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                    )}
                  >
                    <Icon
                      className="size-4 shrink-0"
                      weight={active ? "bold" : "regular"}
                      aria-hidden="true"
                    />
                    <span>{label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="flex flex-col gap-3 border-t border-sidebar-border p-4">
        {user ? (
          <div className="min-w-0 px-1">
            <p className="text-xs opacity-75">Masuk sebagai</p>
            <p className="truncate font-mono text-xs font-medium">
              {user.email}
            </p>
          </div>
        ) : null}
        <Button
          variant="outline"
          size="sm"
          onClick={handleLogout}
          className="min-h-10 w-full justify-start border-sidebar-border bg-transparent text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        >
          <SignOut className="size-4" weight="bold" aria-hidden="true" />
          <span>Logout</span>
        </Button>
      </div>
    </aside>
  );
}
