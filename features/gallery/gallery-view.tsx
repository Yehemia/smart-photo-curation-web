"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Aperture,
  ArrowClockwise,
  Export,
  FolderSimple,
  Images,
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
import { GalleryFilterBar } from "@/features/gallery/gallery-filter-bar";
import { PhotoCard } from "@/features/gallery/photo-card";
import { useProcessingPoll } from "@/hooks/use-processing-poll";
import { ApiClientError } from "@/lib/api-client";
import { photosService } from "@/services/photos.service";
import { projectsService } from "@/services/projects.service";
import {
  EXPRESSION_LABELS,
  type CurationStatus,
  type ExpressionLabel,
  type ProcessingStatus,
} from "@/types/curation";
import type {
  FacePresenceFilter,
  Photo,
  PhotoFilterParams,
} from "@/types/photo";
import type { Project } from "@/types/project";

const PAGE_SIZE = 24;

function parseFiltersFromSearchParams(
  searchParams: ReturnType<typeof useSearchParams>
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

function buildFilterSearchParams(filters: PhotoFilterParams): URLSearchParams {
  const next = new URLSearchParams();
  if (filters.projectId) next.set("projectId", filters.projectId);
  if (filters.expression) next.set("expression", filters.expression);
  if (filters.curationStatus) next.set("curation", filters.curationStatus);
  if (filters.processingStatus)
    next.set("processing", filters.processingStatus);
  if (filters.hasFace && filters.hasFace !== "all") {
    next.set("hasFace", filters.hasFace);
  }
  return next;
}

interface GalleryLoadState {
  status: "loading" | "ready" | "error";
  photos: Photo[];
  total: number;
  page: number;
  hasNext: boolean;
  errorMessage: string | null;
}

export function GalleryView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const filters = useMemo(
    () => parseFiltersFromSearchParams(searchParams),
    [searchParams]
  );

  const filterKey = useMemo(
    () => buildFilterSearchParams(filters).toString(),
    [filters]
  );

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.projectId) count += 1;
    if (filters.expression) count += 1;
    if (filters.curationStatus) count += 1;
    if (filters.processingStatus) count += 1;
    if (filters.hasFace && filters.hasFace !== "all") count += 1;
    return count;
  }, [filters]);

  const [projects, setProjects] = useState<Project[]>([]);
  const [state, setState] = useState<GalleryLoadState>({
    status: "loading",
    photos: [],
    total: 0,
    page: 1,
    hasNext: false,
    errorMessage: null,
  });
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [mutatingIds, setMutatingIds] = useState<Record<string, boolean>>({});
  const [mutationError, setMutationError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState<string>("");
  const latestFiltersRef = useRef<PhotoFilterParams>(filters);

  useEffect(() => {
    latestFiltersRef.current = filters;
  }, [filters]);

  useEffect(() => {
    const controller = new AbortController();
    projectsService
      .listProjects({ page: 1, pageSize: 50 }, controller.signal)
      .then((res) => {
        if (!controller.signal.aborted) {
          setProjects(res.items);
        }
      })
      .catch(() => {
        // Project dropdown can fall back gracefully if list fails.
      });
    return () => controller.abort();
  }, []);

  const loadPhotos = useCallback(
    async (
      targetPage = 1,
      mode: "replace" | "append" | "refresh" = "replace",
      signal?: AbortSignal
    ) => {
      if (mode === "append") {
        setLoadingMore(true);
      } else if (mode === "refresh") {
        setRefreshing(true);
      } else {
        setState((prev) => ({
          ...prev,
          status: "loading",
          errorMessage: null,
        }));
      }

      try {
        const res = await photosService.listPhotos(
          { ...filters, page: targetPage, pageSize: PAGE_SIZE },
          signal
        );
        if (signal?.aborted) return;

        setState((prev) => ({
          status: "ready",
          photos:
            mode === "append" ? [...prev.photos, ...res.items] : res.items,
          total: res.total,
          page: res.page,
          hasNext: res.has_next,
          errorMessage: null,
        }));
      } catch (error) {
        if (signal?.aborted) return;
        const message =
          error instanceof ApiClientError
            ? error.message
            : "Gagal memuat foto galeri dari server.";
        if (mode === "replace") {
          setState((prev) => ({
            ...prev,
            status: "error",
            errorMessage: message,
          }));
        } else {
          setMutationError(message);
        }
      } finally {
        if (!signal?.aborted) {
          setLoadingMore(false);
          setRefreshing(false);
        }
      }
    },
    [filters]
  );

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      void loadPhotos(1, "replace", controller.signal);
    }, 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [loadPhotos]);

  const hasPendingProcessing = useMemo(
    () =>
      state.photos.some(
        (photo) =>
          photo.processing_status === "uploading" ||
          photo.processing_status === "queued" ||
          photo.processing_status === "processing"
      ),
    [state.photos]
  );

  useProcessingPoll({
    enabled: state.status === "ready" && hasPendingProcessing,
    intervalMs: 5000,
    onPoll: async () => {
      try {
        const res = await photosService.listPhotos({
          ...filters,
          page: 1,
          pageSize: Math.max(PAGE_SIZE, state.photos.length),
        });
        setState((prev) => ({
          ...prev,
          photos: res.items,
          total: res.total,
          hasNext: res.has_next,
        }));
      } catch {
        // Silent retry on next poll tick.
      }
    },
  });

  function updateFilters(patch: Partial<PhotoFilterParams>) {
    const merged: PhotoFilterParams = { ...latestFiltersRef.current, ...patch };
    latestFiltersRef.current = merged;
    const queryString = buildFilterSearchParams(merged).toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
      scroll: false,
    });
  }

  function resetFilters() {
    latestFiltersRef.current = {};
    router.replace(pathname, { scroll: false });
  }

  async function handleCurationChange(
    photoId: string,
    nextStatus: CurationStatus
  ) {
    const target = state.photos.find((item) => item.id === photoId);
    if (!target || target.curation_status === nextStatus) return;

    const previousStatus = target.curation_status;
    setMutationError(null);
    setMutatingIds((prev) => ({ ...prev, [photoId]: true }));

    setState((prev) => ({
      ...prev,
      photos: prev.photos.map((item) =>
        item.id === photoId ? { ...item, curation_status: nextStatus } : item
      ),
    }));

    try {
      const updated = await photosService.updateCurationStatus(
        photoId,
        nextStatus
      );
      setState((prev) => ({
        ...prev,
        photos: prev.photos.map((item) =>
          item.id === photoId ? { ...item, ...updated } : item
        ),
      }));
      setAnnouncement(
        `Status ${target.filename} diubah menjadi ${nextStatus}.`
      );
    } catch (error) {
      setState((prev) => ({
        ...prev,
        photos: prev.photos.map((item) =>
          item.id === photoId
            ? { ...item, curation_status: previousStatus }
            : item
        ),
      }));
      const message =
        error instanceof ApiClientError
          ? error.message
          : "Gagal memperbarui status kurasi foto.";
      setMutationError(message);
    } finally {
      setMutatingIds((prev) => {
        const copy = { ...prev };
        delete copy[photoId];
        return copy;
      });
    }
  }

  const activeProject = useMemo(
    () => projects.find((item) => item.id === filters.projectId) ?? null,
    [projects, filters.projectId]
  );

  const detailQuerySuffix = filterKey ? `?${filterKey}` : "";

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-[clamp(1.5rem,1.25rem+1vw,2rem)] font-semibold tracking-tight text-foreground">
            Photo Gallery
          </h1>
          <p className="max-w-[65ch] text-sm text-muted-foreground">
            {activeProject ? (
              <>
                Menampilkan foto untuk project{" "}
                <span className="font-semibold text-foreground">
                  {activeProject.name}
                </span>
                .
              </>
            ) : (
              "Tinjau thumbnail WebP, filter berdasarkan ekspresi wajah hasil klasifikasi, dan tandai foto Keep atau Reject."
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => void loadPhotos(1, "refresh")}
            disabled={state.status === "loading" || refreshing}
          >
            <ArrowClockwise weight="bold" aria-hidden="true" />
            <span>{refreshing ? "Memuat ulang..." : "Muat Ulang"}</span>
          </Button>
          {filters.projectId ? (
            <>
              <Button asChild variant="highlight">
                <Link
                  href={`/projects/${encodeURIComponent(filters.projectId)}/upload`}
                >
                  <UploadSimple weight="bold" aria-hidden="true" />
                  <span>Upload Foto</span>
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link
                  href={`/exports?projectId=${encodeURIComponent(filters.projectId)}`}
                >
                  <Export weight="bold" aria-hidden="true" />
                  <span>Export Project</span>
                </Link>
              </Button>
            </>
          ) : (
            <Button asChild variant="outline">
              <Link href="/exports">
                <Export weight="bold" aria-hidden="true" />
                <span>Exports</span>
              </Link>
            </Button>
          )}
        </div>
      </div>

      <GalleryFilterBar
        filters={filters}
        projects={projects}
        activeFilterCount={activeFilterCount}
        onUpdateFilters={updateFilters}
        onResetFilters={resetFilters}
      />

      <div aria-live="polite" className="sr-only">
        {announcement}
      </div>

      {mutationError ? (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-md border border-status-reject-border bg-status-reject-surface px-3.5 py-2.5 text-sm text-status-reject"
        >
          <span className="flex items-center gap-2">
            <WarningCircle className="size-4 shrink-0" weight="bold" aria-hidden="true" />
            <span>{mutationError}</span>
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => setMutationError(null)}
            aria-label="Tutup pesan error"
          >
            <X weight="bold" aria-hidden="true" />
          </Button>
        </div>
      ) : null}

      {hasPendingProcessing ? (
        <div
          role="status"
          className="flex items-center gap-2 rounded-md border border-status-processing-border bg-status-processing-surface px-3.5 py-2.5 text-xs font-medium text-status-processing"
        >
          <Aperture className="size-4 shrink-0" weight="bold" aria-hidden="true" />
          <span>
            Sebagian foto masih dalam antrean pemrosesan. Status diperbarui
            otomatis setiap 5 detik.
          </span>
        </div>
      ) : null}

      {state.status === "loading" ? (
        <LoadingState
          label="Memuat thumbnail foto dan hasil prediksi ekspresi..."
          rows={4}
        />
      ) : null}

      {state.status === "error" ? (
        <ErrorState
          title="Gagal memuat galeri foto"
          description={
            state.errorMessage ??
            "Periksa koneksi jaringan atau status backend lalu coba lagi."
          }
          onRetry={() => void loadPhotos(1, "replace")}
        />
      ) : null}

      {state.status === "ready" &&
      state.photos.length === 0 &&
      activeFilterCount > 0 ? (
        <EmptyState
          icon={<Images className="size-5" aria-hidden="true" />}
          title="Tidak ada foto yang cocok dengan filter"
          description="Kombinasi filter project, ekspresi, status kurasi, atau keberadaan wajah saat ini tidak menemukan foto yang sesuai."
          action={
            <Button type="button" variant="outline" onClick={resetFilters}>
              Reset Semua Filter
            </Button>
          }
        />
      ) : null}

      {state.status === "ready" &&
      state.photos.length === 0 &&
      activeFilterCount === 0 ? (
        <EmptyState
          icon={<Images className="size-5" aria-hidden="true" />}
          title="Belum ada foto untuk dikurasi"
          description="Pilih salah satu project pemotretan dan unggah foto terlebih dahulu untuk melihat hasil deteksi wajah dan ekspresi."
          action={
            <Button asChild variant="default">
              <Link href="/projects">
                <FolderSimple weight="bold" aria-hidden="true" />
                <span>Buka Daftar Projects</span>
              </Link>
            </Button>
          }
        />
      ) : null}

      {state.status === "ready" && state.photos.length > 0 ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="font-mono tabular-nums">
              Menampilkan {state.photos.length} dari {state.total} foto
            </span>
            <span>Klik thumbnail untuk inspeksi resolusi asli dan bounding box</span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {state.photos.map((photo) => (
              <PhotoCard
                key={photo.id}
                photo={photo}
                detailHref={`/gallery/${encodeURIComponent(photo.id)}${detailQuerySuffix}`}
                mutating={Boolean(mutatingIds[photo.id])}
                onCurationChange={handleCurationChange}
              />
            ))}
          </div>

          {state.hasNext ? (
            <div className="flex justify-center pt-2">
              <Button
                type="button"
                variant="outline"
                disabled={loadingMore}
                onClick={() => void loadPhotos(state.page + 1, "append")}
              >
                {loadingMore ? "Memuat foto berikutnya..." : "Muat Lebih Banyak"}
              </Button>
            </div>
          ) : null}
        </>
      ) : null}
    </section>
  );
}
