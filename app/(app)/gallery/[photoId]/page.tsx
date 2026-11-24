import { Suspense } from "react";
import type { Metadata } from "next";
import { LoadingState } from "@/components/shared/page-state";
import { PhotoDetailView } from "@/features/gallery/photo-detail-view";

export const metadata: Metadata = {
  title: "Photo Detail",
};

export default async function PhotoDetailPage({
  params,
}: {
  params: Promise<{ photoId: string }>;
}) {
  const { photoId } = await params;
  const decodedId = decodeURIComponent(photoId);

  return (
    <Suspense
      fallback={
        <LoadingState
          label="Menyiapkan ruang inspeksi foto dan bounding box..."
          rows={5}
        />
      }
    >
      <PhotoDetailView photoId={decodedId} />
    </Suspense>
  );
}
