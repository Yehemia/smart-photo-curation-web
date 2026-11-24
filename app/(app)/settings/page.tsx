import type { Metadata } from "next";
import { AccountSettingsView } from "@/features/settings/account-settings-view";

export const metadata: Metadata = {
  title: "Settings",
  description: "Pengaturan akun aktif, tema tampilan, dan sesi SPCA.",
};

export default function SettingsPage() {
  return <AccountSettingsView />;
}
