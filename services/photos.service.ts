import {
  ApiClientError,
  apiRequest,
  normalizePaginatedResponse,
} from "@/lib/api-client";
import { env } from "@/lib/env";
import { demoAdapter } from "@/services/demo-adapter";
import type { PaginatedResponse } from "@/types/api";
import type {
  CurationStatus,
  ExpressionLabel,
  ProcessingStatus,
} from "@/types/curation";
import type {
  BatchUploadUrlResponse,
  ConfirmUploadPayload,
  ConfirmUploadResponse,
  FaceDetection,
  FacePrediction,
  Photo,
  PhotoDetail,
  PhotoFilterParams,
  ProcessingJob,
  UpdateCurationPayload,
  UploadFileMetadata,
} from "@/types/photo";

interface BackendPredictionRaw {
  id: string;
  face_id?: string;
  predicted_label: string;
  confidence: number;
  probabilities?: Record<string, number> | null;
  classifier_version: string;
  created_at: string;
}

interface BackendFaceRaw {
  id: string;
  photo_id?: string;
  bbox_x: number;
  bbox_y: number;
  bbox_width: number;
  bbox_height: number;
  detection_confidence: number;
  detector_version: string;
  prediction?: BackendPredictionRaw | null;
}

interface BackendPhotoRaw {
  id: string;
  project_id: string;
  filename: string;
  mime_type: string;
  file_size: number;
  width: number | null;
  height: number | null;
  thumbnail_url: string | null;
  original_url?: string | null;
  processing_status: ProcessingStatus;
  curation_status: CurationStatus;
  face_count: number;
  primary_expression?: string | null;
  primary_confidence?: number | null;
  top_expression?: string | null;
  top_confidence?: number | null;
  created_at: string;
  faces?: BackendFaceRaw[];
  latest_job?: ProcessingJob | null;
}

interface BackendConfirmItemRaw {
  photo_id: string;
  job_id?: string | null;
  task_id?: string | null;
  processing_status: string;
}

interface BackendConfirmResponseRaw {
  confirmed?: BackendConfirmItemRaw[];
  confirmed_photo_ids?: string[];
  queued_count?: number;
  failed_photo_ids?: string[];
}

interface BackendProcessingEnvelopeRaw {
  photo_id: string;
  processing_status: ProcessingStatus;
  latest_job: ProcessingJob | null;
}

interface BackendCurationUpdateRaw {
  photo_id?: string;
  curation_status: CurationStatus;
}

interface BackendReprocessRaw {
  photo_id: string;
  job_id: string;
  task_id: string;
  processing_status: ProcessingStatus;
}

function normalizeExpressionLabel(
  label: string | null | undefined
): ExpressionLabel | null {
  if (!label) return null;
  return label.trim().toLowerCase() as ExpressionLabel;
}

function normalizeProbabilities(
  probs: Record<string, number> | null | undefined
): Record<ExpressionLabel, number> {
  const normalized: Record<string, number> = {
    angry: 0,
    disgust: 0,
    fear: 0,
    happy: 0,
    sad: 0,
    surprise: 0,
    neutral: 0,
  };
  if (probs) {
    for (const [key, value] of Object.entries(probs)) {
      normalized[key.trim().toLowerCase()] = value;
    }
  }
  return normalized as Record<ExpressionLabel, number>;
}

function normalizePrediction(
  faceId: string,
  raw: BackendPredictionRaw | null | undefined
): FacePrediction | null {
  if (!raw) return null;
  return {
    id: raw.id,
    face_id: raw.face_id ?? faceId,
    predicted_label:
      normalizeExpressionLabel(raw.predicted_label) ?? "neutral",
    confidence: raw.confidence,
    probabilities: normalizeProbabilities(raw.probabilities),
    classifier_version: raw.classifier_version,
    created_at: raw.created_at,
  };
}

function normalizeFace(
  photoId: string,
  raw: BackendFaceRaw
): FaceDetection {
  return {
    id: raw.id,
    photo_id: raw.photo_id ?? photoId,
    bbox_x: raw.bbox_x,
    bbox_y: raw.bbox_y,
    bbox_width: raw.bbox_width,
    bbox_height: raw.bbox_height,
    detection_confidence: raw.detection_confidence,
    detector_version: raw.detector_version,
    prediction: normalizePrediction(raw.id, raw.prediction),
  };
}

