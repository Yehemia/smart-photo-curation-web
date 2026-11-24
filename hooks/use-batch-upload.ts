"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  buildFileDedupeKey,
  MAX_FILES_PER_BATCH_REQUEST,
  validatePhotoFiles,
  type RejectedUploadFile,
  type SupportedImageMimeType,
} from "@/features/uploads/upload-validation";
import { ApiClientError } from "@/lib/api-client";
import { photosService } from "@/services/photos.service";

export type UploadItemStatus =
  | "ready"
  | "requesting_url"
  | "uploading"
  | "uploaded"
  | "confirming"
  | "confirmed"
  | "error";

export interface UploadQueueItem {
  localId: string;
  file: File;
  mimeType: SupportedImageMimeType;
  dedupeKey: string;
  status: UploadItemStatus;
  progress: number;
  photoId?: string;
  objectKey?: string;
  uploadUrl?: string;
  errorMessage?: string;
}

const MAX_CONCURRENT_UPLOADS = 4;

function createLocalId(): string {
  return `upl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function chunkArray<T>(list: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < list.length; i += size) {
    chunks.push(list.slice(i, i + size));
  }
  return chunks;
}

export function useBatchUpload() {
  const [items, setItems] = useState<UploadQueueItem[]>([]);
  const [rejectedFiles, setRejectedFiles] = useState<RejectedUploadFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [batchError, setBatchError] = useState<string | null>(null);

  const itemsRef = useRef<UploadQueueItem[]>([]);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!isUploading) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isUploading]);

  const updateItem = useCallback(
    (localId: string, updater: (prev: UploadQueueItem) => UploadQueueItem) => {
      setItems((prev) =>
        prev.map((item) => (item.localId === localId ? updater(item) : item))
      );
    },
    []
  );

  const addFiles = useCallback((fileList: FileList | File[]) => {
    const incoming = Array.from(fileList);
    if (incoming.length === 0) return;

    const existingKeys = new Set(
      itemsRef.current.map((item) =>
        item.dedupeKey || buildFileDedupeKey(item.file)
      )
    );
    const { accepted, rejected } = validatePhotoFiles(incoming, existingKeys);

    if (rejected.length > 0) {
      setRejectedFiles((prev) => [...rejected, ...prev]);
    }

    if (accepted.length > 0) {
      const nextItems: UploadQueueItem[] = accepted.map((entry) => ({
        localId: createLocalId(),
        file: entry.file,
        mimeType: entry.mimeType,
        dedupeKey: entry.dedupeKey,
        status: "ready",
        progress: 0,
      }));
      setItems((prev) => [...prev, ...nextItems]);
      setBatchError(null);
    }
  }, []);

  const dismissRejected = useCallback(() => {
    setRejectedFiles([]);
  }, []);

  const removeItem = useCallback((localId: string) => {
    setItems((prev) =>
      prev.filter((item) => {
        if (item.localId !== localId) return true;
        return (
          item.status === "requesting_url" ||
          item.status === "uploading" ||
          item.status === "confirming"
        );
      })
    );
  }, []);

  const clearQueue = useCallback(() => {
    if (isUploading) return;
    setItems([]);
    setRejectedFiles([]);
    setBatchError(null);
  }, [isUploading]);

  const cancelActiveUploads = useCallback(() => {
    abortControllerRef.current?.abort();
  }, []);

  const executeUploadForTargets = useCallback(
    async (projectId: string, targetIds: string[]) => {
      if (targetIds.length === 0 || isUploading) return;

      const controller = new AbortController();
      abortControllerRef.current = controller;
      setIsUploading(true);
      setBatchError(null);

      try {
        const snapshot = itemsRef.current.filter((item) =>
          targetIds.includes(item.localId)
        );
        const needPresignedUrl = snapshot.filter(
          (item) => !item.uploadUrl || !item.photoId
        );
        const alreadyHasUrl = snapshot.filter(
          (item) => Boolean(item.uploadUrl && item.photoId)
        );

        const preparedItems: Array<{
          localId: string;
          file: File;
          photoId: string;
          uploadUrl: string;
        }> = alreadyHasUrl.map((item) => ({
          localId: item.localId,
          file: item.file,
          photoId: item.photoId!,
          uploadUrl: item.uploadUrl!,
        }));

        const urlChunks = chunkArray(
          needPresignedUrl,
          MAX_FILES_PER_BATCH_REQUEST
        );

        for (const chunk of urlChunks) {
          if (controller.signal.aborted) break;

          const chunkIds = new Set(chunk.map((item) => item.localId));
          setItems((prev) =>
            prev.map((item) =>
              chunkIds.has(item.localId)
                ? {
                    ...item,
                    status: "requesting_url",
                    progress: 0,
                    errorMessage: undefined,
                  }
                : item
            )
          );

          try {
            const response = await photosService.requestUploadUrls(
              projectId,
              chunk.map((item) => ({
                filename: item.file.name,
                mime_type: item.mimeType,
                file_size: item.file.size,
              }))
            );

            chunk.forEach((item, index) => {
              const presigned = response.items[index];
              if (!presigned) {
                updateItem(item.localId, (prev) => ({
                  ...prev,
                  status: "error",
                  errorMessage:
                    "Server tidak mengembalikan presigned URL untuk file ini.",
                }));
                return;
              }

              updateItem(item.localId, (prev) => ({
                ...prev,
                photoId: presigned.photo_id,
                objectKey: presigned.object_key,
                uploadUrl: presigned.upload_url,
                status: "uploading",
              }));

              preparedItems.push({
                localId: item.localId,
                file: item.file,
                photoId: presigned.photo_id,
                uploadUrl: presigned.upload_url,
              });
            });
          } catch (error) {
            const message =
              error instanceof ApiClientError
                ? error.message
                : "Gagal meminta presigned upload URL dari server.";
            setBatchError(message);
            for (const item of chunk) {
              updateItem(item.localId, (prev) => ({
                ...prev,
                status: "error",
                errorMessage: message,
              }));
            }
          }
        }

        const uploadedPhotoIds: Array<{ localId: string; photoId: string }> = [];
        let cursor = 0;

        async function runWorker() {
          while (cursor < preparedItems.length) {
            if (controller.signal.aborted) return;
            const currentIndex = cursor;
            cursor += 1;
            const task = preparedItems[currentIndex];
            if (!task) return;

            updateItem(task.localId, (prev) => ({
              ...prev,
              status: "uploading",
              progress: 0,
              errorMessage: undefined,
            }));

            try {
              await photosService.uploadFileToPresignedUrl(
                task.uploadUrl,
                task.file,
                (percent) => {
                  updateItem(task.localId, (prev) => ({
                    ...prev,
                    progress: percent,
                  }));
                },
                controller.signal
              );

              updateItem(task.localId, (prev) => ({
                ...prev,
                status: "uploaded",
                progress: 100,
              }));
              uploadedPhotoIds.push({
                localId: task.localId,
                photoId: task.photoId,
              });
            } catch (error) {
              const message =
                error instanceof ApiClientError
                  ? error.message
                  : "Gagal mengunggah file ke object storage.";
              updateItem(task.localId, (prev) => ({
                ...prev,
                status: "error",
                errorMessage: message,
              }));
            }
          }
        }

        const workerCount = Math.min(
          MAX_CONCURRENT_UPLOADS,
          preparedItems.length
        );
        if (workerCount > 0) {
          await Promise.all(Array.from({ length: workerCount }, () => runWorker()));
        }

        if (uploadedPhotoIds.length > 0 && !controller.signal.aborted) {
          const confirmChunks = chunkArray(
            uploadedPhotoIds,
            MAX_FILES_PER_BATCH_REQUEST
          );

          for (const chunk of confirmChunks) {
            const chunkLocalIds = new Set(chunk.map((c) => c.localId));
            setItems((prev) =>
              prev.map((item) =>
                chunkLocalIds.has(item.localId)
                  ? { ...item, status: "confirming" }
                  : item
              )
            );

            try {
              const confirmed = await photosService.confirmUploads(projectId, {
                photo_ids: chunk.map((c) => c.photoId),
              });
              const failedSet = new Set(confirmed.failed_photo_ids ?? []);

              setItems((prev) =>
                prev.map((item) => {
                  if (!chunkLocalIds.has(item.localId)) return item;
                  if (item.photoId && failedSet.has(item.photoId)) {
                    return {
                      ...item,
                      status: "error",
                      errorMessage:
                        "File tidak lolos verifikasi konfirmasi di backend.",
                    };
                  }
                  return {
                    ...item,
                    status: "confirmed",
                    progress: 100,
                  };
                })
              );
            } catch (error) {
              const message =
                error instanceof ApiClientError
                  ? error.message
                  : "Gagal mengonfirmasi batch upload ke server.";
              setBatchError(message);
              setItems((prev) =>
                prev.map((item) =>
                  chunkLocalIds.has(item.localId)
                    ? { ...item, status: "error", errorMessage: message }
                    : item
                )
              );
            }
          }
        }
      } finally {
        abortControllerRef.current = null;
        setIsUploading(false);
      }
    },
    [isUploading, updateItem]
  );

  const startUpload = useCallback(
    async (projectId: string) => {
      const readyIds = itemsRef.current
        .filter((item) => item.status === "ready")
        .map((item) => item.localId);
      await executeUploadForTargets(projectId, readyIds);
    },
    [executeUploadForTargets]
  );

  const retryFailed = useCallback(
    async (projectId: string) => {
      const failedIds = itemsRef.current
        .filter((item) => item.status === "error")
        .map((item) => item.localId);
      await executeUploadForTargets(projectId, failedIds);
    },
    [executeUploadForTargets]
  );

  const summary = useMemo(() => {
    const total = items.length;
    let readyCount = 0;
    let activeCount = 0;
    let confirmedCount = 0;
    let errorCount = 0;
    let progressAccumulated = 0;

    for (const item of items) {
      if (item.status === "ready") readyCount += 1;
      if (
        item.status === "requesting_url" ||
        item.status === "uploading" ||
        item.status === "uploaded" ||
        item.status === "confirming"
      ) {
        activeCount += 1;
      }
      if (item.status === "confirmed") confirmedCount += 1;
      if (item.status === "error") errorCount += 1;
      progressAccumulated += item.status === "confirmed" ? 100 : item.progress;
    }

    const overallProgress =
      total > 0 ? Math.round(progressAccumulated / total) : 0;

    return {
      total,
      readyCount,
      activeCount,
      confirmedCount,
      errorCount,
      overallProgress,
      allConfirmed: total > 0 && confirmedCount === total,
    };
  }, [items]);

  return {
    items,
    rejectedFiles,
    isUploading,
    batchError,
    summary,
    addFiles,
    dismissRejected,
    removeItem,
    clearQueue,
    startUpload,
    retryFailed,
    cancelActiveUploads,
  };
}
