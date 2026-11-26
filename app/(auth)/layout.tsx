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
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 sm:py-3 lg:px-8">
          <Link href="/" className="rounded-md p-0.5">
            <BrandWordmark
              variant="auth"
              subtitle="Curation Workspace"
            />
          </Link>

          <div className="flex items-center gap-2.5">
            <Button
              asChild
              variant="ghost"
              shape="pill"
              size="sm"
              className="hidden min-h-10 px-3.5 text-muted-foreground hover:text-foreground sm:inline-flex"
            >
              <Link href="/">
                <ArrowLeft className="size-4" weight="bold" aria-hidden="true" />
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
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
          <span>© 2026 Smart Photo Curation Assistant (SPCA)</span>
          <nav
            aria-label="Navigasi footer autentikasi"
            className="flex flex-wrap items-center gap-4"
          >
            <Link
              href="/#showcase"
              className="transition-colors hover:text-foreground"
            >
              Preview
            </Link>
            <Link
              href="/#workflow"
              className="transition-colors hover:text-foreground"
            >
              Alur Kerja
            </Link>
            <Link
              href="/#capabilities"
              className="transition-colors hover:text-foreground"
            >
              Kapabilitas
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