function normalizePhoto(raw: BackendPhotoRaw): Photo {
  return {
    id: raw.id,
    project_id: raw.project_id,
    filename: raw.filename,
    mime_type: raw.mime_type,
    file_size: raw.file_size,
    width: raw.width ?? 0,
    height: raw.height ?? 0,
    thumbnail_url: raw.thumbnail_url,
    original_url: raw.original_url,
    processing_status: raw.processing_status,
    curation_status: raw.curation_status,
    face_count: raw.face_count ?? 0,
    primary_expression: normalizeExpressionLabel(
      raw.primary_expression ?? raw.top_expression
    ),
    primary_confidence:
      raw.primary_confidence ?? raw.top_confidence ?? null,
    created_at: raw.created_at,
  };
}

function normalizePhotoDetail(raw: BackendPhotoRaw): PhotoDetail {
  return {
    ...normalizePhoto(raw),
    original_url: raw.original_url ?? null,
    faces: (raw.faces ?? []).map((face) => normalizeFace(raw.id, face)),
    latest_job: raw.latest_job ?? null,
  };
}

function buildPhotoQuery(
  filters?: PhotoFilterParams
): Record<string, string | number | boolean | undefined> {
  if (!filters) return {};

  const hasFaceParam =
    filters.hasFace === "with_faces"
      ? true
      : filters.hasFace === "no_faces"
        ? false
        : undefined;

  return {
    project_id: filters.projectId,
    expression: filters.expression,
    curation_status: filters.curationStatus,
    processing_status: filters.processingStatus,
    has_faces: hasFaceParam,
    page: filters.page,
    page_size: filters.pageSize,
  };
}

