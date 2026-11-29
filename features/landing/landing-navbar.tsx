"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Aperture,
  ArrowRight,
  List,
  ListNumbers,
  SignIn,
  SlidersHorizontal,
} from "@phosphor-icons/react";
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
  {
    href: "#showcase",
    label: "Preview",
    hint: "Pratinjau deteksi wajah interaktif",
    Icon: Aperture,
  },
  {
    href: "#workflow",
    label: "Alur Kerja",
    hint: "4 tahap dari unggah hingga ZIP",
    Icon: ListNumbers,
  },
  {
    href: "#capabilities",
    label: "Kapabilitas",
    hint: "Filter, shortcut, dan batas AI",
    Icon: SlidersHorizontal,
  },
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
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 pt-[env(safe-area-inset-top,0px)] backdrop-blur-xs">
      <div className="mx-auto flex min-h-14 w-full max-w-6xl items-center justify-between gap-2 px-4 py-1.5 sm:min-h-16 sm:gap-3 sm:px-6 sm:py-2.5 lg:px-8">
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
                className="rounded-md px-2.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary/60 hover:text-foreground lg:px-3.5"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <ThemeToggle />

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
                size="sm"
                aria-label="Buka menu navigasi"
                className="min-h-11 gap-1.5 rounded-md px-3 text-xs font-medium md:hidden"
              >
                <List className="size-4" weight="bold" aria-hidden="true" />
                <span>Menu</span>
              </Button>
            </DialogTrigger>
            <DialogContent
              data-side="top"
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              exitTransition={{ duration: 0.18, ease: [0.32, 0, 0.67, 0] }}
              className="top-[max(0.75rem,env(safe-area-inset-top,0px))] right-3 left-3 max-h-[calc(100dvh-1.5rem)] w-auto max-w-none translate-x-0 translate-y-0 overflow-y-auto overscroll-contain rounded-xl p-5 sm:top-4 sm:right-4 sm:left-auto sm:w-80"
            >
              <DialogHeader className="pr-10 text-left">
                <DialogTitle className="font-display text-base font-semibold">
                  Navigasi SPCA
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                  Lompat ke bagian utama atau masuk ke workspace.
                </DialogDescription>
              </DialogHeader>

              <nav aria-label="Menu mobile" className="flex flex-col gap-1">
                {NAV_LINKS.map(({ href, label, hint, Icon }) => (
                  <a
                    key={href}
                    href={href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-12 items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors hover:bg-secondary active:bg-secondary/80"
                  >
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-md border border-border bg-muted text-accent">
                      <Icon className="size-4" weight="bold" aria-hidden="true" />
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <span className="text-sm font-medium text-foreground">
                        {label}
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        {hint}
                      </span>
                    </span>
                  </a>
                ))}
              </nav>

              <div className="flex flex-col gap-2.5 border-t border-border pt-4">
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
                    <span>{isAuthenticated ? "Buka Workspace" : "Masuk ke Workspace"}</span>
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
