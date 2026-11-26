"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Aperture } from "@phosphor-icons/react";
import { cn } from "cn";
import { motion } from "motion/react";
import { FaceBboxOverlay } from "@/features/curation/face-bbox-overlay";
import { SHOWCASE_SAMPLES } from "@/features/landing/showcase-data";
import { env } from "@/lib/env";
import { formatConfidence } from "@/utils/format";

interface AuthSplitShellProps {
  mode: "login" | "register";
  headingId: string;
  title: string;
  description: string;
  children: React.ReactNode;
}

const AUTH_TABS = [
  { key: "login", href: "/login", label: "Masuk" },
  { key: "register", href: "/register", label: "Daftar Akun" },
] as const;

const STUDIO_COPY = {
  login: {
    captionTitle: "Tinjau ekspresi & sortir lebih cepat",
    captionBody:
      "Periksa setiap deteksi wajah, tandai Keep atau Reject, dan siapkan ekspor arsip ZIP resolusi asli.",
    sampleIndex: 1,
  },
  register: {
    captionTitle: "Ruang kurasi foto studio terstruktur",
    captionBody:
      "Kelola project pemotretan dalam satu workspace tanpa mengubah file asli atau ketergantungan editing berat.",
    sampleIndex: 0,
  },
} as const;

export function AuthSplitShell({
  mode,
  headingId,
  title,
  description,
  children,
}: AuthSplitShellProps) {
  const studio = STUDIO_COPY[mode];
  const sample = SHOWCASE_SAMPLES[studio.sampleIndex] ?? SHOWCASE_SAMPLES[0];
  const [selectedFaceId, setSelectedFaceId] = useState<string | null>(
    sample.faces[0]?.id ?? null
  );

  const activeFace =
    sample.faces.find((face) => face.id === selectedFaceId) ??
    sample.faces[0] ??
    null;
  const activeExpression = activeFace?.prediction?.predicted_label ?? "happy";
  const activeConfidence = formatConfidence(
    activeFace?.prediction?.confidence ?? sample.primary_confidence ?? 0.95
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
      className="w-full max-w-5xl"
    >
      <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-border bg-card shadow-sm lg:grid-cols-12">
        <aside
          aria-label="Pratinjau Studio SPCA"
          className="hidden flex-col justify-between gap-6 border-r border-border bg-muted/70 p-7 lg:col-span-6 lg:flex"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-wider text-accent uppercase">
              <Aperture className="size-4" weight="bold" aria-hidden="true" />
              <span>SPCA Studio Viewfinder</span>
            </span>

            {env.isDemoMode ? (
              <span className="rounded-full border border-border bg-card px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                Mode Simulasi Lokal
              </span>
            ) : null}
          </div>

          <div className="rounded-xl border border-border bg-card p-3.5 shadow-xs">
            <div className="relative p-2">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 size-3 rounded-tl-xs border-t-2 border-l-2 border-accent/70"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 right-0 size-3 rounded-tr-xs border-t-2 border-r-2 border-accent/70"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-0 size-3 rounded-bl-xs border-b-2 border-l-2 border-accent/70"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-0 bottom-0 size-3 rounded-br-xs border-r-2 border-b-2 border-accent/70"
              />

              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-border bg-muted">
                <Image
                  src={sample.original_url ?? "/showcase/portrait-studio.jpg"}
                  alt={`Contoh foto studio ${sample.sessionLabel}`}
                  width={sample.width}
                  height={sample.height}
                  priority
                  sizes="(max-width: 1024px) 0px, 440px"
                  className="block size-full object-cover"
                />
                <FaceBboxOverlay
                  faces={sample.faces}
                  selectedFaceId={activeFace?.id ?? null}
                  onSelectFace={setSelectedFaceId}
                  visible
                  compactLabels
                />
              </div>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1 font-mono text-xs">
              <span className="truncate text-card-foreground">
                {sample.filename}
              </span>
              <span className="rounded-sm bg-muted px-2 py-0.5 text-[11px] font-medium text-accent uppercase tabular-nums">
                {activeExpression} · {activeConfidence}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <h2 className="font-display text-base font-semibold text-foreground">
              {studio.captionTitle}
            </h2>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {studio.captionBody}
            </p>
          </div>
        </aside>

        <div className="flex flex-col justify-center gap-6 p-6 sm:p-8 lg:col-span-6 lg:p-10">
          <nav
            aria-label="Pilih mode autentikasi"
            className="grid grid-cols-2 rounded-full border border-border bg-muted/90 p-1 shadow-xs"
          >
            {AUTH_TABS.map((tab) => {
              const isActive = mode === tab.key;
              return (
                <Link
                  key={tab.key}
                  href={tab.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-11 items-center justify-center rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:min-h-9",
                    isActive
                      ? "bg-card text-foreground ring-1 ring-border shadow-xs dark:bg-secondary dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)]"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {tab.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex flex-col gap-1.5">
            <h1
              id={headingId}
              className="font-display text-2xl font-semibold tracking-tight text-card-foreground sm:text-[1.625rem]"
            >
              {title}
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          </div>

          {children}
        </div>
      </div>
    </motion.div>
  );
}
