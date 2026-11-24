import { Suspense } from "react";
import type { Metadata } from "next";
import { LoadingState } from "@/components/shared/page-state";
import { ExportsView } from "@/features/exports/exports-view";

export const metadata: Metadata = {
  title: "Exports",
};

export default function ExportsPage() {
  return (
    <Suspense
      fallback={
        <LoadingState
          label="Menyiapkan riwayat dan generator export ZIP..."
          rows={4}
        />
      }
    >
      <ExportsView />
    </Suspense>
  );
}
