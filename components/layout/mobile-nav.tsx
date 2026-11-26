"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { List, SignOut } from "@phosphor-icons/react";
import { cn } from "cn";
import { APP_NAV_ITEMS, isNavItemActive } from "@/components/layout/nav-items";
import { BrandWordmark } from "@/components/shared/brand-wordmark";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useAuth } from "@/features/auth/auth-provider";
import { env } from "@/lib/env";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  function handleLogout() {
    setOpen(false);
    logout();
    router.replace("/login");
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="min-h-11 gap-2 lg:hidden"
          aria-expanded={open}
        >
          <List className="size-4" weight="bold" aria-hidden="true" />
          <span>Menu</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="top-0 left-0 flex h-dvh max-w-xs translate-x-0 translate-y-0 flex-col justify-between overflow-y-auto overscroll-contain rounded-none rounded-r-xl border-y-0 border-l-0 border-sidebar-border bg-sidebar p-4 text-sidebar-foreground sm:max-w-xs">
        <div className="flex flex-col gap-5">
          <DialogHeader className="border-b border-sidebar-border pb-4 text-left">
            <DialogTitle className="sr-only">Menu Workspace SPCA</DialogTitle>
            <DialogDescription className="sr-only">
              Pilih halaman utama aplikasi Smart Photo Curation Assistant.
            </DialogDescription>
            <BrandWordmark subtitle="Curation Workspace" />
          </DialogHeader>

          <nav aria-label="Utama mobile">
            <ul className="flex flex-col gap-1">
              {APP_NAV_ITEMS.map(({ href, label, Icon }) => {
                const active = isNavItemActive(pathname, href);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      onClick={() => setOpen(false)}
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

        <div className="flex flex-col gap-3 border-t border-sidebar-border pt-4">
          <div className="flex items-center justify-between gap-2 px-1 sm:hidden">
            <span className="text-xs opacity-80">Tema Tampilan</span>
            <ThemeToggle />
          </div>
          {env.isDemoMode ? (
            <div className="px-1 md:hidden">
              <Badge variant="pending" className="font-mono text-[11px]">
                Mode Simulasi Lokal
              </Badge>
            </div>
          ) : null}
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
            onClick={handleLogout}
            className="w-full justify-start border-sidebar-border bg-transparent text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          >
            <SignOut className="size-4" weight="bold" aria-hidden="true" />
            <span>Logout</span>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