export const photosService = {
  async requestUploadUrls(
    projectId: string,
    files: UploadFileMetadata[]
  ): Promise<BatchUploadUrlResponse> {
    if (env.isDemoMode) {
      return demoAdapter.requestUploadUrls(projectId, files);
    }

    return apiRequest<BatchUploadUrlResponse>(
      `/projects/${encodeURIComponent(projectId)}/photos/upload-urls`,
      {
        method: "POST",
        body: { files },
      }
    );
  },

  async uploadFileToPresignedUrl(
    uploadUrl: string,
    file: File,
    onProgress?: (percent: number) => void,
    signal?: AbortSignal
  ): Promise<void> {
    if (env.isDemoMode || uploadUrl.startsWith("demo-upload://")) {
      await demoAdapter.simulatePresignedUpload(onProgress);
      return;
    }

    await new Promise<void>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("PUT", uploadUrl, true);
      if (file.type) {
        xhr.setRequestHeader("Content-Type", file.type);
      }

      const handleAbort = () => {
        xhr.abort();
      };

      if (signal) {
        if (signal.aborted) {
          reject(new ApiClientError("Unggahan dibatalkan.", 0, "ABORTED"));
          return;
        }
        signal.addEventListener("abort", handleAbort, { once: true });
      }

      const cleanup = () => {
        signal?.removeEventListener("abort", handleAbort);
      };

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && event.total > 0) {
          onProgress?.(Math.round((event.loaded / event.total) * 100));
        }
      };

      xhr.onload = () => {
        cleanup();
        if (xhr.status >= 200 && xhr.status < 300) {
          onProgress?.(100);
          resolve();
        } else {
          reject(
            new ApiClientError(
              `Gagal mengunggah file ke object storage (status ${xhr.status}).`,
              xhr.status,
              "UPLOAD_FAILED"
            )
          );
        }
      };

      xhr.onerror = () => {
        cleanup();
        reject(
          new ApiClientError(
            "Koneksi terputus saat mengunggah file ke object storage.",
            0,
            "UPLOAD_NETWORK_ERROR"
          )
        );
      };

      xhr.onabort = () => {
        cleanup();
        reject(new ApiClientError("Unggahan dibatalkan.", 0, "ABORTED"));
      };

      xhr.send(file);
    });
  },

  async confirmUploads(
    projectId: string,
    payload: ConfirmUploadPayload
  ): Promise<ConfirmUploadResponse> {
    if (env.isDemoMode) {
      return demoAdapter.confirmUploads(projectId, payload);
    }

    const raw = await apiRequest<BackendConfirmResponseRaw>(
      `/projects/${encodeURIComponent(projectId)}/photos/confirm-uploads`,
      {
        method: "POST",
        body: payload,
      }
    );

    if (Array.isArray(raw.confirmed_photo_ids)) {
      return {
        confirmed_photo_ids: raw.confirmed_photo_ids,
        queued_count: raw.queued_count ?? raw.confirmed_photo_ids.length,
        failed_photo_ids: raw.failed_photo_ids,
      };
    }

    const confirmedIds = (raw.confirmed ?? []).map((item) => item.photo_id);
    const queuedCount = (raw.confirmed ?? []).filter(
      (item) => item.processing_status === "queued"
    ).length;

    return {
      confirmed_photo_ids: confirmedIds,
      queued_count: queuedCount,
    };
  },

  async listPhotos(
    filters?: PhotoFilterParams,
    signal?: AbortSignal
  ): Promise<PaginatedResponse<Photo>> {
    if (env.isDemoMode) {
      return demoAdapter.listPhotos(filters);
    }

    const raw = await apiRequest<
      PaginatedResponse<BackendPhotoRaw> | BackendPhotoRaw[]
    >("/photos", {
      method: "GET",
      query: buildPhotoQuery(filters),
      signal,
    });

    const paginated = normalizePaginatedResponse(
      raw,
      filters?.page,
      filters?.pageSize
    );
    return {
      ...paginated,
      items: paginated.items.map(normalizePhoto),
    };
  },

  async listProjectPhotos(
    projectId: string,
    filters?: Omit<PhotoFilterParams, "projectId">,
    signal?: AbortSignal
  ): Promise<PaginatedResponse<Photo>> {
    if (env.isDemoMode) {
      return demoAdapter.listPhotos({ ...filters, projectId });
    }

    const raw = await apiRequest<
      PaginatedResponse<BackendPhotoRaw> | BackendPhotoRaw[]
    >(`/projects/${encodeURIComponent(projectId)}/photos`, {
      method: "GET",
      query: buildPhotoQuery(filters),
      signal,
    });

    const paginated = normalizePaginatedResponse(
      raw,
      filters?.page,
      filters?.pageSize
    );
    return {
      ...paginated,
      items: paginated.items.map(normalizePhoto),
    };
  },

  async getPhotoDetail(
    photoId: string,
    signal?: AbortSignal
  ): Promise<PhotoDetail> {
    if (env.isDemoMode) {
      return demoAdapter.getPhotoDetail(photoId);
    }

    const raw = await apiRequest<BackendPhotoRaw>(
      `/photos/${encodeURIComponent(photoId)}`,
      {
        method: "GET",
        signal,
      }
    );
    return normalizePhotoDetail(raw);
  },

  async getPhotoProcessing(
    photoId: string,
    signal?: AbortSignal
  ): Promise<ProcessingJob> {
    if (env.isDemoMode) {
      return demoAdapter.getPhotoProcessing(photoId);
    }

    const raw = await apiRequest<
      BackendProcessingEnvelopeRaw | ProcessingJob
    >(`/photos/${encodeURIComponent(photoId)}/processing`, {
      method: "GET",
      signal,
    });

    if ("latest_job" in raw) {
      if (raw.latest_job) {
        return raw.latest_job;
      }
      return {
        id: raw.photo_id,
        photo_id: raw.photo_id,
        task_id: null,
        status: raw.processing_status,
        attempts: 0,
        error_message: null,
        created_at: new Date().toISOString(),
        completed_at: null,
      };
    }

    return raw;
  },

  async updateCurationStatus(
    photoId: string,
    status: CurationStatus
  ): Promise<Partial<Photo>> {
    if (env.isDemoMode) {
      return demoAdapter.updateCurationStatus(photoId, status);
    }

    const payload: UpdateCurationPayload = { curation_status: status };
    const raw = await apiRequest<BackendCurationUpdateRaw | Photo>(
      `/photos/${encodeURIComponent(photoId)}/curation`,
      {
        method: "PATCH",
        body: payload,
      }
    );

    if ("id" in raw) {
      return normalizePhoto(raw as BackendPhotoRaw);
    }
    return { curation_status: raw.curation_status };
  },

  async reprocessPhoto(photoId: string): Promise<ProcessingJob> {
    if (env.isDemoMode) {
      return demoAdapter.reprocessPhoto(photoId);
    }

    const raw = await apiRequest<BackendReprocessRaw | ProcessingJob>(
      `/photos/${encodeURIComponent(photoId)}/reprocess`,
      {
        method: "POST",
      }
    );

    if ("job_id" in raw) {
      return {
        id: raw.job_id,
        photo_id: raw.photo_id,
        task_id: raw.task_id,
        status: raw.processing_status,
        attempts: 0,
        error_message: null,
        created_at: new Date().toISOString(),
        completed_at: null,
      };
    }

    return raw;
  },
};
