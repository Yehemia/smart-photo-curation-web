"use client";

import { useEffect, useRef, useState } from "react";
import {
  Aperture,
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Export,
  Keyboard,
  UploadSimple,
} from "@phosphor-icons/react";
import { cn } from "cn";
import { AnimatePresence, motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { WORKFLOW_CHAPTERS } from "@/features/landing/showcase-data";

const STEP_ICONS = [UploadSimple, Aperture, Keyboard, Export] as const;

export function ScrollWorkflowSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const stepRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    let observer: IntersectionObserver | null = null;

    const connectObserver = () => {
      observer?.disconnect();
      observer = null;

      if (!desktopQuery.matches) return;

      const elements = stepRefs.current.filter(
        (el): el is HTMLDivElement => el !== null
      );
      if (elements.length === 0) return;

      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              const idx = Number(entry.target.getAttribute("data-step-index"));
              if (!Number.isNaN(idx)) {
                setActiveIndex(idx);
              }
            }
          }
        },
        {
          rootMargin: "-35% 0px -45% 0px",
          threshold: 0.1,
        }
      );

      for (const el of elements) {
        observer.observe(el);
      }
    };

    connectObserver();
    desktopQuery.addEventListener("change", connectObserver);

    return () => {
      observer?.disconnect();
      desktopQuery.removeEventListener("change", connectObserver);
    };
  }, []);

  const activeChapter = WORKFLOW_CHAPTERS[activeIndex] ?? WORKFLOW_CHAPTERS[0];
  const ActiveIcon = STEP_ICONS[activeIndex] ?? UploadSimple;
  const badgeVariant =
    activeChapter.statusTag === "processing"
      ? "processing"
      : activeChapter.statusTag === "pending"
        ? "pending"
        : "keep";

  const canGoPrev = activeIndex > 0;
  const canGoNext = activeIndex < WORKFLOW_CHAPTERS.length - 1;

  return (
    <section
      id="workflow"
      aria-labelledby="workflow-heading"
      className="scroll-mt-16 border-t border-border bg-muted/25 py-10 sm:scroll-mt-20 sm:py-16 lg:py-24"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 sm:gap-9 sm:px-6 lg:px-8">
        <div className="flex max-w-2xl flex-col gap-2">
          <span className="text-xs font-medium text-accent">
            Alur kerja terstruktur
          </span>
          <h2
            id="workflow-heading"
            className="font-display text-[clamp(1.375rem,1.15rem+1.1vw,2.125rem)] font-semibold tracking-tight text-foreground"
          >
            Empat tahap dari file mentah ke arsip ZIP siap kirim
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            Setiap foto melewati antrean pemrosesan yang transparan sambil tetap
            menaruh kendali keputusan akhir di tangan fotografer.
          </p>
        </div>

        {/* Mobile & Tablet unified interactive stepper */}
        <div className="flex flex-col gap-3 lg:hidden">
          <div
            role="tablist"
            aria-label="Pilih tahap alur kerja SPCA"
            className="grid grid-cols-4 gap-1.5"
          >
            {WORKFLOW_CHAPTERS.map((chapter, index) => {
              const isActive = index === activeIndex;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`workflow-panel-${chapter.id}`}
                  id={`workflow-tab-${chapter.id}`}
                  onClick={() => setActiveIndex(index)}
                  className={cn(
                    "relative flex min-h-13 flex-col items-center justify-center gap-0.5 rounded-lg border px-1.5 py-2 text-center transition-colors",
                    isActive
                      ? "border-primary bg-card text-foreground shadow-xs"
                      : "border-border bg-card/50 text-muted-foreground hover:border-ring/50 hover:text-foreground"
                  )}
                >
                  <span
                    className={cn(
                      "font-mono text-[11px] font-semibold tabular-nums",
                      isActive ? "text-highlight" : "text-muted-foreground"
                    )}
                  >
                    {chapter.step}
                  </span>
                  <span className="text-xs font-medium leading-tight">
                    {chapter.shortLabel}
                  </span>
                  {isActive ? (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-highlight"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            id={`workflow-panel-${activeChapter.id}`}
            aria-labelledby={`workflow-tab-${activeChapter.id}`}
            className="relative overflow-hidden rounded-xl border border-border bg-card p-4 shadow-sm sm:p-6"
          >
            <div className="mb-4 flex items-center justify-between gap-2 border-b border-border pb-3.5">
              <div className="flex items-center gap-2">
                <ActiveIcon
                  className="size-4.5 text-accent"
                  weight="bold"
                  aria-hidden="true"
                />
                <span className="font-mono text-xs font-medium text-foreground">
                  Tahap {activeChapter.step} / 04
                </span>
              </div>
              <Badge variant={badgeVariant}>{activeChapter.badgeText}</Badge>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeChapter.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
                className="flex flex-col gap-4"
              >
                <div>
                  <h3 className="font-display text-base font-semibold leading-snug text-card-foreground sm:text-lg">
                    {activeChapter.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {activeChapter.summary}
                  </p>
                </div>

                <div className="flex flex-col gap-2 rounded-lg border border-border bg-muted p-3.5">
                  <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
                    <span>Progres Alur Kurasi</span>
                    <span className="tabular-nums text-foreground">
                      {(activeIndex + 1) * 25}%
                    </span>
                  </div>
                  <Progress
                    value={(activeIndex + 1) * 25}
                    aria-label={`Progres tahap ${activeChapter.step}`}
                  />
                </div>

                <ul className="flex flex-col gap-2">
                  {activeChapter.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-card-foreground"
                    >
                      <CheckCircle
                        className="mt-0.5 size-4 shrink-0 text-status-keep"
                        weight="bold"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>

            <div className="mt-5 grid grid-cols-2 gap-2 border-t border-border pt-3.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!canGoPrev}
                onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
                className="min-h-11 w-full justify-center gap-1.5 text-xs"
              >
                <ArrowLeft className="size-3.5" weight="bold" aria-hidden="true" />
                <span>Sebelumnya</span>
              </Button>
              <Button
                type="button"
                variant={canGoNext ? "secondary" : "outline"}
                size="sm"
                disabled={!canGoNext}
                onClick={() =>
                  setActiveIndex((prev) =>
                    Math.min(WORKFLOW_CHAPTERS.length - 1, prev + 1)
                  )
                }
                className="min-h-11 w-full justify-center gap-1.5 text-xs"
              >
                <span>Berikutnya</span>
                <ArrowRight className="size-3.5" weight="bold" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>

        {/* Desktop sticky scrollytelling layout */}
        <div className="hidden items-start gap-8 lg:grid lg:grid-cols-12">
          <div className="grid grid-cols-1 gap-4 lg:col-span-6">
            {WORKFLOW_CHAPTERS.map((chapter, index) => {
              const Icon = STEP_ICONS[index] ?? UploadSimple;
              const isActive = index === activeIndex;

              return (
                <div
                  key={chapter.id}
                  data-step-index={index}
                  ref={(el) => {
                    stepRefs.current[index] = el;
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    aria-current={isActive ? "step" : undefined}
                    className={cn(
                      "flex w-full flex-col gap-3 rounded-xl border p-5 text-left transition-colors",
                      isActive
                        ? "border-primary bg-card shadow-sm"
                        : "border-border bg-card/60 hover:border-ring/60 hover:bg-card"
                    )}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={cn(
                            "inline-flex size-8 items-center justify-center rounded-md border font-mono text-xs font-semibold tabular-nums",
                            isActive
                              ? "border-highlight bg-highlight/15 text-highlight"
                              : "border-border bg-muted text-muted-foreground"
                          )}
                        >
                          {chapter.step}
                        </span>
                        <span className="font-display text-base font-semibold text-card-foreground">
                          {chapter.title}
                        </span>
                      </div>
                      <Icon
                        className={cn(
                          "size-5 shrink-0",
                          isActive ? "text-accent" : "text-muted-foreground"
                        )}
                        weight={isActive ? "fill" : "regular"}
                        aria-hidden="true"
                      />
                    </div>

                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {chapter.summary}
                    </p>
                  </button>
                </div>
              );
            })}
          </div>

          <div className="lg:sticky lg:top-24 lg:col-span-6">
            <div className="relative overflow-hidden rounded-xl border border-border bg-card p-6 shadow-sm">
              <div className="mb-5 flex items-center justify-between gap-2 border-b border-border pb-4">
                <div className="flex items-center gap-2">
                  <ActiveIcon
                    className="size-5 text-accent"
                    weight="bold"
                    aria-hidden="true"
                  />
                  <span className="font-mono text-xs font-medium text-foreground">
                    Tahap {activeChapter.step} / 04
                  </span>
                </div>
                <Badge variant={badgeVariant}>{activeChapter.badgeText}</Badge>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeChapter.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
                  className="flex flex-col gap-5"
                >
                  <div>
                    <h3 className="font-display text-lg font-semibold text-card-foreground">
                      {activeChapter.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                      {activeChapter.summary}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 rounded-lg border border-border bg-muted p-4">
                    <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
                      <span>Progres Alur Kurasi</span>
                      <span className="tabular-nums text-foreground">
                        {(activeIndex + 1) * 25}%
                      </span>
                    </div>
                    <Progress
                      value={(activeIndex + 1) * 25}
                      aria-label={`Progres tahap ${activeChapter.step}`}
                    />
                  </div>

                  <ul className="flex flex-col gap-2.5">
                    {activeChapter.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-card-foreground"
                      >
                        <CheckCircle
                          className="mt-0.5 size-4 shrink-0 text-status-keep"
                          weight="bold"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
