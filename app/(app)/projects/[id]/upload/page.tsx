import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, UploadSimple } from "@phosphor-icons/react/dist/ssr";
import { EmptyState } from "@/components/shared/page-state";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Upload Photos",
};

export default async function ProjectUploadPlaceholderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const decodedId = decodeURIComponent(id);

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-[clamp(1.5rem,1.25rem+1vw,2rem)] font-semibold tracking-tight">
          Upload Photos
        </h1>
        <p className="max-w-[65ch] text-sm text-muted-foreground">
          Unggah batch foto langsung ke object storage untuk project{" "}
          <code className="font-mono text-foreground">{decodedId}</code> akan
          dibangun penuh pada Phase 5.
        </p>
      </div>

      <EmptyState
        icon={<UploadSimple className="size-5" aria-hidden="true" />}
        title="Halaman Upload Photos (Menunggu Phase 5)"
        description="Route ini sudah terhubung dengan App Shell, Auth Guard, dan Breadcrumb."
        action={
          <Button asChild variant="outline" size="sm">
            <Link href={`/projects/${encodeURIComponent(decodedId)}`}>
              <ArrowLeft weight="bold" aria-hidden="true" />
              <span>Kembali ke Project Detail</span>
            </Link>
          </Button>
        }
      />
    </section>
  );
}
