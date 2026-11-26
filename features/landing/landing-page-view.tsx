"use client";

import Link from "next/link";
import {
  ArrowRight,
  BoundingBox,
  Export,
  Funnel,
  Keyboard,
  ShieldCheck,
} from "@phosphor-icons/react";
import { motion } from "motion/react";
import { BrandWordmark } from "@/components/shared/brand-wordmark";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/auth-provider";
import { HeroInteractiveShowcase } from "@/features/landing/hero-interactive-showcase";
import { LandingNavbar } from "@/features/landing/landing-navbar";
import { ScrollWorkflowSection } from "@/features/landing/scroll-workflow-section";

const CAPABILITIES = [
  {
    Icon: Funnel,
    title: "Filter Galeri 5 Kriteria",
    description:
      "Saring koleksi foto berdasarkan project, label ekspresi dominan, status kurasi, progres antrean, dan keberadaan wajah dengan URL yang bisa dibagikan.",
  },
  {
    Icon: BoundingBox,
    title: "Overlay Bounding Box Ternormalisasi",
    description:
      "Kotak deteksi koordinat 0..1 tetap sejajar di atas foto resolusi asli dari layar ponsel hingga monitor desktop lebar.",
  },
  {
    Icon: Keyboard,
    title: "Navigasi & Kurasi Tanpa Mouse",
    description:
      "Tekan K (Keep), R (Reject), P (Pending), B (Bounding Box), serta panah kiri/kanan untuk meninjau ratusan foto secara berurutan.",
  },
  {
    Icon: Export,
    title: "Export ZIP Foto Original",
    description:
      "Hanya file resolusi penuh berstatus Keep yang dikemas ke dalam arsip ZIP, diunduh via tautan bertenggat waktu aman.",
  },
] as const;

