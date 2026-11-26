"use client";

import { Breadcrumb } from "@/components/layout/breadcrumb";
import { MobileNav } from "@/components/layout/mobile-nav";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/features/auth/auth-provider";
import { env } from "@/lib/env";

export function Topbar() {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-30 flex min-h-14 shrink-0 items-center justify-between gap-2.5 border-b border-border bg-background/95 px-3.5 py-2 backdrop-blur-xs sm:px-6 lg:px-8">
      <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
        <MobileNav />
        <Breadcrumb />
      </div>

      <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
        {env.isDemoMode ? (
          <Badge
            variant="pending"
            className="hidden font-mono text-[11px] md:inline-flex"
          >
            Mode Simulasi Lokal
          </Badge>
        ) : null}
        {user ? (
          <span className="hidden max-w-48 truncate font-mono text-xs text-muted-foreground lg:inline">
            {user.email}
          </span>
        ) : null}
        <div className="hidden sm:block">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
