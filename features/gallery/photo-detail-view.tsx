"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Aperture,
  ArrowClockwise,
  ArrowLeft,
  CaretLeft,
  CaretRight,
  Images,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/shared/page-state";
import {
  CurationStatusBadge,
  ProcessingStatusBadge,
} from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { CurationActionBar } from "@/features/curation/curation-action-bar";
import { FaceBboxOverlay } from "@/features/curation/face-bbox-overlay";
import { FacePredictionsPanel } from "@/features/gallery/face-predictions-panel";
import { useProcessingPoll } from "@/hooks/use-processing-poll";
import { ApiClientError } from "@/lib/api-client";
import { parseFiltersFromSearchParams } from "@/lib/gallery-filters";
import { photosService } from "@/services/photos.service";
import type { CurationStatus } from "@/types/curation";
import type { PhotoDetail } from "@/types/photo";
import { formatDateTime, formatFileSize } from "@/utils/format";

interface DetailLoadState {
  status: "loading" | "ready" | "not_found" | "error";
  photo: PhotoDetail | null;
  errorMessage: string | null;
}

const CURATION_LABELS: Record<CurationStatus, string> = {
  keep: "Keep",
  reject: "Reject",
  pending: "Pending",
};

export function PhotoDetailView({ photoId }: { photoId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const querySuffix = useMemo(() => {
    const qs = searchParams.toString();
    return qs ? `?${qs}` : "";
  }, [searchParams]);

  const filters = useMemo(
    () => parseFiltersFromSearchParams(searchParams),
    [searchParams]
  );

  const [state, setState] = useState<DetailLoadState>({
    status: "loading",
    photo: null,
    errorMessage: null,
  });
  const [selectedFaceId, setSelectedFaceId] = useState<string | null>(null);
  const [showOverlay, setShowOverlay] = useState(true);
  const [mutatingCuration, setMutatingCuration] = useState(false);
  const [reprocessing, setReprocessing] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [neighbors, setNeighbors] = useState<{
    prevId: string | null;
    nextId: string | null;
  }>({ prevId: null, nextId: null });
  const [naturalDims, setNaturalDims] = useState<{
    photoId: string;
    width: number;
    height: number;
  } | null>(null);

  const loadPhotoDetail = useCallback(
    async (signal?: AbortSignal, silent = false) => {
      if (!silent) {
        setState((prev) => ({
          ...prev,
          status: "loading",
          errorMessage: null,
        }));
      }

      try {
        const detail = await photosService.getPhotoDetail(photoId, signal);
        if (signal?.aborted) return;

        setState({
          status: "ready",
          photo: detail,
          errorMessage: null,
        });
        setSelectedFaceId((prevSelected) => {
          if (
            prevSelected &&
            detail.faces.some((face) => face.id === prevSelected)
          ) {
            return prevSelected;
          }
          return detail.faces[0]?.id ?? null;
        });
      } catch (error) {
        if (signal?.aborted) return;
        if (error instanceof ApiClientError && error.status === 404) {
          setState({
            status: "not_found",
            photo: null,
            errorMessage: "Foto tidak ditemukan atau sudah dihapus.",
          });
          return;
        }
        const message =
          error instanceof ApiClientError
            ? error.message
            : "Gagal memuat detail foto dari server.";
        setState({
          status: "error",
          photo: null,
          errorMessage: message,
        });
      }
    },
    [photoId]
  );

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      void loadPhotoDetail(controller.signal, false);
    }, 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [loadPhotoDetail]);

  useEffect(() => {
    const controller = new AbortController();
    photosService
      .listPhotos({ ...filters, page: 1, pageSize: 100 }, controller.signal)
      .then((res) => {
        if (controller.signal.aborted) return;
        const currentIndex = res.items.findIndex((item) => item.id === photoId);
        if (currentIndex === -1) {
          setNeighbors({ prevId: null, nextId: null });
          return;
        }
        setNeighbors({
          prevId:
            currentIndex > 0 ? res.items[currentIndex - 1]?.id ?? null : null,
          nextId:
            currentIndex < res.items.length - 1
              ? res.items[currentIndex + 1]?.id ?? null
              : null,
        });
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setNeighbors({ prevId: null, nextId: null });
        }
      });
    return () => controller.abort();
  }, [filters, photoId]);

  const currentProcessingStatus = state.photo?.processing_status;
  const shouldPoll =
    state.status === "ready" &&
    (currentProcessingStatus === "uploading" ||
      currentProcessingStatus === "queued" ||
      currentProcessingStatus === "processing");

  useProcessingPoll({
    enabled: shouldPoll,
    intervalMs: 4000,
    onPoll: async () => {
      try {
        const job = await photosService.getPhotoProcessing(photoId);
        if (job.status === "completed" || job.status === "failed") {
          await loadPhotoDetail(undefined, true);
        } else {
          setState((prev) =>
            prev.photo
              ? {
                  ...prev,
                  photo: {
                    ...prev.photo,
                    processing_status: job.status,
                    latest_job: job,
                  },
                }
              : prev
          );
        }
      } catch {
        // Silent retry on next poll tick.
      }
    },
  });

  const handleCurationChange = useCallback(
    async (nextStatus: CurationStatus) => {
      if (!state.photo || state.photo.curation_status === nextStatus) return;

      const previousStatus = state.photo.curation_status;
      setActionError(null);
      setMutatingCuration(true);

      setState((prev) =>
        prev.photo
          ? {
              ...prev,
              photo: { ...prev.photo, curation_status: nextStatus },
            }
          : prev
      );
      setAnnouncement(
        `Status foto diubah menjadi ${CURATION_LABELS[nextStatus]}.`
      );

      try {
        const updated = await photosService.updateCurationStatus(
          photoId,
          nextStatus
        );
        setState((prev) =>
          prev.photo
            ? {
                ...prev,
                photo: { ...prev.photo, ...updated },
              }
            : prev
        );
      } catch (error) {
        setState((prev) =>
          prev.photo
            ? {
                ...prev,
                photo: { ...prev.photo, curation_status: previousStatus },
              }
            : prev
        );
        setActionError(
          error instanceof ApiClientError
            ? error.message
            : "Gagal memperbarui status kurasi foto."
        );
      } finally {
        setMutatingCuration(false);
      }
    },
    [photoId, state.photo]
  );

  const handleReprocess = useCallback(async () => {
    if (!state.photo || reprocessing) return;
    setActionError(null);
    setReprocessing(true);
    try {
      const job = await photosService.reprocessPhoto(state.photo.id);
      if (job.status === "completed" || job.status === "failed") {
        await loadPhotoDetail(undefined, true);
      } else {
        setState((prev) =>
          prev.photo
            ? {
                ...prev,
                photo: {
                  ...prev.photo,
                  processing_status: job.status,
                  latest_job: job,
                },
              }
            : prev
        );
      }
      setAnnouncement("Permintaan proses ulang deteksi wajah dikirim.");
    } catch (error) {
      setActionError(
        error instanceof ApiClientError
          ? error.message
          : "Gagal memicu proses ulang foto."
      );
    } finally {
      setReprocessing(false);
    }
  }, [loadPhotoDetail, reprocessing, state.photo]);

  const navigateToPhoto = useCallback(
    (targetId: string | null) => {
      if (!targetId) return;
      router.push(`/gallery/${encodeURIComponent(targetId)}${querySuffix}`);
    },
    [querySuffix, router]
  );

  const shortcutHandlersRef = useRef({
    onCurate: handleCurationChange,
    onToggleOverlay: () => {
      setShowOverlay((prev) => {
        const next = !prev;
        setAnnouncement(
          next
            ? "Overlay bounding box ditampilkan."
            : "Overlay bounding box disembunyikan."
        );
        return next;
      });
    },
    onPrev: () => navigateToPhoto(neighbors.prevId),
    onNext: () => navigateToPhoto(neighbors.nextId),
    isReady: state.status === "ready",
  });

  useEffect(() => {
    shortcutHandlersRef.current = {
      onCurate: handleCurationChange,
      onToggleOverlay: () => {
        setShowOverlay((prev) => {
          const next = !prev;
          setAnnouncement(
            next
              ? "Overlay bounding box ditampilkan."
              : "Overlay bounding box disembunyikan."
          );
          return next;
        });
      },
      onPrev: () => navigateToPhoto(neighbors.prevId),
      onNext: () => navigateToPhoto(neighbors.nextId),
      isReady: state.status === "ready",
    };
  }, [
    handleCurationChange,
    navigateToPhoto,
    neighbors.nextId,
    neighbors.prevId,
    state.status,
  ]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (!shortcutHandlersRef.current.isReady) return;

      const active = document.activeElement;
      if (active) {
        const tag = active.tagName.toUpperCase();
        if (
          tag === "INPUT" ||
          tag === "TEXTAREA" ||
          tag === "SELECT" ||
          active.getAttribute("contenteditable") === "true" ||
          active.closest('[data-slot="dialog-content"]') ||
          active.closest('[role="dialog"]')
        ) {
          return;
        }
      }

      const key = event.key.toLowerCase();
      if (key === "k") {
        event.preventDefault();
        void shortcutHandlersRef.current.onCurate("keep");
      } else if (key === "r") {
        event.preventDefault();
        void shortcutHandlersRef.current.onCurate("reject");
      } else if (key === "p") {
        event.preventDefault();
        void shortcutHandlersRef.current.onCurate("pending");
      } else if (key === "b") {
        event.preventDefault();
        shortcutHandlersRef.current.onToggleOverlay();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        shortcutHandlersRef.current.onPrev();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        shortcutHandlersRef.current.onNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  if (state.status === "loading") {
    return (
      <section className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-[clamp(1.5rem,1.25rem+1vw,2rem)] font-semibold tracking-tight">
            Photo Detail
          </h1>
          <p className="text-sm text-muted-foreground">
            Memuat foto resolusi asli dan hasil deteksi ekspresi...
          </p>
        </div>
        <LoadingState label="Mengambil detail foto..." rows={5} />
      </section>
    );
  }

  if (state.status === "not_found") {
    return (
      <section className="flex flex-col gap-6">
        <h1 className="font-display text-[clamp(1.5rem,1.25rem+1vw,2rem)] font-semibold tracking-tight">
          Photo Detail
        </h1>
        <EmptyState
          icon={<Images className="size-5" aria-hidden="true" />}
          title="Foto tidak ditemukan"
          description={
            state.errorMessage ??
            "Foto yang diminta tidak tersedia atau sudah dihapus."
          }
          action={
            <Button asChild variant="outline" size="sm">
              <Link href={`/gallery${querySuffix}`}>
                <ArrowLeft weight="bold" aria-hidden="true" />
                <span>Kembali ke Gallery</span>
              </Link>
            </Button>
          }
        />
      </section>
    );
  }

  if (state.status === "error" || !state.photo) {
    return (
      <section className="flex flex-col gap-6">
        <h1 className="font-display text-[clamp(1.5rem,1.25rem+1vw,2rem)] font-semibold tracking-tight">
          Photo Detail
        </h1>
        <ErrorState
          title="Gagal memuat detail foto"
          description={
            state.errorMessage ??
            "Terjadi gangguan saat mengambil data foto dari server."
          }
          onRetry={() => void loadPhotoDetail(undefined, false)}
        />
      </section>
    );
  }

  const photo = state.photo;
  const imageSrc = photo.original_url ?? photo.thumbnail_url;
  const dimsMatchCurrent = naturalDims?.photoId === photo.id;
  const aspectWidth =
    (dimsMatchCurrent ? naturalDims.width : 0) || photo.width || 4;
  const aspectHeight =
    (dimsMatchCurrent ? naturalDims.height : 0) || photo.height || 3;

  return (
    <section className="flex flex-col gap-5">
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <Button asChild variant="outline" size="sm" className="min-h-11 sm:min-h-9">
            <Link href={`/gallery${querySuffix}`}>
              <ArrowLeft weight="bold" aria-hidden="true" />
              <span>Kembali ke Gallery</span>
            </Link>
          </Button>
          <div className="flex min-w-0 flex-col gap-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate font-display text-[clamp(1.25rem,1.05rem+0.8vw,1.65rem)] font-semibold tracking-tight text-foreground">
                <span className="font-mono">{photo.filename}</span>
              </h1>
              <CurationStatusBadge status={photo.curation_status} />
            </div>
            <p className="font-mono text-xs tabular-nums text-muted-foreground">
              {photo.width > 0 && photo.height > 0
                ? `${photo.width} x ${photo.height} px · `
                : ""}
              {formatFileSize(photo.file_size)} · {photo.mime_type}
            </p>
          </div>
        </div>

        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-center">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!neighbors.prevId}
            onClick={() => navigateToPhoto(neighbors.prevId)}
            aria-label="Foto sebelumnya (ArrowLeft)"
            className="min-h-11 sm:min-h-9"
          >
            <CaretLeft weight="bold" aria-hidden="true" />
            <span>Prev</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!neighbors.nextId}
            onClick={() => navigateToPhoto(neighbors.nextId)}
            aria-label="Foto berikutnya (ArrowRight)"
            className="min-h-11 sm:min-h-9"
          >
            <span>Next</span>
            <CaretRight weight="bold" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {actionError ? (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-md border border-status-reject-border bg-status-reject-surface px-3.5 py-2.5 text-sm text-status-reject"
        >
          <span className="flex items-center gap-2">
            <WarningCircle className="size-4 shrink-0" aria-hidden="true" />
            <span>{actionError}</span>
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label="Tutup pesan error"
            onClick={() => setActionError(null)}
          >
            <X weight="bold" aria-hidden="true" />
          </Button>
        </div>
      ) : null}

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,2.1fr)_minmax(310px,1fr)] xl:gap-6">
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex min-h-[240px] items-center justify-center overflow-hidden rounded-lg border border-border bg-muted p-2.5 sm:min-h-[300px] sm:p-5">
            {imageSrc ? (
              <div
                data-testid="photo-stage"
                className="relative mx-auto max-w-full"
                style={{
                  aspectRatio: `${aspectWidth} / ${aspectHeight}`,
                  width: `min(100%, calc(62dvh * ${aspectWidth} / ${aspectHeight}))`,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imageSrc}
                  alt={`Foto ${photo.filename}`}
                  width={aspectWidth}
                  height={aspectHeight}
                  loading="eager"
                  decoding="async"
                  onLoad={(event) => {
                    const img = event.currentTarget;
                    if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                      setNaturalDims({
                        photoId: photo.id,
                        width: img.naturalWidth,
                        height: img.naturalHeight,
                      });
                    }
                  }}
                  className="block size-full rounded-sm object-contain"
                />
                <FaceBboxOverlay
                  faces={photo.faces}
                  selectedFaceId={selectedFaceId}
                  onSelectFace={(faceId) => {
                    setSelectedFaceId(faceId);
                    const idx = photo.faces.findIndex((f) => f.id === faceId);
                    if (idx !== -1) {
                      setAnnouncement(`Memilih wajah #${idx + 1}.`);
                    }
                  }}
                  visible={showOverlay}
                />
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 py-12 text-center text-muted-foreground">
                <Aperture className="size-7" aria-hidden="true" />
                <p className="font-mono text-xs">
                  Pratinjau resolusi asli sedang diproses...
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-h-11 items-center gap-3 sm:min-h-9">
              <Switch
                id="toggle-bbox-overlay"
                checked={showOverlay}
                onCheckedChange={(checked) => {
                  setShowOverlay(checked);
                  setAnnouncement(
                    checked
                      ? "Overlay bounding box ditampilkan."
                      : "Overlay bounding box disembunyikan."
                  );
                }}
              />
              <Label
                htmlFor="toggle-bbox-overlay"
                className="cursor-pointer text-sm font-medium text-card-foreground"
              >
                Bounding Box{" "}
                <span className="font-mono text-xs text-muted-foreground">
                  (B)
                </span>
              </Label>
            </div>

            <CurationActionBar
              variant="full"
              status={photo.curation_status}
              disabled={mutatingCuration}
              onChange={(nextStatus) => void handleCurationChange(nextStatus)}
            />
          </div>
        </div>

        <aside className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-1">
          <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-sm font-semibold text-card-foreground">
                Status Pemrosesan AI
              </span>
              <ProcessingStatusBadge status={photo.processing_status} />
            </div>

            <dl className="flex flex-col gap-1.5 font-mono text-xs text-muted-foreground">
              <div className="flex items-center justify-between gap-2">
                <dt>Diunggah</dt>
                <dd className="tabular-nums text-foreground">
                  {formatDateTime(photo.created_at)}
                </dd>
              </div>
              {photo.latest_job ? (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <dt>Percobaan</dt>
                    <dd className="tabular-nums text-foreground">
                      {photo.latest_job.attempts}x
                    </dd>
                  </div>
                  {photo.latest_job.completed_at ? (
                    <div className="flex items-center justify-between gap-2">
                      <dt>Selesai</dt>
                      <dd className="tabular-nums text-foreground">
                        {formatDateTime(photo.latest_job.completed_at)}
                      </dd>
                    </div>
                  ) : null}
                </>
              ) : null}
            </dl>

            {photo.latest_job?.error_message ? (
              <p className="rounded-md border border-status-reject-border bg-status-reject-surface p-2.5 text-xs text-status-reject">
                {photo.latest_job.error_message}
              </p>
            ) : null}

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={reprocessing || shouldPoll}
              onClick={() => void handleReprocess()}
              className="min-h-11 w-full sm:min-h-9"
            >
              <ArrowClockwise
                className={reprocessing || shouldPoll ? "animate-spin" : ""}
                weight="bold"
                aria-hidden="true"
              />
              <span>
                {reprocessing
                  ? "Mengirim Proses Ulang..."
                  : shouldPoll
                    ? "Sedang Memproses..."
                    : "Proses Ulang"}
              </span>
            </Button>
          </div>

          <FacePredictionsPanel
            faces={photo.faces}
            selectedFaceId={selectedFaceId}
            onSelectFace={(faceId) => {
              setSelectedFaceId(faceId);
              const idx = photo.faces.findIndex((f) => f.id === faceId);
              if (idx !== -1) {
                setAnnouncement(`Memilih wajah #${idx + 1}.`);
              }
            }}
            processingStatus={photo.processing_status}
          />
        </aside>
      </div>
    </section>
  );
}
