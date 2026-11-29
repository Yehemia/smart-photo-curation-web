"use client";

import { useRouter } from "next/navigation";
import {
  Keyboard,
  Palette,
  SignOut,
  UserCircle,
} from "@phosphor-icons/react";
import { ThemeToggle } from "@/components/shared/theme-toggle";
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
import { formatDateTime } from "@/utils/format";

const CURATION_SHORTCUTS = [
  { keyLabel: "K", description: "Tandai foto sebagai Keep" },
  { keyLabel: "R", description: "Tandai foto sebagai Reject" },
  { keyLabel: "P", description: "Kembalikan status ke Pending" },
  { keyLabel: "B", description: "Tampilkan atau sembunyikan bounding box wajah" },
  { keyLabel: "← / →", description: "Pindah ke foto sebelumnya atau berikutnya" },
] as const;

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
          Informasi akun aktif, preferensi tema ruang kurasi, dan pengelolaan
          sesi login.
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
              Detail akun yang sedang masuk pada workspace SPCA ini.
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

            <Separator />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="max-w-[45ch] text-xs text-muted-foreground">
                Keluar akan mengakhiri sesi akun Anda pada browser ini dan
                mengarahkan kembali ke halaman login.
              </p>
              <Button
                variant="destructive"
                onClick={handleLogout}
                className="min-h-11 w-full sm:min-h-10 sm:w-auto"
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
          <CardContent className="flex flex-col gap-3">
            <ThemeToggle />
            <p className="text-xs leading-relaxed text-muted-foreground">
              Pilihan tema tersimpan otomatis di browser ini dan disinkronkan
              antar-tab.
            </p>
          </CardContent>
        </Card>

        <Card className="min-w-0 md:col-span-12">
          <CardHeader>
            <div className="flex items-center gap-2 text-accent">
              <Keyboard className="size-5" weight="bold" aria-hidden="true" />
              <CardTitle>
                <h2>Pintasan Keyboard Kurasi</h2>
              </CardTitle>
            </div>
            <CardDescription>
              Gunakan pintasan berikut saat meninjau foto di halaman Photo
              Detail agar proses seleksi lebih cepat.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {CURATION_SHORTCUTS.map(({ keyLabel, description }) => (
                <div
                  key={keyLabel}
                  className="flex items-center justify-between gap-3 rounded-md border border-border bg-muted px-3 py-2.5"
                >
                  <dd className="text-xs text-muted-foreground">
                    {description}
                  </dd>
                  <dt className="shrink-0">
                    <kbd className="inline-flex min-w-7 items-center justify-center rounded-sm border border-border bg-card px-2 py-0.5 font-mono text-xs font-semibold text-foreground">
                      {keyLabel}
                    </kbd>
                  </dt>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
