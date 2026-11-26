import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { AuthGuard } from "@/features/auth/auth-guard";

export default function AppShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <div className="flex min-h-dvh bg-background text-foreground">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar />
          <main
            id="main-content"
            tabIndex={-1}
            className="flex-1 px-3.5 py-4 outline-none sm:px-6 sm:py-6 lg:px-8"
          >
            <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 sm:gap-6">
              {children}
            </div>
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}
