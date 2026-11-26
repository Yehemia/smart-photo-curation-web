"use client";

import { useState } from "react";
import Image from "next/image";
import { UserFocus } from "@phosphor-icons/react";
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

  return (
    <div className="relative rounded-xl border border-border bg-card shadow-sm">
      <div className="flex flex-col gap-3 border-b border-border bg-muted px-3.5 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-4">
        <div
          role="tablist"
          aria-label="Pilih foto contoh kurasi"
          className="grid w-full grid-cols-2 gap-1 rounded-md border border-border bg-background/70 p-1 sm:inline-flex sm:w-auto sm:flex-wrap"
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
                  "min-h-10 truncate rounded-sm px-2.5 py-1 text-center font-mono text-xs font-medium transition-colors sm:min-h-9",
                  isSelected
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {sample.sessionLabel}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5">
          <Switch
            id="showcase-bbox-switch"
            checked={showOverlay}
            onCheckedChange={setShowOverlay}
          />
          <Label
            htmlFor="showcase-bbox-switch"
            className="cursor-pointer font-mono text-xs text-muted-foreground"
          >
            Bounding Box
          </Label>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 p-4 sm:p-5 md:grid-cols-[minmax(0,1.35fr)_minmax(220px,1fr)]">
        <div className="flex flex-col gap-3">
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
            <FaceBboxOverlay
              faces={activeSample.faces}
              selectedFaceId={activeFace?.id ?? null}
              onSelectFace={(faceId) =>
                setSelectedFaceByPhoto((prev) => ({
                  ...prev,
                  [activeSample.id]: faceId,
                }))
              }
              visible={showOverlay}
              compactLabels
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="truncate font-mono text-foreground">
              {activeSample.filename}
            </span>
            <span className="font-mono tabular-nums">
              {activeSample.helperNote}
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-lg border border-border bg-muted/60 p-3.5">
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
                      onClick={() =>
                        setSelectedFaceByPhoto((prev) => ({
                          ...prev,
                          [activeSample.id]: face.id,
                        }))
                      }
                      aria-pressed={isActive}
                      className={cn(
                        "min-h-8 rounded-sm border px-2 py-1 font-mono text-xs tabular-nums transition-colors",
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
              onChange={(nextStatus) =>
                setCurationByPhoto((prev) => ({
                  ...prev,
                  [activeSample.id]: nextStatus,
                }))
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}
