import type { Metadata } from "next";
import { DashboardOverview } from "@/features/dashboard/dashboard-overview";

export const metadata: Metadata = {
  title: "Dashboard",
  description:
    "Ringkasan project pemotretan, progres pemrosesan foto, dan riwayat export SPCA.",
};

export default function DashboardPage() {
  return <DashboardOverview />;
}
