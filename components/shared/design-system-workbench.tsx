"use client";

import { useState } from "react";
import {
  Aperture,
  ArrowClockwise,
  BoundingBox,
  CaretDown,
  CheckCircle,
  Clock,
  Export,
  FolderSimple,
  GearSix,
  Images,
  Info,
  SlidersHorizontal,
  SquaresFour,
  UploadSimple,
  WarningCircle,
  XCircle,
} from "@phosphor-icons/react";
import { cn } from "cn";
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
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  EXPRESSION_LABELS,
  type CurationStatus,
  type ExpressionLabel,
} from "@/types/curation";

const PRIMARY_SWATCHES = [
  {
    name: "Background",
    token: "--background",
    darkHex: "#0A0F14",
    lightHex: "#F7F4EE",
    role: "Latar utama aplikasi",
    swatchClass: "bg-background border-input",
  },
  {
    name: "Surface Sidebar",
    token: "--sidebar",
    darkHex: "#0F3D3E",
    lightHex: "#ECE6DC",
    role: "Sidebar dan panel navigasi",
    swatchClass: "bg-sidebar border-input",
  },
  {
    name: "Surface Card",
    token: "--card",
    darkHex: "#111F24",
    lightHex: "#FFFFFF",
    role: "Turunan dark teal untuk panel",
    swatchClass: "bg-card border-input",
  },
  {
    name: "Primary",
    token: "--primary",
    darkHex: "#2E6F73",
    lightHex: "#2E6F73",
    role: "Tombol utama dan elemen interaktif",
    swatchClass: "bg-primary border-transparent",
  },
  {
    name: "Accent",
    token: "--accent",
    darkHex: "#7FB3B8",
    lightHex: "#1F5E62",
    role: "Hover, active, dan fokus keyboard",
    swatchClass: "bg-accent border-transparent",
  },
  {
    name: "Warm Neutral",
    token: "--foreground",
    darkHex: "#EADCC8",
    lightHex: "#0F2326",
    role: "Heading dan teks utama",
    swatchClass: "bg-foreground border-transparent",
  },
  {
    name: "Highlight Orange",
    token: "--highlight",
    darkHex: "#C6601F",
    lightHex: "#B55418",
    role: "CTA khusus (maksimal 1 sampai 2 per layar)",
    swatchClass: "bg-highlight border-transparent",
  },
] as const;

const SEMANTIC_SWATCHES = [
  {
    status: "Keep",
    variant: "keep" as const,
    baseHex: "#22C55E",
    meaning: "Foto dipertahankan untuk export",
    Icon: CheckCircle,
  },
  {
    status: "Reject",
    variant: "reject" as const,
    baseHex: "#EF4444",
    meaning: "Foto ditolak dari seleksi akhir",
    Icon: XCircle,
  },
  {
    status: "Pending",
    variant: "pending" as const,
    baseHex: "#EAB308",
    meaning: "Menunggu tinjauan fotografer",
    Icon: Clock,
  },
  {
    status: "Processing",
    variant: "processing" as const,
    baseHex: "#3B82F6",
    meaning: "Antrean deteksi wajah dan ekspresi",
    Icon: Aperture,
  },
] as const;

const SIDEBAR_PREVIEW_ITEMS = [
  { id: "dashboard", label: "Dashboard", Icon: SquaresFour },
  { id: "projects", label: "Projects", Icon: FolderSimple },
  { id: "gallery", label: "Gallery", Icon: Images },
  { id: "exports", label: "Exports", Icon: Export },
  { id: "settings", label: "Settings", Icon: GearSix },
] as const;

const CURATION_LABELS: Record<CurationStatus, string> = {
  keep: "Keep",
  reject: "Reject",
  pending: "Pending",
};

