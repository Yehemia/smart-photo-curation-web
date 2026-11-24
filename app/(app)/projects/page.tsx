import type { Metadata } from "next";
import Link from "next/link";
import { FolderSimple } from "@phosphor-icons/react/dist/ssr";
import { EmptyState } from "@/components/shared/page-state";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Projects",
};

export default function ProjectsPage() {
  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-[clamp(1.5rem,1.25rem+1vw,2rem)] font-semibold tracking-tight">
          Projects
        </h1>
        <p className="max-w-[65ch] text-sm text-muted-foreground">
          Pengelolaan daftar sesi pemotretan (buat, ubah, hapus, dan detail
          project) akan dibangun penuh pada Phase 4.
        </p>
      </div>

      <EmptyState
        icon={<FolderSimple className="size-5" aria-hidden="true" />}
        title="Halaman Projects (Menunggu Phase 4)"
        description="Route ini sudah terhubung dengan App Shell dan Auth Guard."
        action={
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard">Kembali ke Dashboard</Link>
          </Button>
        }
      />
    </section>
  );
}
