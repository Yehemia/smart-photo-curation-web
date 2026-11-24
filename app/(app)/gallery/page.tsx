import { Suspense } from "react";
import type { Metadata } from "next";
import { LoadingState } from "@/components/shared/page-state";
import { GalleryView } from "@/features/gallery/gallery-view";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Galeri thumbnail WebP, filter ekspresi wajah, dan seleksi kurasi foto SPCA.",
};

export default function GalleryPage() {
  return (
    <Suspense
      fallback={
        <LoadingState label="Menyiapkan filter dan galeri foto..." rows={4} />
      }
    >
      <GalleryView />
    </Suspense>
  );
}
