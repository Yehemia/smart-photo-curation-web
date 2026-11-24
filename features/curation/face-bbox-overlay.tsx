"use client";

import { cn } from "cn";
import type { FaceDetection } from "@/types/photo";
import { clampNormalizedBox, formatConfidence } from "@/utils/format";

interface FaceBboxOverlayProps {
  faces: FaceDetection[];
  selectedFaceId: string | null;
  onSelectFace: (faceId: string) => void;
  visible?: boolean;
}

export function FaceBboxOverlay({
  faces,
  selectedFaceId,
  onSelectFace,
  visible = true,
}: FaceBboxOverlayProps) {
  if (!visible || faces.length === 0) {
    return null;
  }

  return (
    <div
      aria-label="Overlay bounding box wajah"
      className="pointer-events-none absolute inset-0"
    >
      {faces.map((face, index) => {
        const box = clampNormalizedBox(face);
        const isSelected = face.id === selectedFaceId;
        const label = face.prediction?.predicted_label ?? "unknown";
        const confidenceText = face.prediction
          ? formatConfidence(face.prediction.confidence)
          : formatConfidence(face.detection_confidence);
        const placeLabelInside = box.bbox_y <= 0.08;

        return (
          <button
            key={face.id}
            type="button"
            data-face-id={face.id}
            aria-pressed={isSelected}
            aria-label={`Wajah #${index + 1}, ekspresi ${label}, confidence ${confidenceText}`}
            onClick={() => onSelectFace(face.id)}
            style={{
              left: `${box.bbox_x * 100}%`,
              top: `${box.bbox_y * 100}%`,
              width: `${box.bbox_width * 100}%`,
              height: `${box.bbox_height * 100}%`,
            }}
            className={cn(
              "pointer-events-auto absolute rounded-xs border-2 transition-[border-color,box-shadow] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
              isSelected
                ? "z-20 border-[var(--spca-orange-600)] shadow-[0_0_0_2px_rgba(198,96,31,0.32)]"
                : "z-10 border-[var(--spca-teal-300)] shadow-[0_0_0_1px_rgba(10,15,20,0.45)] hover:border-[var(--spca-orange-500)]"
            )}
          >
            <span
              className={cn(
                "pointer-events-none absolute left-0 rounded-xs bg-scrim px-1 py-0.5 font-mono text-[10px] leading-tight whitespace-nowrap tabular-nums text-scrim-foreground capitalize sm:px-1.5 sm:text-xs",
                placeLabelInside ? "top-1 left-1" : "bottom-full mb-1",
                isSelected && "ring-1 ring-[var(--spca-orange-600)]"
              )}
            >
              #{index + 1} · {label} · {confidenceText}
            </span>
          </button>
        );
      })}
    </div>
  );
}
