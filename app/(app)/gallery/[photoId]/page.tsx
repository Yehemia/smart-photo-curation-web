import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BoundingBox } from "@phosphor-icons/react/dist/ssr";
import { EmptyState } from "@/components/shared/page-state";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Photo Detail",
};

export default async function PhotoDetailPlaceholderPage({
  params,
}: {
  params: Promise<{ photoId: string }>;
}) {
  const { photoId } = await params;
  const decodedId = decodeURIComponent(photoId);

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-[clamp(1.5rem,1.25rem+1vw,2rem)] font-semibold tracking-tight">
          Photo Detail
        </h1>
        <p className="max-w-[65ch] text-sm text-muted-foreground">
          Tampilan foto resolusi asli, overlay bounding box wajah, detail 7
          kelas ekspresi, dan shortcut keyboard untuk foto{" "}
          <code className="font-mono text-foreground">{decodedId}</code> akan
          dibangun penuh pada Phase 7.
        </p>
      </div>

      <EmptyState
        icon={<BoundingBox className="size-5" aria-hidden="true" />}
        title="Halaman Photo Detail (Menunggu Phase 7)"
        description="Route ini sudah terhubung dengan Gallery, App Shell, Auth Guard, dan Breadcrumb."
        action={
          <Button asChild variant="outline" size="sm">
            <Link href="/gallery">
              <ArrowLeft weight="bold" aria-hidden="true" />
              <span>Kembali ke Gallery</span>
            </Link>
          </Button>
        }
      />
    </section>
  );
}
