import Link from "next/link";
import { BrandWordmark } from "@/components/shared/brand-wordmark";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { GuestGuard } from "@/features/auth/auth-guard";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link href="/login" className="rounded-md p-1">
            <BrandWordmark
              variant="auth"
              subtitle="Smart Photo Curation Assistant"
            />
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-4 py-10 outline-none sm:px-6"
      >
        <GuestGuard>{children}</GuestGuard>
      </main>

      <footer className="border-t border-border bg-muted/50">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-muted-foreground sm:px-6">
          <span>Smart Photo Curation Assistant (SPCA)</span>
          <Link
            href="/design-system"
            className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Referensi Design System
          </Link>
        </div>
      </footer>
    </div>
  );
}
