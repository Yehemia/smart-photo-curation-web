import type { NormalizedBoundingBox } from "@/types/photo";

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"] as const;
  const exponent = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );
  const value = bytes / 1024 ** exponent;
  const decimals = exponent === 0 ? 0 : value >= 100 ? 0 : 1;
  return `${value.toFixed(decimals)} ${units[exponent]}`;
}

export function formatConfidence(score: number): string {
  if (!Number.isFinite(score)) return "0.0%";
  const clamped = Math.min(1, Math.max(0, score));
  return `${(clamped * 100).toFixed(1)}%`;
}

export function formatDateTime(
  iso: string | null | undefined,
  locale = "id-ID"
): string {
  if (!iso) return "-";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat(locale, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function clampUnit(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round(Math.min(1, Math.max(0, value)) * 1_000_000) / 1_000_000;
}

export function clampNormalizedBox(
  box: NormalizedBoundingBox
): NormalizedBoundingBox {
  const x = clampUnit(box.bbox_x);
  const y = clampUnit(box.bbox_y);
  const width = clampUnit(Math.min(clampUnit(box.bbox_width), 1 - x));
  const height = clampUnit(Math.min(clampUnit(box.bbox_height), 1 - y));

  return {
    bbox_x: x,
    bbox_y: y,
    bbox_width: width,
    bbox_height: height,
  };
}
