"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, List, SignIn } from "@phosphor-icons/react";
import { BrandWordmark } from "@/components/shared/brand-wordmark";
import { ThemeToggle } from "@/components/shared/theme-toggle";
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

const NAV_LINKS = [
  { href: "#showcase", label: "Preview" },
  { href: "#workflow", label: "Alur Kerja" },
  { href: "#capabilities", label: "Kapabilitas" },
] as const;

export function LandingNavbar() {
  const { status } = useAuth();
  const isAuthenticated = status === "authenticated";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const progressBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = progressBarRef.current;
    if (!bar) return;

    const prefersMotion = window.matchMedia(
      "(prefers-reduced-motion: no-preference)"
    ).matches;
    if (!prefersMotion || CSS.supports("animation-timeline", "scroll()")) {
      return;
    }

    const updateProgress = () => {
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio =
        scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      bar.style.transform = `scaleX(${ratio})`;
    };

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, []);

  const navAuthHref = isAuthenticated ? "/dashboard" : "/login";
  const navAuthLabel = isAuthenticated ? "Buka Workspace" : "Sign In";
  const navAuthVariant = isAuthenticated ? "default" : "outline";

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-xs">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:px-6 sm:py-3 lg:px-8">
        <div className="flex min-w-0 items-center gap-4 lg:gap-7">
          <Link href="/" className="shrink-0 rounded-md p-0.5">
            <BrandWordmark
              subtitle="Curation Workspace"
              hideSubtitleOnMobile
            />
          </Link>

          <nav
            aria-label="Navigasi landing page"
            className="hidden items-center gap-0.5 md:flex lg:gap-1"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-full px-2.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary/60 hover:text-foreground lg:px-3.5"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <div className="hidden md:block">
            <ThemeToggle />
          </div>

          <Button
            asChild
            variant={navAuthVariant}
            shape="pill"
            size="sm"
            className="hidden min-h-10 px-4 md:inline-flex lg:px-4.5"
          >
            <Link href={navAuthHref}>
              {!isAuthenticated ? (
                <SignIn
                  className="size-4 transition-transform duration-200 group-hover/button:translate-x-0.5"
                  weight="bold"
                  aria-hidden="true"
                />
              ) : null}
              <span>{navAuthLabel}</span>
              {isAuthenticated ? (
                <ArrowRight
                  className="transition-transform duration-200 group-hover/button:translate-x-0.5"
                  weight="bold"
                  aria-hidden="true"
                />
              ) : null}
            </Link>
          </Button>

          <Dialog open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <DialogTrigger asChild>
              <Button
                type="button"
                variant="outline"
                shape="pill"
                size="sm"
                aria-label="Buka menu navigasi"
                className="relative h-9 min-h-9 gap-1.5 px-3.5 text-xs after:absolute after:-inset-y-1 after:inset-x-0 after:content-[''] md:hidden"
              >
                <List className="size-4" weight="bold" aria-hidden="true" />
                <span>Menu</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="top-3 right-3 left-3 max-h-[calc(100dvh-1.5rem)] w-auto max-w-none translate-x-0 translate-y-0 overflow-y-auto overscroll-contain rounded-2xl p-5 sm:top-4 sm:right-4 sm:left-auto sm:w-80">
              <DialogHeader className="text-left">
                <DialogTitle className="font-display text-base font-semibold">
                  Navigasi SPCA
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                  Jelajahi fitur kurasi foto atau masuk ke workspace.
                </DialogDescription>
              </DialogHeader>

              <nav aria-label="Menu mobile" className="flex flex-col gap-1">
                {NAV_LINKS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>

              <div className="flex items-center justify-between gap-3 border-t border-border pt-3.5">
                <span className="text-xs font-medium text-muted-foreground">
                  Tema Tampilan
                </span>
                <ThemeToggle />
              </div>

              <div className="flex flex-col gap-2.5 border-t border-border pt-3.5">
                <Button
                  asChild
                  variant={isAuthenticated ? "default" : "highlight"}
                  shape="pill"
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-11 w-full"
                >
                  <Link href={navAuthHref}>
                    {!isAuthenticated ? (
                      <SignIn className="size-4" weight="bold" aria-hidden="true" />
                    ) : null}
                    <span>{navAuthLabel}</span>
                    {isAuthenticated ? (
                      <ArrowRight weight="bold" aria-hidden="true" />
                    ) : null}
                  </Link>
                </Button>
                {!isAuthenticated ? (
                  <Button
                    asChild
                    variant="outline"
                    shape="pill"
                    onClick={() => setMobileMenuOpen(false)}
                    className="min-h-11 w-full"
                  >
                    <Link href="/register">Daftar Akun Baru</Link>
                  </Button>
                ) : null}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="h-0.5 w-full overflow-hidden bg-border/40"
      >
        <div
          ref={progressBarRef}
          className="spca-scroll-progress h-full w-full origin-left bg-highlight"
        />
      </div>
    </header>
  );
}
