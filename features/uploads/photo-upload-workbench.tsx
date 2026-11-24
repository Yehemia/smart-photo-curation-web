"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowClockwise,
  ArrowLeft,
  CheckCircle,
  FolderSimple,
  Images,
  Trash,
  UploadSimple,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/shared/page-state";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { UploadDropzone } from "@/features/uploads/upload-dropzone";
import { UploadQueueList } from "@/features/uploads/upload-queue-list";
import { useBatchUpload } from "@/hooks/use-batch-upload";
import { ApiClientError } from "@/lib/api-client";
import { projectsService } from "@/services/projects.service";
import type { ProjectDetail } from "@/types/project";
import { formatFileSize } from "@/utils/format";

interface ProjectLoadState {
  status: "loading" | "ready" | "not_found" | "error";
  project: ProjectDetail | null;
  errorMessage: string | null;
}

export function PhotoUploadWorkbench({ projectId }: { projectId: string }) {
  const [projectState, setProjectState] = useState<ProjectLoadState>({
    status: "loading",
    project: null,
    errorMessage: null,
  });

  const {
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
  } = useBatchUpload();

  const loadProject = useCallback(
    async (signal?: AbortSignal) => {
      setProjectState((prev) => ({
        ...prev,
        status: "loading",
        errorMessage: null,
      }));
      try {
        const detail = await projectsService.getProject(projectId, signal);
        if (signal?.aborted) return;
        setProjectState({ status: "ready", project: detail, errorMessage: null });
      } catch (error) {
        if (signal?.aborted) return;
        if (error instanceof ApiClientError && error.status === 404) {
          setProjectState({
            status: "not_found",
            project: null,
            errorMessage: "Project tidak ditemukan.",
          });
          return;
        }
        const message =
          error instanceof ApiClientError
            ? error.message
            : "Gagal memuat informasi project.";
        setProjectState({
          status: "error",
          project: null,
          errorMessage: message,
        });
      }
    },
    [projectId]
  );

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      void loadProject(controller.signal);
    }, 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [loadProject]);

  const encodedId = encodeURIComponent(projectId);

  if (projectState.status === "loading") {
    return (
      <section className="flex flex-col gap-6">
        <Button asChild variant="outline" size="sm" className="w-fit">
          <Link href={`/projects/${encodedId}`}>
            <ArrowLeft weight="bold" aria-hidden="true" />
            <span>Kembali ke Project Detail</span>
          </Link>
        </Button>
        <LoadingState label="Memuat informasi project tujuan upload..." rows={3} />
      </section>
    );
  }

  if (projectState.status === "not_found") {
    return (
      <section className="flex flex-col gap-6">
        <h1 className="font-display text-[clamp(1.5rem,1.25rem+1vw,2rem)] font-semibold tracking-tight">
          Project Tidak Ditemukan
        </h1>
        <EmptyState
          icon={<FolderSimple className="size-5" aria-hidden="true" />}
          title="Project tujuan upload tidak tersedia"
          description="Project yang dipilih tidak ditemukan atau telah dihapus."
          action={
            <Button asChild variant="default">
              <Link href="/projects">
                <ArrowLeft weight="bold" aria-hidden="true" />
                <span>Kembali ke Daftar Projects</span>
              </Link>
            </Button>
          }
        />
      </section>
    );
  }

  if (projectState.status === "error" || !projectState.project) {
    return (
      <section className="flex flex-col gap-6">
        <Button asChild variant="outline" size="sm" className="w-fit">
          <Link href={`/projects/${encodedId}`}>
            <ArrowLeft weight="bold" aria-hidden="true" />
            <span>Kembali ke Project Detail</span>
          </Link>
        </Button>
        <ErrorState
          title="Gagal memuat informasi project"
          description={
            projectState.errorMessage ??
            "Periksa koneksi jaringan lalu coba lagi."
          }
          onRetry={() => void loadProject()}
        />
      </section>
    );
  }

  const project = projectState.project;

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="outline" size="sm">
          <Link href={`/projects/${encodedId}`}>
            <ArrowLeft weight="bold" aria-hidden="true" />
            <span>Kembali ke Project Detail</span>
          </Link>
        </Button>

        <Button asChild variant="outline" size="sm">
          <Link href={`/gallery?projectId=${encodedId}`}>
            <Images weight="bold" aria-hidden="true" />
            <span>Buka Gallery Project</span>
          </Link>
        </Button>
      </div>

      <div className="flex flex-col gap-1">
        <h1 className="font-display text-[clamp(1.5rem,1.25rem+1vw,2rem)] font-semibold tracking-tight text-foreground">
          Upload Photos
        </h1>
        <p className="max-w-[65ch] text-sm text-muted-foreground">
          Mengunggah batch foto ke project{" "}
          <span className="font-semibold text-foreground">{project.name}</span>.
          Setelah terkonfirmasi, foto otomatis masuk antrean deteksi wajah dan
          klasifikasi ekspresi.
        </p>
      </div>

      <UploadDropzone disabled={isUploading} onFilesSelected={addFiles} />

      {rejectedFiles.length > 0 ? (
        <div
          role="alert"
          className="flex flex-col gap-2.5 rounded-lg border border-status-reject-border bg-status-reject-surface p-4 text-sm"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 font-semibold text-status-reject">
              <WarningCircle className="size-4 shrink-0" weight="bold" aria-hidden="true" />
              <span>{rejectedFiles.length} file tidak dapat ditambahkan</span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={dismissRejected}
              aria-label="Tutup daftar file yang ditolak"
            >
              <X weight="bold" aria-hidden="true" />
            </Button>
          </div>
          <ul className="flex flex-col gap-1.5 text-xs text-foreground">
            {rejectedFiles.map((rej, idx) => (
              <li key={`${rej.filename}-${idx}`} className="flex flex-wrap gap-1.5">
                <span className="font-mono font-medium">{rej.filename}</span>
                <span className="font-mono text-muted-foreground">
                  ({formatFileSize(rej.size)})
                </span>
                <span>: {rej.reason}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {batchError ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-status-reject-border bg-status-reject-surface p-3.5 text-sm text-status-reject"
        >
          <WarningCircle
            className="mt-0.5 size-4 shrink-0"
            weight="bold"
            aria-hidden="true"
          />
          <span>{batchError}</span>
        </div>
      ) : null}

      {summary.total > 0 ? (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle>
                <h2>Ringkasan Batch Upload</h2>
              </CardTitle>
              <span className="font-mono text-xs tabular-nums text-muted-foreground">
                {summary.confirmedCount} / {summary.total} terkonfirmasi (
                {summary.overallProgress}%)
              </span>
            </div>
            <CardDescription>
              Progres pengiriman foto asli langsung ke object storage dan
              konfirmasi antrean pemrosesan.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Progress
              value={summary.overallProgress}
              aria-label="Total progres batch upload foto"
            />

            <div className="flex flex-wrap items-center gap-2.5">
              {summary.readyCount > 0 ? (
                <Button
                  type="button"
                  variant="highlight"
                  disabled={isUploading}
                  onClick={() => void startUpload(projectId)}
                >
                  <UploadSimple weight="bold" aria-hidden="true" />
                  <span>
                    {isUploading
                      ? "Mengunggah Batch..."
                      : `Mulai Unggah ${summary.readyCount} Foto`}
                  </span>
                </Button>
              ) : null}

              {summary.errorCount > 0 ? (
                <Button
                  type="button"
                  variant="default"
                  disabled={isUploading}
                  onClick={() => void retryFailed(projectId)}
                >
                  <ArrowClockwise weight="bold" aria-hidden="true" />
                  <span>Ulangi {summary.errorCount} Gagal</span>
                </Button>
              ) : null}

              {isUploading ? (
                <Button
                  type="button"
                  variant="destructive"
                  onClick={cancelActiveUploads}
                >
                  <X weight="bold" aria-hidden="true" />
                  <span>Batalkan Upload</span>
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  onClick={clearQueue}
                >
                  <Trash weight="bold" aria-hidden="true" />
                  <span>Bersihkan Antrean</span>
                </Button>
              )}
            </div>

            {summary.confirmedCount > 0 && !isUploading ? (
              <div
                role="status"
                aria-live="polite"
                className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-status-keep-border bg-status-keep-surface p-3.5 text-sm"
              >
                <div className="flex items-center gap-2 text-status-keep">
                  <CheckCircle
                    className="size-4 shrink-0"
                    weight="bold"
                    aria-hidden="true"
                  />
                  <span>
                    {summary.confirmedCount} foto berhasil diunggah dan masuk ke
                    antrean pemrosesan.
                  </span>
                </div>
                <Button asChild variant="default" size="sm">
                  <Link href={`/gallery?projectId=${encodedId}`}>
                    <Images weight="bold" aria-hidden="true" />
                    <span>Lihat Hasil di Gallery</span>
                  </Link>
                </Button>
              </div>
            ) : null}
          </CardContent>
        </Card>
      ) : null}

      <UploadQueueList items={items} onRemove={removeItem} />
    </section>
  );
}
