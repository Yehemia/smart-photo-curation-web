import type { Metadata } from "next";
import { RegisterForm } from "@/features/auth/register-form";

export const metadata: Metadata = {
  title: "Daftar Akun",
  description: "Buat akun baru Smart Photo Curation Assistant.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
