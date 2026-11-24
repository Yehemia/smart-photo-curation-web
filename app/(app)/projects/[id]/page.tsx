import type { Metadata } from "next";
import { ProjectDetailView } from "@/features/projects/project-detail-view";

export const metadata: Metadata = {
  title: "Project Detail",
  description:
    "Ringkasan status pemrosesan dan kurasi satu sesi pemotretan SPCA.",
};

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProjectDetailView projectId={decodeURIComponent(id)} />;
}
