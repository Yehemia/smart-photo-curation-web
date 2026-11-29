"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowClockwise,
  ArrowCounterClockwise,
  DownloadSimple,
  Export,
  FolderSimple,
  Funnel,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/shared/page-state";
import { ExportStatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { CreateExportDialog } from "@/features/exports/create-export-dialog";
import { useProcessingPoll } from "@/hooks/use-processing-poll";
import { ApiClientError } from "@/lib/api-client";
import { exportsService } from "@/services/exports.service";
import { projectsService } from "@/services/projects.service";
import type { ExportDownloadResponse, ExportJob } from "@/types/export";
import type { Project } from "@/types/project";
import { formatDateTime } from "@/utils/format";

interface ExportsLoadState {
  status: "loading" | "ready" | "error";
  items: ExportJob[];
  total: number;
  errorMessage: string | null;
}

const MAX_AUTO_PREFETCH = 5;

function isDownloadLinkFresh(info: ExportDownloadResponse | undefined): boolean {
  if (!info?.download_url || !info.expires_at) return false;
  const expiresAtMs = Date.parse(info.expires_at);
  return Number.isFinite(expiresAtMs) && expiresAtMs > Date.now() + 15_000;
}

function triggerFileDownload(url: string, fallbackFilename: string): void {
  if (url.startsWith("data:")) {
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = fallbackFilename;
    anchor.style.display = "none";
    document.body.appendChild(anchor);
    anchor.click();
    window.setTimeout(() => {
      anchor.remove();
    }, 1000);
    return;
  }

  window.location.assign(url);
}

function getExportFailureMessage(job: ExportJob): string | null {
  if (job.error_message && job.error_message.trim()) {
    return job.error_message.trim();
  }
  if (job.status === "failed") {
    return "Pembuatan arsip ZIP gagal. Silakan coba buat ulang.";
  }
  return null;
}

export function ExportsView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const filterProjectId = searchParams.get("projectId") || "";

  const [projects, setProjects] = useState<Project[]>([]);
  const [state, setState] = useState<ExportsLoadState>({
    status: "loading",
    items: [],
    total: 0,
    errorMessage: null,
  });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [downloadingIds, setDownloadingIds] = useState<Record<string, boolean>>(
    {}
  );
  const [retryingIds, setRetryingIds] = useState<Record<string, boolean>>({});
  const [downloadLinks, setDownloadLinks] = useState<
    Record<string, ExportDownloadResponse>
  >({});
  const [downloadedOnceIds, setDownloadedOnceIds] = useState<
    Record<string, boolean>
  >({});
  const [actionError, setActionError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const inFlightDownloadsRef = useRef<
    Map<string, Promise<ExportDownloadResponse>>
  >(new Map());
  const autoPrefetchedIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const controller = new AbortController();
    projectsService
      .listProjects({ page: 1, pageSize: 100 }, controller.signal)
      .then((res) => {
        if (!controller.signal.aborted) {
          setProjects(res.items);
        }
      })
      .catch(() => {
        // Project options degrade cleanly if project list fails.
      });
    return () => controller.abort();
  }, []);

  const projectNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const project of projects) {
      map.set(project.id, project.name);
    }
    return map;
  }, [projects]);

  const loadExports = useCallback(
    async (mode: "replace" | "refresh" = "replace", signal?: AbortSignal) => {
      if (mode === "refresh") {
        setRefreshing(true);
      } else {
        setState((prev) => ({
          ...prev,
          status: "loading",
          errorMessage: null,
        }));
      }

      try {
        const res = await exportsService.listExports(
          {
            projectId: filterProjectId || undefined,
            page: 1,
            pageSize: 50,
          },
          signal
        );
        if (signal?.aborted) return;

        setState({
          status: "ready",
          items: res.items,
          total: res.total,
          errorMessage: null,
        });
      } catch (error) {
        if (signal?.aborted) return;
        const message =
          error instanceof ApiClientError
            ? error.message
            : "Gagal memuat daftar export dari server.";
        if (mode === "replace") {
          setState((prev) => ({
            ...prev,
            status: "error",
            errorMessage: message,
          }));
        } else {
          setActionError(message);
        }
      } finally {
        if (!signal?.aborted) {
          setRefreshing(false);
        }
      }
    },
    [filterProjectId]
  );

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      void loadExports("replace", controller.signal);
    }, 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [loadExports]);

  const hasPendingExports = useMemo(
    () =>
      state.items.some(
        (item) => item.status === "queued" || item.status === "processing"
      ),
    [state.items]
  );

  useProcessingPoll({
    enabled: state.status === "ready" && hasPendingExports,
    intervalMs: 5000,
    onPoll: async () => {
      try {
        const res = await exportsService.listExports({
          projectId: filterProjectId || undefined,
          page: 1,
          pageSize: 50,
        });
        setState({
          status: "ready",
          items: res.items,
          total: res.total,
          errorMessage: null,
        });
      } catch {
        // Silent retry on next poll tick.
      }
    },
  });

  function updateProjectFilter(nextProjectId: string) {
    if (nextProjectId) {
      router.replace(
        `${pathname}?projectId=${encodeURIComponent(nextProjectId)}`,
        { scroll: false }
      );
    } else {
      router.replace(pathname, { scroll: false });
    }
  }

  const fetchDownloadUrl = useCallback(
    (jobId: string): Promise<ExportDownloadResponse> => {
      const existing = inFlightDownloadsRef.current.get(jobId);
      if (existing) return existing;

      const request = exportsService
        .getExportDownloadUrl(jobId)
        .then((response) => {
          setDownloadLinks((prev) => ({ ...prev, [jobId]: response }));
          return response;
        })
        .finally(() => {
          inFlightDownloadsRef.current.delete(jobId);
        });

      inFlightDownloadsRef.current.set(jobId, request);
      return request;
    },
    []
  );

  const prefetchDownloadUrl = useCallback(
    (jobId: string) => {
      if (isDownloadLinkFresh(downloadLinks[jobId])) return;
      void fetchDownloadUrl(jobId).catch(() => {
        // Silent prefetch failure; explicit user click will surface errors.
      });
    },
    [downloadLinks, fetchDownloadUrl]
  );

  useEffect(() => {
    if (state.status !== "ready") return;
    const completedToWarm = state.items
      .filter(
        (item) =>
          item.status === "completed" &&
          !autoPrefetchedIdsRef.current.has(item.id)
      )
      .slice(0, MAX_AUTO_PREFETCH);

    for (const job of completedToWarm) {
      autoPrefetchedIdsRef.current.add(job.id);
      void fetchDownloadUrl(job.id).catch(() => {
        autoPrefetchedIdsRef.current.delete(job.id);
      });
    }
  }, [fetchDownloadUrl, state.items, state.status]);

  async function handleDownload(job: ExportJob) {
    setActionError(null);

    const cached = downloadLinks[job.id];
    if (isDownloadLinkFresh(cached)) {
      setDownloadedOnceIds((prev) => ({ ...prev, [job.id]: true }));
      triggerFileDownload(
        cached.download_url,
        `spca-export-${job.id}.txt`
      );
      return;
    }

    setDownloadingIds((prev) => ({ ...prev, [job.id]: true }));

    try {
      const response = await fetchDownloadUrl(job.id);
      setDownloadedOnceIds((prev) => ({ ...prev, [job.id]: true }));
      triggerFileDownload(
        response.download_url,
        `spca-export-${job.id}.txt`
      );
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 409) {
        void loadExports("refresh");
      }
      setActionError(
        error instanceof ApiClientError
          ? error.message
          : "Gagal mengambil tautan unduhan ZIP dari server."
      );
    } finally {
      setDownloadingIds((prev) => ({ ...prev, [job.id]: false }));
    }
  }

  async function handleRetryExport(job: ExportJob) {
    setActionError(null);
    setRetryingIds((prev) => ({ ...prev, [job.id]: true }));
    try {
      const created = await exportsService.createExport(job.project_id);
      setState((prev) => ({
        ...prev,
        items: [created, ...prev.items],
        total: prev.total + 1,
      }));
    } catch (error) {
      if (
        error instanceof ApiClientError &&
        (error.status === 409 || error.status === 503)
      ) {
        void loadExports("refresh");
      }
      setActionError(
        error instanceof ApiClientError
          ? error.message
          : "Gagal membuat ulang job export."
      );
    } finally {
      setRetryingIds((prev) => ({ ...prev, [job.id]: false }));
    }
  }

  function handleCreated(job: ExportJob) {
    if (filterProjectId && job.project_id !== filterProjectId) {
      updateProjectFilter(job.project_id);
      return;
    }
    setState((prev) => ({
      ...prev,
      status: "ready",
      items: [job, ...prev.items],
      total: prev.total + 1,
    }));
  }

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-[clamp(1.5rem,1.25rem+1vw,2rem)] font-semibold tracking-tight text-foreground">
            Exports
          </h1>
          <p className="max-w-[65ch] text-sm text-muted-foreground">
            Buat arsip ZIP berisi foto asli berstatus Keep dari setiap project
            lalu unduh melalui tautan aman yang memiliki batas waktu berlaku.
          </p>
        </div>

        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={refreshing}
            onClick={() => void loadExports("refresh")}
            className="min-h-11 sm:min-h-9"
          >
            <ArrowClockwise
              className={refreshing ? "animate-spin" : ""}
              weight="bold"
              aria-hidden="true"
            />
            <span>{refreshing ? "Menyegarkan..." : "Muat Ulang"}</span>
          </Button>
          <Button
            type="button"
            variant="highlight"
            size="sm"
            onClick={() => setDialogOpen(true)}
            className="min-h-11 sm:min-h-9"
          >
            <Export weight="bold" aria-hidden="true" />
            <span>Buat Export ZIP</span>
          </Button>
        </div>
      </div>

      <search
        aria-label="Filter riwayat export"
        className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 sm:flex-row sm:items-end sm:justify-between"
      >
        <div className="flex w-full flex-col gap-1.5 sm:max-w-xs">
          <Label
            htmlFor="exports-filter-project"
            className="flex items-center gap-1.5 text-xs text-muted-foreground"
          >
            <Funnel className="size-3.5 text-accent" weight="bold" aria-hidden="true" />
            <span>Filter Project</span>
          </Label>
          <select
            id="exports-filter-project"
            value={filterProjectId}
            onChange={(event) => updateProjectFilter(event.target.value)}
            className="min-h-11 w-full rounded-lg border border-input/85 bg-muted/85 px-3.5 py-2 text-sm text-foreground shadow-[inset_0_1px_2px_rgba(0,0,0,0.06)] transition-all duration-200 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25 sm:min-h-10"
          >
            <option value="">Semua Project</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </div>

        {filterProjectId ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => updateProjectFilter("")}
            className="min-h-11 self-start sm:min-h-9 sm:self-end"
          >
            <ArrowCounterClockwise weight="bold" aria-hidden="true" />
            <span>Reset Filter</span>
          </Button>
        ) : null}
      </search>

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

      {hasPendingExports ? (
        <div className="flex items-center gap-2.5 rounded-md border border-status-processing-border bg-status-processing-surface px-3.5 py-2.5 text-xs text-status-processing">
          <ArrowClockwise className="size-4 shrink-0 animate-spin" aria-hidden="true" />
          <span>
            Pembuatan arsip ZIP sedang berjalan di latar belakang. Status
            riwayat diperbarui otomatis setiap 5 detik.
          </span>
        </div>
      ) : null}

      {state.status === "loading" ? (
        <LoadingState label="Memuat riwayat export ZIP..." rows={4} />
      ) : null}

      {state.status === "error" ? (
        <ErrorState
          title="Gagal memuat riwayat export"
          description={
            state.errorMessage ??
            "Periksa koneksi ke backend lalu coba muat ulang halaman ini."
          }
          onRetry={() => void loadExports("replace")}
        />
      ) : null}

      {state.status === "ready" && state.items.length === 0 ? (
        <EmptyState
          icon={<Export className="size-5" aria-hidden="true" />}
          title={
            filterProjectId
              ? "Belum ada export ZIP untuk project ini"
              : "Belum ada riwayat export ZIP"
          }
          description={
            projects.length === 0
              ? "Buat project, unggah foto, dan tandai foto Keep di Gallery sebelum mengekspor arsip ZIP."
              : "Pilih tombol Buat Export ZIP untuk mengemas foto asli berstatus Keep dari project pilihan Anda."
          }
          action={
            projects.length === 0 ? (
              <Button asChild variant="outline" size="sm">
                <Link href="/projects">
                  <FolderSimple weight="bold" aria-hidden="true" />
                  <span>Buka Projects</span>
                </Link>
              </Button>
            ) : (
              <div className="flex flex-wrap items-center justify-center gap-2">
                {filterProjectId ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => updateProjectFilter("")}
                  >
                    Tampilkan Semua Project
                  </Button>
                ) : null}
                <Button
                  type="button"
                  variant="highlight"
                  size="sm"
                  onClick={() => setDialogOpen(true)}
                >
                  <Export weight="bold" aria-hidden="true" />
                  <span>Buat Export ZIP</span>
                </Button>
              </div>
            )
          }
        />
      ) : null}

      {state.status === "ready" && state.items.length > 0 ? (
        <>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-mono tabular-nums">
              Menampilkan {state.items.length} dari {state.total} export job
            </span>
          </div>

          <div className="hidden overflow-hidden rounded-lg border border-border bg-card lg:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-border bg-muted text-xs font-medium text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Project</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Jumlah Keep</th>
                  <th className="px-4 py-3">Waktu Dibuat / Selesai</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {state.items.map((job) => {
                  const projectName =
                    job.project_name ||
                    projectNameById.get(job.project_id) ||
                    job.project_id;
                  const dlInfo = downloadLinks[job.id];
                  const hasFreshLink = isDownloadLinkFresh(dlInfo);
                  const isDataLink = Boolean(
                    dlInfo?.download_url.startsWith("data:")
                  );
                  const isDownloading = Boolean(downloadingIds[job.id]);
                  const isRetrying = Boolean(retryingIds[job.id]);
                  const failureMessage = getExportFailureMessage(job);

                  return (
                    <tr key={job.id} className="align-top">
                      <td className="px-4 py-3.5">
                        <div className="flex flex-col gap-0.5">
                          <Link
                            href={`/gallery?projectId=${encodeURIComponent(job.project_id)}`}
                            className="font-display font-medium text-card-foreground underline-offset-4 hover:text-accent hover:underline"
                          >
                            {projectName}
                          </Link>
                          <span className="font-mono text-xs text-muted-foreground">
                            {job.id}
                          </span>
                          {failureMessage ? (
                            <span className="mt-1.5 inline-flex items-start gap-1.5 rounded-md border border-status-reject-border bg-status-reject-surface px-2.5 py-1.5 text-xs text-status-reject">
                              <WarningCircle
                                className="mt-0.5 size-3.5 shrink-0"
                                aria-hidden="true"
                              />
                              <span>{failureMessage}</span>
                            </span>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <ExportStatusBadge status={job.status} />
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs tabular-nums text-foreground">
                        {typeof job.photo_count === "number"
                          ? `${job.photo_count} foto`
                          : "-"}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs tabular-nums text-muted-foreground">
                        <div>Dibuat: {formatDateTime(job.created_at)}</div>
                        <div>Selesai: {formatDateTime(job.completed_at)}</div>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="flex flex-col items-end gap-1.5">
                          {job.status === "completed" ? (
                            hasFreshLink && dlInfo ? (
                              <Button asChild variant="default" size="sm">
                                <a
                                  href={dlInfo.download_url}
                                  download={
                                    isDataLink
                                      ? `spca-export-${job.id}.txt`
                                      : undefined
                                  }
                                  onClick={(event) => {
                                    if (!isDownloadLinkFresh(dlInfo)) {
                                      event.preventDefault();
                                      void handleDownload(job);
                                      return;
                                    }
                                    setDownloadedOnceIds((prev) => ({
                                      ...prev,
                                      [job.id]: true,
                                    }));
                                  }}
                                >
                                  <DownloadSimple
                                    weight="bold"
                                    aria-hidden="true"
                                  />
                                  <span>Unduh ZIP</span>
                                </a>
                              </Button>
                            ) : (
                              <Button
                                type="button"
                                variant="default"
                                size="sm"
                                disabled={isDownloading}
                                onPointerEnter={() =>
                                  prefetchDownloadUrl(job.id)
                                }
                                onFocus={() => prefetchDownloadUrl(job.id)}
                                onClick={() => void handleDownload(job)}
                              >
                                <DownloadSimple
                                  weight="bold"
                                  aria-hidden="true"
                                />
                                <span>
                                  {isDownloading
                                    ? "Mengambil Link..."
                                    : "Unduh ZIP"}
                                </span>
                              </Button>
                            )
                          ) : job.status === "failed" ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={isRetrying}
                              onClick={() => void handleRetryExport(job)}
                            >
                              <ArrowClockwise weight="bold" aria-hidden="true" />
                              <span>
                                {isRetrying ? "Memproses..." : "Buat Ulang"}
                              </span>
                            </Button>
                          ) : (
                            <span className="font-mono text-xs text-muted-foreground">
                              Menyiapkan ZIP...
                            </span>
                          )}

                          {dlInfo && downloadedOnceIds[job.id] ? (
                            <a
                              href={dlInfo.download_url}
                              download={
                                isDataLink
                                  ? `spca-export-${job.id}.txt`
                                  : undefined
                              }
                              className="font-mono text-xs text-accent underline underline-offset-4 hover:text-foreground"
                            >
                              Simpan lagi (berlaku s.d.{" "}
                              {formatDateTime(dlInfo.expires_at)})
                            </a>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:hidden">
            {state.items.map((job) => {
              const projectName =
                job.project_name ||
                projectNameById.get(job.project_id) ||
                job.project_id;
              const dlInfo = downloadLinks[job.id];
              const hasFreshLink = isDownloadLinkFresh(dlInfo);
              const isDataLink = Boolean(
                dlInfo?.download_url.startsWith("data:")
              );
              const isDownloading = Boolean(downloadingIds[job.id]);
              const isRetrying = Boolean(retryingIds[job.id]);
              const failureMessage = getExportFailureMessage(job);

              return (
                <article
                  key={job.id}
                  className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        href={`/gallery?projectId=${encodeURIComponent(job.project_id)}`}
                        className="font-display text-sm font-semibold text-card-foreground underline-offset-4 hover:text-accent hover:underline"
                      >
                        {projectName}
                      </Link>
                      <p className="truncate font-mono text-xs text-muted-foreground">
                        {job.id}
                      </p>
                    </div>
                    <ExportStatusBadge status={job.status} />
                  </div>

                  <dl className="grid grid-cols-2 gap-2 rounded-md border border-border bg-muted p-3 font-mono text-xs tabular-nums">
                    <div>
                      <dt className="text-muted-foreground">Foto Keep</dt>
                      <dd className="font-semibold text-foreground">
                        {typeof job.photo_count === "number"
                          ? `${job.photo_count} foto`
                          : "-"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Dibuat</dt>
                      <dd className="text-foreground">
                        {formatDateTime(job.created_at)}
                      </dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="text-muted-foreground">Selesai</dt>
                      <dd className="text-foreground">
                        {formatDateTime(job.completed_at)}
                      </dd>
                    </div>
                  </dl>

                  {failureMessage ? (
                    <p className="flex items-start gap-1.5 rounded-md border border-status-reject-border bg-status-reject-surface px-2.5 py-2 text-xs text-status-reject">
                      <WarningCircle
                        className="mt-0.5 size-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{failureMessage}</span>
                    </p>
                  ) : null}

                  {job.status === "completed" ? (
                    hasFreshLink && dlInfo ? (
                      <Button
                        asChild
                        variant="default"
                        className="min-h-11 w-full"
                      >
                        <a
                          href={dlInfo.download_url}
                          download={
                            isDataLink ? `spca-export-${job.id}.txt` : undefined
                          }
                          onClick={(event) => {
                            if (!isDownloadLinkFresh(dlInfo)) {
                              event.preventDefault();
                              void handleDownload(job);
                              return;
                            }
                            setDownloadedOnceIds((prev) => ({
                              ...prev,
                              [job.id]: true,
                            }));
                          }}
                        >
                          <DownloadSimple weight="bold" aria-hidden="true" />
                          <span>Unduh ZIP</span>
                        </a>
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        variant="default"
                        disabled={isDownloading}
                        onPointerEnter={() => prefetchDownloadUrl(job.id)}
                        onFocus={() => prefetchDownloadUrl(job.id)}
                        onTouchStart={() => prefetchDownloadUrl(job.id)}
                        onClick={() => void handleDownload(job)}
                        className="min-h-11 w-full"
                      >
                        <DownloadSimple weight="bold" aria-hidden="true" />
                        <span>
                          {isDownloading ? "Mengambil Link..." : "Unduh ZIP"}
                        </span>
                      </Button>
                    )
                  ) : job.status === "failed" ? (
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isRetrying}
                      onClick={() => void handleRetryExport(job)}
                      className="min-h-11 w-full"
                    >
                      <ArrowClockwise weight="bold" aria-hidden="true" />
                      <span>{isRetrying ? "Memproses..." : "Buat Ulang"}</span>
                    </Button>
                  ) : (
                    <span className="font-mono text-xs text-muted-foreground">
                      Menyiapkan ZIP...
                    </span>
                  )}

                  {dlInfo && downloadedOnceIds[job.id] ? (
                    <a
                      href={dlInfo.download_url}
                      download={
                        isDataLink ? `spca-export-${job.id}.txt` : undefined
                      }
                      className="font-mono text-xs text-accent underline underline-offset-4 hover:text-foreground"
                    >
                      Tautan siap (berlaku s.d.{" "}
                      {formatDateTime(dlInfo.expires_at)})
                    </a>
                  ) : null}
                </article>
              );
            })}
          </div>
        </>
      ) : null}

      <CreateExportDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        projects={projects}
        defaultProjectId={filterProjectId || undefined}
        onCreated={handleCreated}
        onSyncRequired={() => void loadExports("refresh")}
      />
    </section>
  );
}
