import type { Metadata } from "next";
import { PhotoUploadWorkbench } from "@/features/uploads/photo-upload-workbench";

export const metadata: Metadata = {
  title: "Upload Photos",
  description:
    "Unggah banyak foto sekaligus langsung ke object storage untuk diproses worker SPCA.",
};

export default async function ProjectUploadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PhotoUploadWorkbench projectId={decodeURIComponent(id)} />;
}
