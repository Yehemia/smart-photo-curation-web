"use client";

import { useState } from "react";
import Image from "next/image";
import { CaretDown, UserFocus } from "@phosphor-icons/react";
import { cn } from "cn";
import { CurationStatusBadge } from "@/components/shared/status-badge";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { CurationActionBar } from "@/features/curation/curation-action-bar";
import { FaceBboxOverlay } from "@/features/curation/face-bbox-overlay";
import { SHOWCASE_SAMPLES } from "@/features/landing/showcase-data";
import { EXPRESSION_LABELS, type CurationStatus } from "@/types/curation";
import { formatConfidence } from "@/utils/format";

export function HeroInteractiveShowcase() {
  const [sampleIndex, setSampleIndex] = useState(0);
  const [showOverlay, setShowOverlay] = useState(true);
  const [selectedFaceByPhoto, setSelectedFaceByPhoto] = useState<
    Record<string, string>
  >({
    [SHOWCASE_SAMPLES[0].id]: SHOWCASE_SAMPLES[0].faces[0].id,
    [SHOWCASE_SAMPLES[1].id]: SHOWCASE_SAMPLES[1].faces[0].id,
  });
  const [curationByPhoto, setCurationByPhoto] = useState<
    Record<string, CurationStatus>
  >({
    [SHOWCASE_SAMPLES[0].id]: SHOWCASE_SAMPLES[0].curation_status,
    [SHOWCASE_SAMPLES[1].id]: SHOWCASE_SAMPLES[1].curation_status,
  });

  const activeSample = SHOWCASE_SAMPLES[sampleIndex] ?? SHOWCASE_SAMPLES[0];
  const activeStatus =
    curationByPhoto[activeSample.id] ?? activeSample.curation_status;
  const activeFaceId =
    selectedFaceByPhoto[activeSample.id] ?? activeSample.faces[0]?.id ?? null;
  const activeFace =
    activeSample.faces.find((face) => face.id === activeFaceId) ??
    activeSample.faces[0] ??
    null;

  const topExpressions = activeFace?.prediction
    ? [...EXPRESSION_LABELS]
        .map((label) => ({
          label,
          score: activeFace.prediction?.probabilities[label] ?? 0,
        }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 4)
    : [];

  const handleSelectFace = (faceId: string) => {
    setSelectedFaceByPhoto((prev) => ({
      ...prev,
      [activeSample.id]: faceId,
    }));
  };

  const handleCurationChange = (nextStatus: CurationStatus) => {
    setCurationByPhoto((prev) => ({
      ...prev,
      [activeSample.id]: nextStatus,
    }));
  };

  return (
    <div className="relative overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <div className="flex items-center justify-between gap-2 border-b border-border bg-muted px-3 py-2 sm:px-4 sm:py-2.5">
        <div
          role="tablist"
          aria-label="Pilih foto contoh kurasi"
          className="inline-grid min-w-0 grid-cols-2 gap-1 rounded-md border border-border bg-background/70 p-0.5 sm:inline-flex"
        >
          {SHOWCASE_SAMPLES.map((sample, index) => {
            const isSelected = index === sampleIndex;
            return (
              <button
                key={sample.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSampleIndex(index)}
                className={cn(
                  "min-h-11 rounded-sm px-2.5 py-1 text-center font-mono text-xs font-medium whitespace-nowrap transition-colors sm:min-h-9 sm:px-3",
                  isSelected
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <span className="sm:hidden">{sample.mobileTabLabel}</span>
                <span className="hidden sm:inline">{sample.sessionLabel}</span>
              </button>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Switch
            id="showcase-bbox-switch"
            checked={showOverlay}
            onCheckedChange={setShowOverlay}
          />
          <Label
            htmlFor="showcase-bbox-switch"
            className="inline-flex min-h-11 cursor-pointer items-center font-mono text-xs text-muted-foreground sm:min-h-9"
          >
            <span className="sm:hidden">BBox</span>
            <span className="hidden sm:inline">Bounding Box</span>
          </Label>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3.5 p-3 sm:gap-4 sm:p-5 md:grid-cols-[minmax(0,1.35fr)_minmax(225px,1fr)]">
        <div className="flex flex-col gap-2.5 sm:gap-3">
          <div className="group/showcase relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-border bg-muted">
            <Image
              src={activeSample.original_url ?? "/showcase/wisuda-couple.jpg"}
              alt={`Foto contoh ${activeSample.sessionLabel} untuk demonstrasi overlay deteksi wajah SPCA`}
              width={activeSample.width}
              height={activeSample.height}
              priority
              sizes="(max-width: 768px) 100vw, 540px"
              className="block size-full object-cover"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-2 left-2 z-10 size-3 border-t-2 border-l-2 border-scrim-foreground/55"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-2 right-2 z-10 size-3 border-t-2 border-r-2 border-scrim-foreground/55"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2 left-2 z-10 size-3 border-b-2 border-l-2 border-scrim-foreground/55"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-2 bottom-2 z-10 size-3 border-r-2 border-b-2 border-scrim-foreground/55"
            />
            <FaceBboxOverlay
              faces={activeSample.faces}
              selectedFaceId={activeFace?.id ?? null}
              onSelectFace={handleSelectFace}
              visible={showOverlay}
              compactLabels
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="shrink-0 font-mono text-foreground">
              {activeSample.filename}
            </span>
            <div className="shrink-0 md:hidden">
              <CurationStatusBadge status={activeStatus} />
            </div>
            <span className="hidden truncate font-mono tabular-nums md:inline">
              {activeSample.helperNote}
            </span>
          </div>
        </div>

        {/* Mobile compact curation & telemetry block */}
        <div className="flex flex-col gap-3 rounded-lg border border-border bg-muted/60 p-3 md:hidden">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <div className="flex items-center gap-2">
              <UserFocus
                className="size-4 shrink-0 text-accent"
                weight="bold"
                aria-hidden="true"
              />
              {activeFace?.prediction ? (
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-base font-semibold capitalize text-foreground">
                    {activeFace.prediction.predicted_label}
                  </span>
                  <span className="font-mono text-sm font-semibold tabular-nums text-accent">
                    {formatConfidence(activeFace.prediction.confidence)}
                  </span>
                </div>
              ) : null}
            </div>
            <span className="font-mono text-[11px] text-muted-foreground">
              {activeSample.mobileHelperNote}
            </span>
          </div>

          {activeSample.faces.length > 1 ? (
            <div className="grid grid-cols-2 gap-1.5">
              {activeSample.faces.map((face, idx) => {
                const isActive = activeFace?.id === face.id;
                return (
                  <button
                    key={face.id}
                    type="button"
                    onClick={() => handleSelectFace(face.id)}
                    aria-pressed={isActive}
                    className={cn(
                      "flex min-h-11 items-center justify-between gap-1.5 rounded-md border px-2.5 py-1.5 font-mono text-xs tabular-nums transition-colors",
                      isActive
                        ? "border-[var(--spca-orange-600)] bg-highlight/15 text-foreground"
                        : "border-border bg-card text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <span className="truncate capitalize">
                      #{idx + 1} {face.prediction?.predicted_label}
                    </span>
                    <span className="shrink-0 text-[11px] opacity-80">
                      {face.prediction
                        ? formatConfidence(face.prediction.confidence)
                        : ""}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : null}

          <CurationActionBar
            variant="compact"
            status={activeStatus}
            onChange={handleCurationChange}
          />

          {topExpressions.length > 0 ? (
            <details className="group/details border-t border-border pt-2.5">
              <summary className="flex min-h-11 list-none items-center justify-between gap-2 rounded-md px-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground [&::-webkit-details-marker]:hidden">
                <span>Distribusi 4 skor ekspresi teratas</span>
                <CaretDown
                  className="size-4 shrink-0 transition-transform duration-200 group-open/details:rotate-180"
                  weight="bold"
                  aria-hidden="true"
                />
              </summary>
              <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2.5 pt-1">
                {topExpressions.map(({ label, score }) => (
                  <div key={label} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="capitalize text-muted-foreground">
                        {label}
                      </span>
                      <span className="font-mono tabular-nums text-foreground">
                        {formatConfidence(score)}
                      </span>
                    </div>
                    <Progress
                      value={Math.round(score * 1000) / 10}
                      aria-label={`Skor ekspresi ${label}`}
                    />
                  </div>
                ))}
              </div>
            </details>
          ) : null}
        </div>

        {/* Desktop & tablet side panel */}
        <div className="hidden flex-col justify-between gap-4 rounded-lg border border-border bg-muted/60 p-3.5 md:flex">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-display text-xs font-semibold text-card-foreground">
                <UserFocus
                  className="size-4 text-accent"
                  weight="bold"
                  aria-hidden="true"
                />
                <span>Prediksi Ekspresi</span>
              </span>
              <CurationStatusBadge status={activeStatus} />
            </div>

            {activeSample.faces.length > 1 ? (
              <div className="flex flex-wrap gap-1.5">
                {activeSample.faces.map((face, idx) => {
                  const isActive = activeFace?.id === face.id;
                  return (
                    <button
                      key={face.id}
                      type="button"
                      onClick={() => handleSelectFace(face.id)}
                      aria-pressed={isActive}
                      className={cn(
                        "min-h-9 rounded-sm border px-2.5 py-1 font-mono text-xs capitalize tabular-nums transition-colors",
                        isActive
                          ? "border-[var(--spca-orange-600)] bg-highlight/15 text-foreground"
                          : "border-border bg-card text-muted-foreground hover:text-foreground"
                      )}
                    >
                      #{idx + 1} {face.prediction?.predicted_label}
                    </button>
                  );
                })}
              </div>
            ) : null}

            {activeFace?.prediction ? (
              <div className="flex flex-col gap-2">
                <div className="flex items-baseline justify-between gap-2 border-b border-border pb-2">
                  <span className="font-display text-base font-semibold capitalize text-foreground">
                    {activeFace.prediction.predicted_label}
                  </span>
                  <span className="font-mono text-sm font-semibold tabular-nums text-accent">
                    {formatConfidence(activeFace.prediction.confidence)}
                  </span>
                </div>

                {topExpressions.map(({ label, score }) => (
                  <div key={label} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="capitalize text-muted-foreground">
                        {label}
                      </span>
                      <span className="font-mono tabular-nums text-foreground">
                        {formatConfidence(score)}
                      </span>
                    </div>
                    <Progress
                      value={Math.round(score * 1000) / 10}
                      aria-label={`Skor ekspresi ${label}`}
                    />
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          <div className="flex flex-col gap-2 border-t border-border pt-3">
            <span className="text-xs font-medium text-muted-foreground">
              Coba Kurasi Langsung:
            </span>
            <CurationActionBar
              variant="compact"
              status={activeStatus}
              onChange={handleCurationChange}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
