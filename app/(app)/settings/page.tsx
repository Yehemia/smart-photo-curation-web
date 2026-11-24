import type { Metadata } from "next";
import { SettingsQuickView } from "@/features/auth/settings-quick-view";

export const metadata: Metadata = {
  title: "Settings",
};

export default function SettingsPage() {
  return <SettingsQuickView />;
}
