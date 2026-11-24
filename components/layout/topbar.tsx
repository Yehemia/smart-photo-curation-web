"use client";

import { Breadcrumb } from "@/components/layout/breadcrumb";
import { MobileNav } from "@/components/layout/mobile-nav";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/features/auth/auth-provider";
import { env } from "@/lib/env";

export function Topbar() {
  const { user } = useAuth();

  return (
    <header className="flex min-h-14 shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border bg-background px-4 py-2 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <MobileNav />
        <Breadcrumb />
      </div>

      <div className="flex items-center gap-3">
        {env.isDemoMode && (
          <Badge variant="pending" className="font-mono text-[11px]">
            Mode Simulasi Lokal
          </Badge>
        )}
        {user ? (
          <span className="hidden max-w-52 truncate font-mono text-xs text-muted-foreground sm:inline">
            {user.email}
          </span>
        ) : null}
      </div>
    </header>
  );
}