export function DesignSystemWorkbench() {
  const [activeNav, setActiveNav] = useState<string>("gallery");
  const [curationStatus, setCurationStatus] =
    useState<CurationStatus>("pending");
  const [showBoundingBox, setShowBoundingBox] = useState<boolean>(true);
  const [queueProgress, setQueueProgress] = useState<number>(64);
  const [selectedExpression, setSelectedExpression] =
    useState<ExpressionLabel>("happy");
  const [exportConfirmed, setExportConfirmed] = useState<boolean>(false);

  const [projectName, setProjectName] = useState<string>("");
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [retryStatus, setRetryStatus] = useState<string | null>(null);

  function handleProjectSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = projectName.trim();
    if (trimmed.length < 3) {
      setFormSuccess(null);
      setFormError(
        "Nama project minimal 3 karakter agar mudah dikenali di daftar sesi."
      );
      return;
    }
    setFormError(null);
    setFormSuccess(`Validasi berhasil untuk nama project "${trimmed}".`);
  }

  function advanceProgress() {
    setQueueProgress((prev) => (prev >= 100 ? 20 : Math.min(100, prev + 18)));
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="z-40 border-b border-border bg-background/95 md:sticky md:top-0 supports-backdrop-filter:backdrop-blur-xs">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div
              aria-hidden="true"
              className="relative flex size-9 items-center justify-center rounded-sm border border-input bg-sidebar text-sidebar-foreground"
            >
              <span className="absolute top-1 left-1 size-1.5 border-t border-l border-accent" />
              <span className="absolute top-1 right-1 size-1.5 border-t border-r border-accent" />
              <span className="absolute bottom-1 left-1 size-1.5 border-b border-l border-accent" />
              <span className="absolute right-1 bottom-1 size-1.5 border-r border-b border-accent" />
              <Aperture className="size-4" weight="bold" />
            </div>
            <div>
              <div className="font-display text-sm font-semibold tracking-tight text-foreground">
                SPCA
              </div>
              <p className="text-xs text-muted-foreground">
                Design System Foundation (Placeholder Wordmark)
              </p>
            </div>
          </div>

          <nav
            aria-label="Navigasi bagian design system"
            className="hidden items-center gap-1 md:flex"
          >
            <a
              href="#palette"
              className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              Palette
            </a>
            <a
              href="#typography"
              className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              Tipografi
            </a>
            <a
              href="#components"
              className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              Komponen
            </a>
            <a
              href="#states"
              className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              UI States
            </a>
          </nav>

          <ThemeToggle />
        </div>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-12 px-4 py-8 outline-none sm:px-6 md:gap-16 md:py-12 lg:px-8"
      >
        <section className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="flex min-w-0 flex-col gap-5 lg:col-span-7">
            <h1 className="font-display text-[clamp(1.75rem,1.4rem+1.4vw,2.5rem)] leading-[1.15] font-semibold tracking-tight text-foreground">
              Smart Photo Curation Assistant Design System
            </h1>
            <p className="max-w-[65ch] text-base text-muted-foreground">
              Fondasi visual Dark Teal dan Warm Orange dengan arah Geometric
              Minimalist. Antarmuka dirancang meredup agar warna dan ekspresi
              foto tetap menjadi pusat perhatian fotografer, baik pada Dark Mode
              default maupun Light Mode.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="highlight">
                    <Export weight="bold" aria-hidden="true" />
                    Simulasi Export ZIP
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Konfirmasi Export Foto Keep</DialogTitle>
                    <DialogDescription>
                      Contoh dialog berbasis Animate UI. Menekan Escape atau
                      tombol tutup akan menutup panel ini secara aksesibel.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="rounded-md border border-border bg-muted p-3 text-sm">
                    <p className="font-medium text-foreground">
                      Format arsip: foto asli (bukan crop wajah)
                    </p>
                    <p className="mt-1 text-muted-foreground">
                      Status foto pada simulasi saat ini:{" "}
                      <span className="font-mono font-medium text-foreground">
                        {CURATION_LABELS[curationStatus]}
                      </span>
                    </p>
                  </div>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant="outline">Batal</Button>
                    </DialogClose>
                    <DialogClose asChild>
                      <Button
                        variant="default"
                        onClick={() => setExportConfirmed(true)}
                      >
                        Buat Export Job
                      </Button>
                    </DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              <Button
                variant="outline"
                onClick={() => setExportConfirmed(false)}
                disabled={!exportConfirmed}
              >
                Reset Status Simulasi
              </Button>
            </div>

            <div aria-live="polite" className="min-h-6 text-sm">
              {exportConfirmed ? (
                <p className="inline-flex items-center gap-2 text-status-keep">
                  <CheckCircle weight="bold" className="size-4" aria-hidden="true" />
                  Simulasi export job berhasil dikonfirmasi dari dialog Animate UI.
                </p>
              ) : (
                <p className="text-muted-foreground">
                  Halaman pratinjau sementara sebelum implementasi route{" "}
                  <code className="font-mono text-foreground">/login</code> dan{" "}
                  <code className="font-mono text-foreground">/dashboard</code>.
                </p>
              )}
            </div>
          </div>

          <aside
            aria-label="Pratinjau permukaan sidebar SPCA"
            className="min-w-0 rounded-lg border border-sidebar-border bg-sidebar p-4 text-sidebar-foreground lg:col-span-5"
          >
            <div className="flex items-center justify-between border-b border-sidebar-border pb-3">
              <span className="font-display text-sm font-semibold">
                Sidebar Surface Preview
              </span>
              <span className="font-mono text-xs opacity-80">
                Dark #0F3D3E / Light #ECE6DC
              </span>
            </div>
            <ul className="mt-3 flex flex-col gap-1">
              {SIDEBAR_PREVIEW_ITEMS.map(({ id, label, Icon }) => {
                const isActive = activeNav === id;
                return (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => setActiveNav(id)}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "flex min-h-11 w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm font-medium transition-colors",
                        isActive
                          ? "bg-sidebar-primary text-sidebar-primary-foreground"
                          : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                      )}
                    >
                      <Icon
                        className="size-4 shrink-0"
                        weight={isActive ? "bold" : "regular"}
                        aria-hidden="true"
                      />
                      <span>{label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>
        </section>

        <Separator />

        <section id="palette" className="flex scroll-mt-24 flex-col gap-6">
          <div className="flex flex-col gap-1">
            <h2 className="font-display text-[clamp(1.25rem,1.1rem+0.6vw,1.625rem)] font-semibold tracking-tight">
              Color Palette & Semantic Tokens
            </h2>
            <p className="max-w-[65ch] text-sm text-muted-foreground">
              Seluruh kombinasi teks dan batas kontrol telah diverifikasi pada
              rasio kontras WCAG AA (minimal 4.5:1 untuk teks normal dan 3.0:1
              untuk batas elemen interaktif).
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PRIMARY_SWATCHES.map((swatch) => (
              <div
                key={swatch.token}
                className="flex min-w-0 flex-col gap-3 rounded-lg border border-border bg-card p-4"
              >
                <div
                  className={cn(
                    "h-16 w-full rounded-md border",
                    swatch.swatchClass
                  )}
                />
                <div className="flex flex-col gap-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-sm font-semibold text-card-foreground">
                      {swatch.name}
                    </h3>
                    <code className="font-mono text-xs text-muted-foreground">
                      {swatch.token}
                    </code>
                  </div>
                  <p className="text-xs text-muted-foreground">{swatch.role}</p>
                  <p className="font-mono text-xs text-foreground">
                    Dark {swatch.darkHex} / Light {swatch.lightHex}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SEMANTIC_SWATCHES.map(({ status, variant, baseHex, meaning, Icon }) => (
              <div
                key={status}
                className="flex min-w-0 flex-col justify-between gap-3 rounded-lg border border-border bg-card p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={variant}>
                    <Icon weight="bold" aria-hidden="true" />
                    {status}
                  </Badge>
                  <code className="font-mono text-xs text-muted-foreground">
                    {baseHex}
                  </code>
                </div>
                <p className="text-xs text-muted-foreground">{meaning}</p>
              </div>
            ))}
          </div>
        </section>

        <Separator />

        <section id="typography" className="grid scroll-mt-24 grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="flex min-w-0 flex-col gap-2 lg:col-span-4">
            <h2 className="font-display text-[clamp(1.25rem,1.1rem+0.6vw,1.625rem)] font-semibold tracking-tight">
              Tipografi & Telemetri Foto
            </h2>
            <p className="text-sm text-muted-foreground">
              Plus Jakarta Sans untuk struktur judul, DM Sans untuk antarmuka
              kerja harian, dan IBM Plex Mono dengan tabular numerals untuk
              metadata teknis serta confidence score.
            </p>
          </div>

          <div className="flex min-w-0 flex-col gap-4 rounded-lg border border-border bg-card p-5 lg:col-span-8">
            <div className="border-b border-border pb-4">
              <span className="font-mono text-xs text-muted-foreground">
                Display / Heading (Plus Jakarta Sans)
              </span>
              <p className="mt-1 font-display text-2xl font-semibold tracking-tight text-foreground">
                Sesi Wisuda Fakultas Teknik 2026
              </p>
            </div>
            <div className="border-b border-border pb-4">
              <span className="font-mono text-xs text-muted-foreground">
                Body / UI Copy (DM Sans, max 65ch)
              </span>
              <p className="mt-1 max-w-[65ch] text-sm text-foreground">
                Hasil deteksi wajah dan klasifikasi ekspresi ditampilkan sebagai
                informasi pendukung peninjauan awal. Keputusan Keep atau Reject
                tetap ditentukan penuh oleh fotografer.
              </p>
            </div>
            <div>
              <span className="font-mono text-xs text-muted-foreground">
                Technical Telemetry (IBM Plex Mono, tabular-nums, contoh format)
              </span>
              <dl className="mt-2 grid grid-cols-2 gap-3 font-mono text-xs tabular-nums sm:grid-cols-4">
                <div className="rounded-sm border border-border bg-muted p-2.5">
                  <dt className="text-muted-foreground">File</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    IMG_4021.JPG
                  </dd>
                </div>
                <div className="rounded-sm border border-border bg-muted p-2.5">
                  <dt className="text-muted-foreground">Dimensi</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    6000 x 4000
                  </dd>
                </div>
                <div className="rounded-sm border border-border bg-muted p-2.5">
                  <dt className="text-muted-foreground">Confidence</dt>
                  <dd className="mt-0.5 font-medium text-foreground">94.2%</dd>
                </div>
                <div className="rounded-sm border border-border bg-muted p-2.5">
                  <dt className="text-muted-foreground">Model</dt>
                  <dd className="mt-0.5 font-medium text-foreground">v1.0.0</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        <Separator />

        <section id="components" className="flex scroll-mt-24 flex-col gap-6">
          <div className="flex flex-col gap-1">
            <h2 className="font-display text-[clamp(1.25rem,1.1rem+0.6vw,1.625rem)] font-semibold tracking-tight">
              Komponen Interaktif (Animate UI + Phosphor)
            </h2>
            <p className="max-w-[65ch] text-sm text-muted-foreground">
              Uji interaksi langsung untuk tombol, badge kurasi, switch overlay
              bounding box, progress antrean, tabs, tooltip, dropdown filter,
              dan validasi input.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card className="min-w-0 lg:col-span-6">
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle>Simulasi Photo Curation Frame</CardTitle>
                  <Badge variant={curationStatus}>
                    {curationStatus === "keep" && (
                      <CheckCircle weight="bold" aria-hidden="true" />
                    )}
                    {curationStatus === "reject" && (
                      <XCircle weight="bold" aria-hidden="true" />
                    )}
                    {curationStatus === "pending" && (
                      <Clock weight="bold" aria-hidden="true" />
                    )}
                    {CURATION_LABELS[curationStatus]}
                  </Badge>
                </div>
                <CardDescription>
                  Placeholder media geometris dengan viewfinder corner motif dan
                  scrim gelap untuk label di atas foto.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="relative flex min-h-60 w-full items-center justify-center overflow-hidden rounded-md border border-border bg-muted px-4 py-12 sm:aspect-[16/10] sm:min-h-0">
                  <span className="absolute top-3 left-3 size-4 border-t-2 border-l-2 border-accent" />
                  <span className="absolute top-3 right-3 size-4 border-t-2 border-r-2 border-accent" />
                  <span className="absolute bottom-3 left-3 size-4 border-b-2 border-l-2 border-accent" />
                  <span className="absolute right-3 bottom-3 size-4 border-r-2 border-b-2 border-accent" />

                  <div className="relative mb-6 flex size-28 flex-col items-center justify-center rounded-sm border border-border bg-card/70 text-center sm:mb-4 sm:size-36">
                    <span className="px-2 font-mono text-[11px] text-muted-foreground sm:text-xs">
                      [PHOTO PLACEHOLDER]
                    </span>
                    {showBoundingBox && (
                      <div
                        className="pointer-events-none absolute -inset-2 border-2 border-highlight"
                        aria-label="Overlay bounding box wajah aktif"
                      >
                        <span className="absolute -top-6 left-0 rounded-xs bg-scrim px-1.5 py-0.5 font-mono text-[11px] font-medium whitespace-nowrap text-scrim-foreground">
                          {selectedExpression} · 94.2%
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="absolute right-3 bottom-3 left-3 flex flex-wrap items-center justify-between gap-2 rounded-sm bg-scrim px-3 py-1.5 font-mono text-xs text-scrim-foreground">
                    <span>SAMPLE_FRAME.WEBP</span>
                    <span>1 wajah terdeteksi</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-muted px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <BoundingBox
                      className="size-4 text-accent"
                      weight="regular"
                      aria-hidden="true"
                    />
                    <Label htmlFor="bbox-toggle" className="text-sm font-medium">
                      Tampilkan Bounding Box Wajah
                    </Label>
                  </div>
                  <Switch
                    id="bbox-toggle"
                    checked={showBoundingBox}
                    onCheckedChange={setShowBoundingBox}
                  />
                </div>

                <div
                  role="group"
                  aria-label="Aksi cepat status kurasi foto"
                  className="flex flex-wrap gap-2"
                >
                  <Button
                    variant={curationStatus === "keep" ? "default" : "outline"}
                    onClick={() => setCurationStatus("keep")}
                    aria-pressed={curationStatus === "keep"}
                  >
                    <CheckCircle weight="bold" aria-hidden="true" />
                    Keep (K)
                  </Button>
                  <Button
                    variant={
                      curationStatus === "reject" ? "destructive" : "outline"
                    }
                    onClick={() => setCurationStatus("reject")}
                    aria-pressed={curationStatus === "reject"}
                  >
                    <XCircle weight="bold" aria-hidden="true" />
                    Reject (R)
                  </Button>
                  <Button
                    variant={
                      curationStatus === "pending" ? "secondary" : "outline"
                    }
                    onClick={() => setCurationStatus("pending")}
                    aria-pressed={curationStatus === "pending"}
                  >
                    <Clock weight="bold" aria-hidden="true" />
                    Pending (P)
                  </Button>
                </div>

                <div className="flex flex-col gap-2 pt-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-muted-foreground">
                      Simulasi Queue Progress (Animate UI)
                    </span>
                    <span className="font-mono font-medium tabular-nums text-foreground">
                      {queueProgress}%
                    </span>
                  </div>
                  <Progress
                    value={queueProgress}
                    aria-label="Progres pemrosesan antrean foto"
                  />
                  <div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={advanceProgress}
                    >
                      <ArrowClockwise weight="bold" aria-hidden="true" />
                      Ubah Nilai Progres
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="min-w-0 lg:col-span-6">
              <CardHeader>
                <CardTitle>Tabs, Kontrol, Validasi & Filter</CardTitle>
                <CardDescription>
                  Interaksi Animate UI untuk navigasi tab, tooltip, dropdown
                  menu, dan validasi form aksesibel.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="controls" className="w-full">
                  <TabsList className="w-full">
                    <TabsTrigger value="controls">Kontrol</TabsTrigger>
                    <TabsTrigger value="form">Formulir</TabsTrigger>
                    <TabsTrigger value="filter">Filter Ekspresi</TabsTrigger>
                  </TabsList>

                  <TabsContent value="controls" className="mt-4 flex flex-col gap-5">
                    <div className="flex flex-col gap-2">
                      <span className="text-xs font-medium text-muted-foreground">
                        Varian Tombol
                      </span>
                      <div className="flex flex-wrap gap-2">
                        <Button variant="default">Primary</Button>
                        <Button variant="secondary">Secondary</Button>
                        <Button variant="outline">Outline</Button>
                        <Button variant="ghost">Ghost</Button>
                        <Button variant="destructive">Hapus</Button>
                        <Button variant="default" disabled>
                          Disabled
                        </Button>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <span className="text-xs font-medium text-muted-foreground">
                        Tooltip Aksesibel (Animate UI)
                      </span>
                      <div className="flex items-center gap-2">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="outline"
                              size="icon"
                              aria-label="Informasi tentang batas prediksi model"
                            >
                              <Info weight="bold" aria-hidden="true" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent sideOffset={6}>
                            Label ekspresi bersifat pendukung, bukan penilaian
                            psikologis.
                          </TooltipContent>
                        </Tooltip>
                        <span className="text-xs text-muted-foreground">
                          Arahkan kursor atau fokus keyboard (Tab) ke tombol ikon.
                        </span>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="form" className="mt-4">
                    <form
                      onSubmit={handleProjectSubmit}
                      noValidate
                      className="flex flex-col gap-4"
                    >
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="project-name-input">
                          Nama Project Pemotretan
                        </Label>
                        <Input
                          id="project-name-input"
                          name="projectName"
                          placeholder="Contoh: Wisuda Gelombang II"
                          value={projectName}
                          onChange={(e) => {
                            setProjectName(e.target.value);
                            if (formError) setFormError(null);
                          }}
                          aria-invalid={Boolean(formError)}
                          aria-describedby={
                            formError
                              ? "project-name-error"
                              : "project-name-hint"
                          }
                        />
                        {formError ? (
                          <p
                            id="project-name-error"
                            role="alert"
                            className="flex items-center gap-1.5 text-xs text-status-reject"
                          >
                            <WarningCircle
                              weight="bold"
                              className="size-3.5 shrink-0"
                              aria-hidden="true"
                            />
                            {formError}
                          </p>
                        ) : (
                          <p
                            id="project-name-hint"
                            className="text-xs text-muted-foreground"
                          >
                            Coba tekan tombol simpan saat kosong untuk menguji
                            state error aksesibel.
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <Button type="submit" variant="default">
                          <UploadSimple weight="bold" aria-hidden="true" />
                          Uji Validasi Form
                        </Button>
                        {formSuccess && (
                          <p
                            role="status"
                            className="text-xs font-medium text-status-keep"
                          >
                            {formSuccess}
                          </p>
                        )}
                      </div>
                    </form>
                  </TabsContent>

                  <TabsContent value="filter" className="mt-4 flex flex-col gap-4">
                    <p className="text-sm text-muted-foreground">
                      Pilih salah satu dari 7 label ekspresi FER2013 untuk
                      memperbarui tag pada simulasi bounding box di samping.
                    </p>
                    <div className="flex flex-wrap items-center gap-3">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline">
                            <SlidersHorizontal
                              weight="bold"
                              aria-hidden="true"
                            />
                            Ekspresi: {selectedExpression}
                            <CaretDown weight="bold" aria-hidden="true" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start">
                          <DropdownMenuLabel>
                            Filter Kelas Ekspresi
                          </DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          {EXPRESSION_LABELS.map((label) => (
                            <DropdownMenuItem
                              key={label}
                              onSelect={() => setSelectedExpression(label)}
                            >
                              <span className="capitalize">{label}</span>
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>

                      <Badge variant="outline" className="font-mono">
                        Aktif: {selectedExpression}
                      </Badge>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </section>

        <Separator />

        <section id="states" className="flex scroll-mt-24 flex-col gap-6">
          <div className="flex flex-col gap-1">
            <h2 className="font-display text-[clamp(1.25rem,1.1rem+0.6vw,1.625rem)] font-semibold tracking-tight">
              Mandatory UI States (Empty, Loading, Error)
            </h2>
            <p className="max-w-[65ch] text-sm text-muted-foreground">
              Standar tampilan kondisi data pada setiap halaman SPCA: selalu
              menjelaskan penyebab secara jujur dan menyediakan langkah
              berikutnya.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Card className="justify-between">
              <CardHeader>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Images className="size-5" aria-hidden="true" />
                  <CardTitle className="text-base">Empty State</CardTitle>
                </div>
                <CardDescription>
                  Belum ada foto pada project ini. Unggah foto berformat JPG,
                  PNG, atau WebP untuk mulai mendeteksi wajah dan ekspresi.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => setCurationStatus("pending")}
                >
                  <UploadSimple weight="bold" aria-hidden="true" />
                  Fokus ke Simulasi Frame
                </Button>
              </CardContent>
            </Card>

            <Card className="justify-between">
              <CardHeader>
                <div className="flex items-center gap-2 text-status-processing">
                  <Aperture className="size-5" aria-hidden="true" />
                  <CardTitle className="text-base">Loading State</CardTitle>
                </div>
                <CardDescription>
                  Memuat daftar thumbnail WebP dan metadata prediksi ekspresi
                  dari server.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                <div className="h-3 w-4/5 rounded-xs bg-muted" />
                <div className="h-3 w-3/5 rounded-xs bg-muted" />
                <p className="pt-1 font-mono text-xs text-muted-foreground">
                  Status: mengambil batch metadata...
                </p>
              </CardContent>
            </Card>

            <Card className="justify-between border-status-reject-border">
              <CardHeader>
                <div className="flex items-center gap-2 text-status-reject">
                  <WarningCircle
                    className="size-5"
                    weight="bold"
                    aria-hidden="true"
                  />
                  <CardTitle className="text-base">Error State</CardTitle>
                </div>
                <CardDescription>
                  Gagal terhubung ke API backend untuk memuat hasil pemrosesan
                  foto. Periksa koneksi lalu coba muat ulang.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setRetryStatus("Permintaan muat ulang simulasi dikirim.")
                  }
                >
                  <ArrowClockwise weight="bold" aria-hidden="true" />
                  Coba Muat Ulang
                </Button>
                {retryStatus && (
                  <p role="status" className="text-xs text-muted-foreground">
                    {retryStatus}
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-muted/60">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-muted-foreground sm:px-6 lg:px-8">
          <span>Smart Photo Curation Assistant (SPCA) Design System</span>
          <span className="font-mono">
            Dark Teal & Warm Orange · Geometric Minimalist
          </span>
        </div>
      </footer>
    </div>
  );
}
