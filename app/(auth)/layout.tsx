import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { BrandWordmark } from "@/components/shared/brand-wordmark";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";
import { GuestGuard } from "@/features/auth/auth-guard";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-xs">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2.5 px-4 py-2 sm:gap-3 sm:px-6 sm:py-3 lg:px-8">
          <Link href="/" className="shrink-0 rounded-md p-0.5">
            <BrandWordmark
              variant="auth"
              subtitle="Curation Workspace"
              hideSubtitleOnMobile
            />
          </Link>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <Button
              asChild
              variant="outline"
              shape="pill"
              size="sm"
              className="relative h-9 min-h-9 px-3 text-xs text-muted-foreground after:absolute after:-inset-y-1 after:inset-x-0 after:content-[''] hover:text-foreground sm:h-10 sm:min-h-10 sm:px-3.5 sm:text-sm"
            >
              <Link href="/">
                <ArrowLeft className="size-3.5 sm:size-4" weight="bold" aria-hidden="true" />
                <span>Beranda</span>
              </Link>
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-4 py-6 outline-none sm:px-6 sm:py-10 lg:px-8"
      >
        <GuestGuard>{children}</GuestGuard>
      </main>

      <footer className="border-t border-border bg-muted/40">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-center text-xs text-muted-foreground sm:flex-row sm:px-6 sm:text-left lg:px-8">
          <span>© 2026 Smart Photo Curation Assistant (SPCA)</span>
          <nav
            aria-label="Navigasi footer autentikasi"
            className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 sm:gap-x-4"
          >
            <Link
              href="/#showcase"
              className="inline-flex min-h-10 items-center px-1.5 transition-colors hover:text-foreground sm:min-h-8"
            >
              Preview
            </Link>
            <Link
              href="/#workflow"
              className="inline-flex min-h-10 items-center px-1.5 transition-colors hover:text-foreground sm:min-h-8"
            >
              Alur Kerja
            </Link>
            <Link
              href="/#capabilities"
              className="inline-flex min-h-10 items-center px-1.5 transition-colors hover:text-foreground sm:min-h-8"
            >
              Kapabilitas
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
