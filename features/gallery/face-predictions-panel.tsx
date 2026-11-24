"use client";

import { Info, UserFocus } from "@phosphor-icons/react";
import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { EXPRESSION_LABELS, type ProcessingStatus } from "@/types/curation";
import type { FaceDetection } from "@/types/photo";
import { formatConfidence } from "@/utils/format";

interface FacePredictionsPanelProps {
  faces: FaceDetection[];
  selectedFaceId: string | null;
  onSelectFace: (faceId: string) => void;
  processingStatus: ProcessingStatus;
}

export function FacePredictionsPanel({
  faces,
  selectedFaceId,
  onSelectFace,
  processingStatus,
}: FacePredictionsPanelProps) {
  const activeFace =
    faces.find((face) => face.id === selectedFaceId) ?? faces[0] ?? null;

  const isProcessing =
    processingStatus === "uploading" ||
    processingStatus === "queued" ||
    processingStatus === "processing";

  const sortedProbabilities = activeFace?.prediction
    ? [...EXPRESSION_LABELS]
        .map((label) => ({
          label,
          score: activeFace.prediction?.probabilities[label] ?? 0,
        }))
        .sort((a, b) => b.score - a.score)
    : [];

  return (
    <div className="flex flex-col gap-4 rounded-lg border border-border bg-card p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <UserFocus
            className="size-4 text-accent"
            weight="bold"
            aria-hidden="true"
          />
          <h2 className="font-display text-sm font-semibold text-card-foreground">
            Deteksi Wajah & Ekspresi
          </h2>
        </div>
        <Badge variant="outline" className="font-mono tabular-nums">
          {faces.length} wajah
        </Badge>
      </div>

      {faces.length === 0 ? (
        <div className="rounded-md border border-border bg-muted p-4 text-sm text-muted-foreground">
          {isProcessing
            ? "Foto sedang diproses oleh antrean deteksi wajah. Hasil prediksi akan muncul otomatis setelah selesai."
            : "Tidak ada wajah terdeteksi pada foto ini; foto tetap dapat dikurasi secara manual."}
        </div>
      ) : (
        <>
          <div
            role="listbox"
            aria-label="Daftar wajah terdeteksi"
            className="flex flex-wrap gap-2"
          >
            {faces.map((face, index) => {
              const isSelected = activeFace?.id === face.id;
              const predictedLabel =
                face.prediction?.predicted_label ?? "Belum diklasifikasi";
              const confidenceText = face.prediction
                ? formatConfidence(face.prediction.confidence)
                : formatConfidence(face.detection_confidence);

              return (
                <button
                  key={face.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  data-panel-face-id={face.id}
                  onClick={() => onSelectFace(face.id)}
                  className={cn(
                    "inline-flex min-h-11 items-center gap-2 rounded-md border px-3 py-1.5 text-left font-mono text-xs tabular-nums transition-colors sm:min-h-9",
                    isSelected
                      ? "border-[var(--spca-orange-600)] bg-highlight/12 text-foreground"
                      : "border-border bg-muted text-muted-foreground hover:border-ring hover:text-foreground"
                  )}
                >
                  <span className="font-semibold">#{index + 1}</span>
                  <span className="capitalize">{predictedLabel}</span>
                  <span className="text-muted-foreground">
                    {confidenceText}
                  </span>
                </button>
              );
            })}
          </div>

          {activeFace ? (
            <div className="flex flex-col gap-4 border-t border-border pt-4">
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <p className="text-xs text-muted-foreground">
                    Prediksi Utama
                  </p>
                  <p className="font-display text-lg font-semibold capitalize text-card-foreground">
                    {activeFace.prediction?.predicted_label ?? "Tidak tersedia"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Confidence</p>
                  <p className="font-mono text-lg font-semibold tabular-nums text-accent">
                    {activeFace.prediction
                      ? formatConfidence(activeFace.prediction.confidence)
                      : "-"}
                  </p>
                </div>
              </div>

              {sortedProbabilities.length > 0 ? (
                <div className="flex flex-col gap-2.5">
                  <p className="text-xs font-medium text-muted-foreground">
                    Distribusi Probabilitas 7 Kelas
                  </p>
                  <div className="flex flex-col gap-2">
                    {sortedProbabilities.map(({ label, score }) => {
                      const percentValue = Math.min(
                        100,
                        Math.max(0, Math.round(score * 1000) / 10)
                      );
                      const isPrimary =
                        activeFace.prediction?.predicted_label === label;

                      return (
                        <div key={label} className="flex flex-col gap-1">
                          <div className="flex items-center justify-between text-xs">
                            <span
                              className={cn(
                                "capitalize",
                                isPrimary
                                  ? "font-semibold text-foreground"
                                  : "text-muted-foreground"
                              )}
                            >
                              {label}
                            </span>
                            <span className="font-mono tabular-nums text-foreground">
                              {formatConfidence(score)}
                            </span>
                          </div>
                          <Progress
                            value={percentValue}
                            aria-label={`Probabilitas ${label} ${formatConfidence(score)}`}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <p className="rounded-md border border-border bg-muted p-3 text-xs text-muted-foreground">
                  Wajah terdeteksi, namun klasifikasi ekspresi belum tersedia.
                </p>
              )}

              <dl className="grid grid-cols-1 gap-2 rounded-md border border-border bg-muted p-3 font-mono text-xs">
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
                  <dt className="text-muted-foreground">Detection Conf.</dt>
                  <dd className="tabular-nums text-foreground">
                    {formatConfidence(activeFace.detection_confidence)}
                  </dd>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
                  <dt className="text-muted-foreground">Detector</dt>
                  <dd className="text-foreground">
                    {activeFace.detector_version}
                  </dd>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
                  <dt className="text-muted-foreground">Classifier</dt>
                  <dd className="text-foreground">
                    {activeFace.prediction?.classifier_version ?? "-"}
                  </dd>
                </div>
              </dl>
            </div>
          ) : null}
        </>
      )}

      <div className="flex items-start gap-2 rounded-md border border-border bg-muted/60 p-3 text-xs leading-relaxed text-muted-foreground">
        <Info className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
        <p>
          Prediksi hanya mengklasifikasikan ekspresi wajah yang terlihat, bukan
          kondisi emosional atau psikologis seseorang.
        </p>
      </div>
    </div>
  );
}
