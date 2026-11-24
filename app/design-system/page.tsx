import type { Metadata } from "next";
import { DesignSystemWorkbench } from "@/components/shared/design-system-workbench";

export const metadata: Metadata = {
  title: "Design System",
  description:
    "Referensi warna, tipografi, komponen Animate UI, dan UI states untuk SPCA.",
};

export default function DesignSystemPage() {
  return <DesignSystemWorkbench />;
}
