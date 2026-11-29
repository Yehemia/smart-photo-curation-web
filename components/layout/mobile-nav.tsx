"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { List, SignOut } from "@phosphor-icons/react";
import { cn } from "cn";
import { motion } from "motion/react";
import { APP_NAV_ITEMS, isNavItemActive } from "@/components/layout/nav-items";
import { BrandWordmark } from "@/components/shared/brand-wordmark";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { useAuth } from "@/features/auth/auth-provider";
import { env } from "@/lib/env";

const ITEM_EASE = [0.22, 1, 0.36, 1] as const;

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
    <Drawer open={open} onOpenChange={setOpen} direction="left">
      <DrawerTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="min-h-11 gap-2 lg:hidden"
          aria-expanded={open}
        >
          <List className="size-4" weight="bold" aria-hidden="true" />
          <span>Menu</span>
        </Button>
      </DrawerTrigger>

      <DrawerContent
        closeLabel="Tutup sidebar navigasi"
        closeButtonClassName="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        className="justify-between overflow-y-auto overscroll-contain rounded-r-xl border-sidebar-border bg-sidebar pt-[max(1rem,env(safe-area-inset-top,0px))] pr-4 pb-[max(1rem,env(safe-area-inset-bottom,0px))] pl-[max(1rem,env(safe-area-inset-left,0px))] text-sidebar-foreground"
      >
        <div className="flex flex-col gap-5">
          <DrawerHeader className="border-b border-sidebar-border pr-12 pb-4 text-left">
            <DrawerTitle className="sr-only">Menu Workspace SPCA</DrawerTitle>
            <DrawerDescription className="sr-only">
              Pilih halaman utama aplikasi Smart Photo Curation Assistant.
            </DrawerDescription>
            <BrandWordmark subtitle="Curation Workspace" />
          </DrawerHeader>

          <nav aria-label="Utama mobile">
            <ul className="flex flex-col gap-1">
              {APP_NAV_ITEMS.map(({ href, label, Icon }, index) => {
                const active = isNavItemActive(pathname, href);
                return (
                  <motion.li
                    key={href}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.24,
                      delay: 0.05 + index * 0.03,
                      ease: ITEM_EASE,
                    }}
                  >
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
                  </motion.li>
                );
              })}
            </ul>
          </nav>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.26, delay: 0.14, ease: ITEM_EASE }}
          className="flex flex-col gap-3 border-t border-sidebar-border pt-4"
        >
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
            className="min-h-11 w-full justify-start border-sidebar-border bg-transparent text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          >
            <SignOut className="size-4" weight="bold" aria-hidden="true" />
            <span>Logout</span>
          </Button>
        </motion.div>
      </DrawerContent>
    </Drawer>
  );
}
