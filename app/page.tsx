import type { Metadata } from "next";
import { LandingPageView } from "@/features/landing/landing-page-view";

export const metadata: Metadata = {
  title: "SPCA | Platform Kurasi Foto Studio Berbasis Ekspresi Wajah",
  description:
    "Tinjau ekspresi wajah 7 kelas secara interaktif, tandai Keep/Reject dengan keyboard shortcut, dan ekspor foto asli resolusi penuh ke arsip ZIP.",
};

export default function RootLandingPage() {
  return <LandingPageView />;
}
