import type { Metadata } from "next";
import { ProjectsListView } from "@/features/projects/projects-list-view";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Daftar sesi pemotretan, pembuatan project baru, serta ringkasan status pemrosesan dan kurasi.",
};

export default function ProjectsPage() {
  return <ProjectsListView />;
}
