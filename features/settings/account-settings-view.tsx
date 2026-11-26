"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Palette,
  SignOut,
  UserCircle,
  WifiHigh,
} from "@phosphor-icons/react";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/features/auth/auth-provider";
import { env } from "@/lib/env";
import { formatDateTime } from "@/utils/format";

export function AccountSettingsView() {
  const router = useRouter();
  const { user, logout } = useAuth();

  function handleLogout() {
    logout();
    router.replace("/login");
  }

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-[clamp(1.5rem,1.25rem+1vw,2rem)] font-semibold tracking-tight text-foreground">
          Settings
        </h1>
        <p className="max-w-[65ch] text-sm text-muted-foreground">
          Informasi akun aktif, preferensi tema tampilan ruang kurasi, dan
          pengelolaan sesi login.
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-12 lg:gap-6">
        <Card className="min-w-0 md:col-span-7">
          <CardHeader>
            <div className="flex items-center gap-2 text-accent">
              <UserCircle className="size-5" weight="bold" aria-hidden="true" />
              <CardTitle>
                <h2>Informasi Akun</h2>
              </CardTitle>
            </div>
            <CardDescription>
              Data sesi aktif yang terverifikasi. Pengaturan lanjutan seperti
              ubah password dijadwalkan untuk rilis pasca-MVP.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-md border border-border bg-muted p-3">
                <dt className="text-xs text-muted-foreground">Email Akun</dt>
                <dd className="mt-1 truncate font-mono text-sm font-medium text-foreground">
                  {user?.email ?? "-"}
                </dd>
              </div>
              <div className="rounded-md border border-border bg-muted p-3">
                <dt className="text-xs text-muted-foreground">
                  Terdaftar Sejak
                </dt>
                <dd className="mt-1 font-mono text-sm font-medium tabular-nums text-foreground">
                  {formatDateTime(user?.created_at)}
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-muted px-3 py-2.5">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <WifiHigh className="size-4" weight="bold" aria-hidden="true" />
                <span>Sumber Data Aktif</span>
              </div>
              {env.isDemoMode ? (
                <Badge variant="pending" className="font-mono text-xs">
                  Mode Simulasi Lokal
                </Badge>
              ) : (
                <Badge variant="keep" className="font-mono text-xs">
                  FastAPI ({env.apiBaseUrl})
                </Badge>
              )}
            </div>

            <Separator />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="max-w-[45ch] text-xs text-muted-foreground">
                Keluar akan menghapus token JWT dari browser ini dan mengarahkan
                kembali ke halaman login.
              </p>
              <Button
                variant="destructive"
                onClick={handleLogout}
                className="w-full sm:w-auto"
              >
                <SignOut weight="bold" aria-hidden="true" />
                <span>Logout dari Workspace</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="min-w-0 md:col-span-5">
          <CardHeader>
            <div className="flex items-center gap-2 text-accent">
              <Palette className="size-5" weight="bold" aria-hidden="true" />
              <CardTitle>
                <h2>Tampilan Workspace</h2>
              </CardTitle>
            </div>
            <CardDescription>
              Dark Mode menjadi default agar antarmuka meredup dan tidak
              memengaruhi penilaian warna maupun ekspresi foto.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <ThemeToggle />
            <p className="text-xs text-muted-foreground">
              Pilihan tema tersimpan otomatis di browser dan disinkronkan
              antar-tab tanpa kedipan layar saat muat ulang.
            </p>
            <Separator />
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-muted-foreground">
                Ingin meninjau token warna dan komponen?
              </span>
              <Link
                href="/design-system"
                className="text-xs font-medium text-accent underline-offset-4 hover:underline"
              >
                Buka Design System
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
