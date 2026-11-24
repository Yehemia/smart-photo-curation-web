import type { Metadata } from "next";
import Link from "next/link";
import {
  Export,
  FolderSimple,
  GearSix,
  Images,
  SquaresFour,
} from "@phosphor-icons/react/dist/ssr";
import { EmptyState } from "@/components/shared/page-state";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default function DashboardPage() {
  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-[clamp(1.5rem,1.25rem+1vw,2rem)] font-semibold tracking-tight">
          Dashboard Workspace
        </h1>
        <p className="max-w-[65ch] text-sm text-muted-foreground">
          App Shell dan Auth Guard Phase 2 aktif. Ringkasan project, progres
          antrean, dan riwayat export akan diisi pada Phase 3.
        </p>
      </div>

      <EmptyState
        icon={<SquaresFour className="size-5" aria-hidden="true" />}
        title="Konten Dashboard dijadwalkan pada Phase 3"
        description="Gunakan navigasi Sidebar atau tombol di bawah untuk meninjau struktur route App Shell, pengaturan tema di Settings, atau referensi Design System."
        action={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="default" size="sm">
              <Link href="/projects">
                <FolderSimple weight="bold" aria-hidden="true" />
                <span>Projects</span>
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/gallery">
                <Images weight="bold" aria-hidden="true" />
                <span>Gallery</span>
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/exports">
                <Export weight="bold" aria-hidden="true" />
                <span>Exports</span>
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/settings">
                <GearSix weight="bold" aria-hidden="true" />
                <span>Settings</span>
              </Link>
            </Button>
          </div>
        }
      />
    </section>
  );
}
