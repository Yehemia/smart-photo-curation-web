"use client";

import { useRouter } from "next/navigation";
import { SignOut } from "@phosphor-icons/react";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/features/auth/auth-provider";

export function SettingsQuickView() {
  const router = useRouter();
  const { user, logout } = useAuth();

  function handleLogout() {
    logout();
    router.replace("/login");
  }

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-[clamp(1.5rem,1.25rem+1vw,2rem)] font-semibold tracking-tight">
          Settings
        </h1>
        <p className="max-w-[65ch] text-sm text-muted-foreground">
          Informasi akun aktif, preferensi tema tampilan, dan pengelolaan sesi.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Akun Aktif</CardTitle>
            <CardDescription>
              Pengaturan lanjutan seperti ubah password dijadwalkan untuk versi
              pasca-MVP.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="rounded-md border border-border bg-muted px-3 py-2.5">
              <p className="text-xs text-muted-foreground">Email</p>
              <p className="mt-0.5 font-mono text-sm font-medium text-foreground">
                {user?.email ?? "-"}
              </p>
            </div>
            <div>
              <Button variant="destructive" onClick={handleLogout}>
                <SignOut weight="bold" aria-hidden="true" />
                <span>Logout dari Workspace</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tema Tampilan</CardTitle>
            <CardDescription>
              Dark Mode disarankan saat meninjau warna dan ekspresi foto agar
              antarmuka tidak mendominasi gambar.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ThemeToggle />
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
