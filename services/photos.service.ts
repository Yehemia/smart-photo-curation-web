import {
  ApiClientError,
  apiRequest,
  normalizePaginatedResponse,
} from "@/lib/api-client";
import { env } from "@/lib/env";
import { demoAdapter } from "@/services/demo-adapter";
import type { PaginatedResponse } from "@/types/api";
import type { CurationStatus } from "@/types/curation";
import type {
  BatchUploadUrlResponse,
  ConfirmUploadPayload,
  ConfirmUploadResponse,
  Photo,
  PhotoDetail,
  PhotoFilterParams,
  ProcessingJob,
  UpdateCurationPayload,
  UploadFileMetadata,
} from "@/types/photo";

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
    has_face: hasFaceParam,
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

    return apiRequest<ConfirmUploadResponse>(
      `/projects/${encodeURIComponent(projectId)}/photos/confirm-uploads`,
      {
        method: "POST",
        body: payload,
      }
    );
  },

  async listPhotos(
    filters?: PhotoFilterParams,
    signal?: AbortSignal
  ): Promise<PaginatedResponse<Photo>> {
    if (env.isDemoMode) {
      return demoAdapter.listPhotos(filters);
    }

    const raw = await apiRequest<PaginatedResponse<Photo> | Photo[]>("/photos", {
      method: "GET",
      query: buildPhotoQuery(filters),
      signal,
    });

    return normalizePaginatedResponse(raw, filters?.page, filters?.pageSize);
  },

  async listProjectPhotos(
    projectId: string,
    filters?: Omit<PhotoFilterParams, "projectId">,
    signal?: AbortSignal
  ): Promise<PaginatedResponse<Photo>> {
    if (env.isDemoMode) {
      return demoAdapter.listPhotos({ ...filters, projectId });
    }

    const raw = await apiRequest<PaginatedResponse<Photo> | Photo[]>(
      `/projects/${encodeURIComponent(projectId)}/photos`,
      {
        method: "GET",
        query: buildPhotoQuery(filters),
        signal,
      }
    );

    return normalizePaginatedResponse(raw, filters?.page, filters?.pageSize);
  },

  async getPhotoDetail(
    photoId: string,
    signal?: AbortSignal
  ): Promise<PhotoDetail> {
    if (env.isDemoMode) {
      return demoAdapter.getPhotoDetail(photoId);
    }

    return apiRequest<PhotoDetail>(`/photos/${encodeURIComponent(photoId)}`, {
      method: "GET",
      signal,
    });
  },

  async getPhotoProcessing(
    photoId: string,
    signal?: AbortSignal
  ): Promise<ProcessingJob> {
    if (env.isDemoMode) {
      return demoAdapter.getPhotoProcessing(photoId);
    }

    return apiRequest<ProcessingJob>(
      `/photos/${encodeURIComponent(photoId)}/processing`,
      {
        method: "GET",
        signal,
      }
    );
  },

  async updateCurationStatus(
    photoId: string,
    status: CurationStatus
  ): Promise<Photo> {
    if (env.isDemoMode) {
      return demoAdapter.updateCurationStatus(photoId, status);
    }

    const payload: UpdateCurationPayload = { curation_status: status };
    return apiRequest<Photo>(`/photos/${encodeURIComponent(photoId)}/curation`, {
      method: "PATCH",
      body: payload,
    });
  },

  async reprocessPhoto(photoId: string): Promise<ProcessingJob> {
    if (env.isDemoMode) {
      return demoAdapter.reprocessPhoto(photoId);
    }

    return apiRequest<ProcessingJob>(
      `/photos/${encodeURIComponent(photoId)}/reprocess`,
      {
        method: "POST",
      }
    );
  },
};
