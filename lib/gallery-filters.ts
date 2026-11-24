import {
  EXPRESSION_LABELS,
  type CurationStatus,
  type ExpressionLabel,
  type ProcessingStatus,
} from "@/types/curation";
import type { FacePresenceFilter, PhotoFilterParams } from "@/types/photo";

interface SearchParamsReader {
  get(name: string): string | null;
}

export function parseFiltersFromSearchParams(
  searchParams: SearchParamsReader
): PhotoFilterParams {
  const projectId = searchParams.get("projectId") || undefined;
  const rawExp = searchParams.get("expression");
  const expression =
    rawExp && EXPRESSION_LABELS.includes(rawExp as ExpressionLabel)
      ? (rawExp as ExpressionLabel)
      : undefined;

  const rawCur = searchParams.get("curation");
  const curationStatus =
    rawCur === "pending" || rawCur === "keep" || rawCur === "reject"
      ? (rawCur as CurationStatus)
      : undefined;

  const rawProc = searchParams.get("processing");
  const processingStatus =
    rawProc === "uploading" ||
    rawProc === "queued" ||
    rawProc === "processing" ||
    rawProc === "completed" ||
    rawProc === "failed"
      ? (rawProc as ProcessingStatus)
      : undefined;

  const rawFace = searchParams.get("hasFace");
  const hasFace: FacePresenceFilter | undefined =
    rawFace === "with_faces" || rawFace === "no_faces" ? rawFace : undefined;

  return {
    projectId,
    expression,
    curationStatus,
    processingStatus,
    hasFace,
  };
}

export function buildFilterSearchParams(
  filters: PhotoFilterParams
): URLSearchParams {
  const next = new URLSearchParams();
  if (filters.projectId) next.set("projectId", filters.projectId);
  if (filters.expression) next.set("expression", filters.expression);
  if (filters.curationStatus) next.set("curation", filters.curationStatus);
  if (filters.processingStatus) {
    next.set("processing", filters.processingStatus);
  }
  if (filters.hasFace && filters.hasFace !== "all") {
    next.set("hasFace", filters.hasFace);
  }
  return next;
}
