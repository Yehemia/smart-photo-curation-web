import type { Metadata } from "next";
import { LoginForm } from "@/features/auth/login-form";

export const metadata: Metadata = {
  title: "Masuk",
  description: "Masuk ke akun Smart Photo Curation Assistant.",
};

export default function LoginPage() {
  return <LoginForm />;
}