export function LandingPageView() {
  const { status } = useAuth();
  const isAuthenticated = status === "authenticated";
  const ctaHref = isAuthenticated ? "/dashboard" : "/login";
  const ctaLabel = isAuthenticated ? "Buka Workspace" : "Get Started";

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <LandingNavbar />

      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <section
          id="showcase"
          aria-labelledby="hero-heading"
          className="relative overflow-x-clip py-8 sm:py-14 lg:py-20"
        >
          <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-7 px-4 sm:gap-10 sm:px-6 lg:grid-cols-12 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-start gap-5 lg:col-span-5"
            >
              <h1
                id="hero-heading"
                className="font-display text-[clamp(2rem,1.45rem+2vw,3rem)] font-semibold leading-[1.12] tracking-tight text-foreground"
              >
                Platform Kurasi Foto Studio Berbasis Ekspresi Wajah
              </h1>

              <p className="max-w-[54ch] text-base leading-relaxed text-muted-foreground">
                SPCA membantu fotografer memeriksa ekspresi tiap wajah di foto
                acara, menandai seleksi Keep atau Reject lebih cepat, dan
                mengekspor arsip ZIP resolusi asli tanpa repot.
              </p>

              <div className="pt-1">
                <Button
                  asChild
                  variant="highlight"
                  shape="pill"
                  size="lg"
                  className="min-h-12 px-7 text-sm font-semibold"
                >
                  <Link href={ctaHref}>
                    <span>{ctaLabel}</span>
                    <ArrowRight
                      className="transition-transform duration-200 group-hover/button:translate-x-0.5"
                      weight="bold"
                      aria-hidden="true"
                    />
                  </Link>
                </Button>
              </div>

              <p className="font-mono text-xs text-muted-foreground">
                Coba interaksikan kotak wajah & tombol Keep/Reject di pratinjau.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.55,
                delay: 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="lg:col-span-7"
            >
              <HeroInteractiveShowcase />
            </motion.div>
          </div>
        </section>

        <ScrollWorkflowSection />

        <section
          id="capabilities"
          aria-labelledby="capabilities-heading"
          className="border-t border-border py-12 sm:py-16 lg:py-24"
        >
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-7 px-4 sm:gap-10 sm:px-6 lg:px-8">
            <div className="spca-scroll-reveal flex max-w-2xl flex-col gap-2">
              <span className="font-mono text-xs font-medium tracking-wider text-accent uppercase">
                Kapabilitas Inti
              </span>
              <h2
                id="capabilities-heading"
                className="font-display text-[clamp(1.5rem,1.2rem+1.2vw,2.125rem)] font-semibold tracking-tight text-foreground"
              >
                Alat seleksi terukur tanpa fitur edit berlebihan
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Dirancang khusus untuk kebutuhan seleksi dan sortir foto pasca
                pemotretan agar fotografer tetap fokus pada kualitas ekspresi.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {CAPABILITIES.map(({ Icon, title, description }) => (
                <article
                  key={title}
                  className="spca-scroll-reveal flex flex-col gap-3 rounded-xl border border-border bg-card p-5 transition-transform duration-150 hover:-translate-y-0.5"
                >
                  <div className="inline-flex size-10 items-center justify-center rounded-lg border border-border bg-muted text-accent">
                    <Icon className="size-5" weight="bold" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-base font-semibold text-card-foreground">
                    {title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {description}
                  </p>
                </article>
              ))}
            </div>

            <div className="spca-scroll-reveal flex flex-col gap-3 rounded-xl border border-border bg-muted/60 p-5 sm:flex-row sm:items-start sm:gap-4">
              <div className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-accent">
                <ShieldCheck className="size-5" weight="bold" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="font-display text-sm font-semibold text-foreground">
                  Batasan Transparan Model AI SPCA
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Model hanya mengklasifikasikan ekspresi wajah yang terlihat,
                  bukan kondisi emosional atau psikologis seseorang, dan tidak
                  melakukan pengenalan identitas (face recognition). Keputusan
                  Keep dan Reject selalu dilakukan secara manual oleh fotografer.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="closing-cta-heading"
          className="border-t border-border bg-card py-12 sm:py-16 lg:py-20"
        >
          <div className="spca-scroll-reveal mx-auto flex w-full max-w-4xl flex-col items-center gap-5 px-4 text-center sm:px-6">
            <h2
              id="closing-cta-heading"
              className="font-display text-[clamp(1.5rem,1.2rem+1.2vw,2.25rem)] font-semibold tracking-tight text-card-foreground"
            >
              Siap menyeleksi koleksi foto pemotretan berikutnya?
            </h2>
            <p className="max-w-[52ch] text-sm leading-relaxed text-muted-foreground sm:text-base">
              Masuk ke workspace untuk membuat project baru, unggah batch foto,
              dan tinjau prediksi ekspresi secara interaktif.
            </p>
            <div className="pt-1">
              <Button
                asChild
                variant="highlight"
                shape="pill"
                size="lg"
                className="min-h-12 px-7 text-sm font-semibold"
              >
                <Link href={ctaHref}>
                  <span>{ctaLabel}</span>
                  <ArrowRight
                    className="transition-transform duration-200 group-hover/button:translate-x-0.5"
                    weight="bold"
                    aria-hidden="true"
                  />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-muted/40">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-7 px-4 py-8 sm:gap-8 sm:px-6 sm:py-10 lg:px-8">
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
            <div className="flex flex-col gap-2.5 sm:col-span-2 lg:col-span-6">
              <Link href="/" className="w-fit rounded-md p-0.5">
                <BrandWordmark subtitle="Curation Workspace" />
              </Link>
              <p className="max-w-[44ch] text-xs leading-relaxed text-muted-foreground sm:text-sm">
                Workspace seleksi foto studio berbasis deteksi wajah dan 7 kelas
                ekspresi, dengan ekspor arsip ZIP beresolusi asli.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6 sm:col-span-2 sm:grid-cols-2 lg:col-span-6">
              <div className="flex flex-col gap-2">
                <h2 className="font-mono text-[11px] font-semibold tracking-wider text-accent uppercase">
                  Navigasi
                </h2>
                <nav
                  aria-label="Navigasi bagian landing page"
                  className="flex flex-col gap-0.5 text-sm text-muted-foreground"
                >
                  <a
                    href="#showcase"
                    className="inline-flex min-h-10 items-center transition-colors hover:text-foreground sm:min-h-8"
                  >
                    Preview
                  </a>
                  <a
                    href="#workflow"
                    className="inline-flex min-h-10 items-center transition-colors hover:text-foreground sm:min-h-8"
                  >
                    Alur Kerja
                  </a>
                  <a
                    href="#capabilities"
                    className="inline-flex min-h-10 items-center transition-colors hover:text-foreground sm:min-h-8"
                  >
                    Kapabilitas
                  </a>
                </nav>
              </div>

              <div className="flex flex-col gap-2">
                <h2 className="font-mono text-[11px] font-semibold tracking-wider text-accent uppercase">
                  Akses
                </h2>
                <nav
                  aria-label="Navigasi akun SPCA"
                  className="flex flex-col gap-0.5 text-sm text-muted-foreground"
                >
                  <Link
                    href={ctaHref}
                    className="inline-flex min-h-10 items-center font-medium text-foreground transition-colors hover:text-accent sm:min-h-8"
                  >
                    {isAuthenticated ? "Buka Workspace" : "Sign In"}
                  </Link>
                  {!isAuthenticated ? (
                    <Link
                      href="/register"
                      className="inline-flex min-h-10 items-center transition-colors hover:text-foreground sm:min-h-8"
                    >
                      Daftar Akun
                    </Link>
                  ) : null}
                </nav>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-2 border-t border-border/70 pt-5 text-center text-xs text-muted-foreground sm:flex-row sm:text-left">
            <span>© 2026 Smart Photo Curation Assistant (SPCA)</span>
            <span className="font-mono text-[11px]">
              Kurasi Ekspresi Wajah · Ekspor ZIP Resolusi Asli
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
