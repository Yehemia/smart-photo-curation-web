"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Aperture,
  ArrowClockwise,
  CheckCircle,
  Clock,
  Export,
  FolderSimple,
  Images,
  XCircle,
} from "@phosphor-icons/react";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/shared/page-state";
import { ExportStatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ApiClientError } from "@/lib/api-client";
import { exportsService } from "@/services/exports.service";
import { projectsService } from "@/services/projects.service";
import type { ExportJob } from "@/types/export";
import type { Project } from "@/types/project";
import { formatDateTime } from "@/utils/format";

interface DashboardState {
  status: "loading" | "ready" | "error";
  projects: Project[];
  exports: ExportJob[];
  errorMessage: string | null;
}

interface AggregateCounts {
  totalProjects: number;
  totalPhotos: number;
  pendingCuration: number;
  keepCuration: number;
  rejectCuration: number;
  activeProcessing: number;
  completedProcessing: number;
  failedProcessing: number;
}

function summarizeProjects(projects: Project[]): AggregateCounts {
  return projects.reduce<AggregateCounts>(
    (acc, project) => {
      acc.totalProjects += 1;
      acc.totalPhotos += project.photo_count;
      acc.pendingCuration += project.curation_counts?.pending ?? 0;
      acc.keepCuration += project.curation_counts?.keep ?? 0;
      acc.rejectCuration += project.curation_counts?.reject ?? 0;
      acc.activeProcessing +=
        (project.processing_counts?.uploading ?? 0) +
        (project.processing_counts?.queued ?? 0) +
        (project.processing_counts?.processing ?? 0);
      acc.completedProcessing += project.processing_counts?.completed ?? 0;
      acc.failedProcessing += project.processing_counts?.failed ?? 0;
      return acc;
    },
    {
      totalProjects: 0,
      totalPhotos: 0,
      pendingCuration: 0,
      keepCuration: 0,
      rejectCuration: 0,
      activeProcessing: 0,
      completedProcessing: 0,
      failedProcessing: 0,
    }
  );
}

export function DashboardOverview() {
  const [state, setState] = useState<DashboardState>({
    status: "loading",
    projects: [],
    exports: [],
    errorMessage: null,
  });
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async (signal?: AbortSignal, isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setState((prev) => ({ ...prev, status: "loading", errorMessage: null }));
    }

    try {
      const [projectsRes, exportsRes] = await Promise.all([
        projectsService.listProjects({ page: 1, pageSize: 20 }, signal),
        exportsService.listExports({ page: 1, pageSize: 5 }, signal),
      ]);

      if (signal?.aborted) return;

      const sortedProjects = [...projectsRes.items].sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      const sortedExports = [...exportsRes.items].sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );

      setState({
        status: "ready",
        projects: sortedProjects,
        exports: sortedExports,
        errorMessage: null,
      });
    } catch (error) {
      if (signal?.aborted) return;
      const message =
        error instanceof ApiClientError
          ? error.message
          : "Gagal memuat ringkasan dashboard dari server.";
      setState((prev) => ({
        ...prev,
        status: "error",
        errorMessage: message,
      }));
    } finally {
      if (!signal?.aborted) {
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      void loadData(controller.signal, false);
    }, 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [loadData]);

  const counts = summarizeProjects(state.projects);
  const recentProjects = state.projects.slice(0, 5);
  const recentExports = state.exports.slice(0, 3);
  const processingTotal =
    counts.activeProcessing +
    counts.completedProcessing +
    counts.failedProcessing;
  const processingPercent =
    processingTotal > 0
      ? Math.round((counts.completedProcessing / processingTotal) * 100)
      : 0;

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-[clamp(1.5rem,1.25rem+1vw,2rem)] font-semibold tracking-tight text-foreground">
            Dashboard
          </h1>
          <p className="max-w-[65ch] text-sm text-muted-foreground">
            Pantau sesi pemotretan aktif, jumlah foto yang menunggu kurasi, dan
            status export ZIP terbaru.
          </p>
        </div>

        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
          <Button
            variant="outline"
            onClick={() => void loadData(undefined, true)}
            disabled={state.status === "loading" || refreshing}
          >
            <ArrowClockwise weight="bold" aria-hidden="true" />
            <span>{refreshing ? "Memuat ulang..." : "Muat Ulang"}</span>
          </Button>
          <Button asChild variant="highlight">
            <Link href="/projects">
              <FolderSimple weight="bold" aria-hidden="true" />
              <span>Kelola Projects</span>
            </Link>
          </Button>
        </div>
      </div>

      {state.status === "loading" ? (
        <LoadingState
          label="Memuat daftar project dan riwayat export..."
          rows={4}
        />
      ) : null}

      {state.status === "error" ? (
        <ErrorState
          title="Gagal memuat ringkasan dashboard"
          description={
            state.errorMessage ??
            "Periksa koneksi jaringan atau ketersediaan API backend lalu coba lagi."
          }
          onRetry={() => void loadData(undefined, false)}
        />
      ) : null}

      {state.status === "ready" && state.projects.length === 0 ? (
        <EmptyState
          icon={<FolderSimple className="size-5" aria-hidden="true" />}
          title="Belum ada project pemotretan"
          description="Buat project pertama untuk mengunggah kumpulan foto, menjalankan deteksi wajah dan ekspresi, lalu melakukan kurasi."
          action={
            <Button asChild variant="default">
              <Link href="/projects">
                <FolderSimple weight="bold" aria-hidden="true" />
                <span>Buka Halaman Projects</span>
              </Link>
            </Button>
          }
        />
      ) : null}

      {state.status === "ready" && state.projects.length > 0 ? (
        <>
          {counts.activeProcessing > 0 ? (
            <Card className="border-status-processing-border">
              <CardContent className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <Aperture
                      className="size-4 text-status-processing"
                      weight="bold"
                      aria-hidden="true"
                    />
                    <span>
                      {counts.activeProcessing} foto sedang dalam antrean
                      deteksi wajah & ekspresi
                    </span>
                  </div>
                  <span className="font-mono text-xs tabular-nums text-muted-foreground">
                    {counts.completedProcessing} / {processingTotal} selesai (
                    {processingPercent}%)
                  </span>
                </div>
                <Progress
                  value={processingPercent}
                  aria-label="Progres pemrosesan foto lintas project"
                />
              </CardContent>
            </Card>
          ) : null}

          <dl className="grid grid-cols-2 gap-3.5 rounded-lg border border-border bg-card p-4 md:grid-cols-4 md:gap-4">
            <div className="flex flex-col gap-1 border-b border-border pb-3 md:border-r md:border-b-0 md:pr-4 md:pb-0">
              <dt className="text-xs text-muted-foreground">Total Project</dt>
              <dd className="font-mono text-2xl font-semibold tabular-nums text-foreground">
                {counts.totalProjects}
              </dd>
            </div>
            <div className="flex flex-col gap-1 border-b border-border pb-3 md:border-r md:border-b-0 md:pr-4 md:pb-0">
              <dt className="text-xs text-muted-foreground">Total Foto</dt>
              <dd className="font-mono text-2xl font-semibold tabular-nums text-foreground">
                {counts.totalPhotos}
              </dd>
            </div>
            <div className="flex flex-col gap-1 border-border md:border-r md:pr-4">
              <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Clock
                  className="size-3.5 text-status-pending"
                  weight="bold"
                  aria-hidden="true"
                />
                <span>Menunggu Kurasi</span>
              </dt>
              <dd className="font-mono text-2xl font-semibold tabular-nums text-status-pending">
                {counts.pendingCuration}
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <CheckCircle
                  className="size-3.5 text-status-keep"
                  weight="bold"
                  aria-hidden="true"
                />
                <span>Siap Export (Keep)</span>
              </dt>
              <dd className="font-mono text-2xl font-semibold tabular-nums text-status-keep">
                {counts.keepCuration}
              </dd>
            </div>
          </dl>

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            <div className="flex min-w-0 flex-col gap-3 lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold tracking-tight text-foreground">
                  Project Terbaru
                </h2>
                <Link
                  href="/projects"
                  className="text-sm font-medium text-accent underline-offset-4 hover:underline"
                >
                  Lihat semua ({state.projects.length})
                </Link>
              </div>

              <ul className="flex flex-col gap-3">
                {recentProjects.map((project) => {
                  const keep = project.curation_counts?.keep ?? 0;
                  const pending = project.curation_counts?.pending ?? 0;
                  const reject = project.curation_counts?.reject ?? 0;

                  return (
                    <li
                      key={project.id}
                      className="flex flex-col gap-4 rounded-lg border border-border bg-card p-4 sm:p-5"
                    >
                      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                        <div className="min-w-0 flex-1">
                          <h3 className="font-display text-base font-semibold text-card-foreground sm:truncate">
                            {project.name}
                          </h3>
                          {project.description ? (
                            <p className="mt-1 line-clamp-2 max-w-[60ch] text-sm text-muted-foreground">
                              {project.description}
                            </p>
                          ) : null}
                        </div>
                        <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
                          {project.photo_count} foto ·{" "}
                          {formatDateTime(project.created_at)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="keep" className="font-mono tabular-nums">
                            <CheckCircle weight="bold" aria-hidden="true" />
                            <span>Keep {keep}</span>
                          </Badge>
                          <Badge
                            variant="pending"
                            className="font-mono tabular-nums"
                          >
                            <Clock weight="bold" aria-hidden="true" />
                            <span>Pending {pending}</span>
                          </Badge>
                          <Badge
                            variant="reject"
                            className="font-mono tabular-nums"
                          >
                            <XCircle weight="bold" aria-hidden="true" />
                            <span>Reject {reject}</span>
                          </Badge>
                        </div>

                        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
                          <Button asChild variant="default" size="sm" className="min-h-11 sm:min-h-9">
                            <Link
                              href={`/gallery?projectId=${encodeURIComponent(project.id)}`}
                            >
                              <Images weight="bold" aria-hidden="true" />
                              <span>Buka Gallery</span>
                            </Link>
                          </Button>
                          <Button asChild variant="outline" size="sm" className="min-h-11 sm:min-h-9">
                            <Link
                              href={`/exports?projectId=${encodeURIComponent(project.id)}`}
                            >
                              <Export weight="bold" aria-hidden="true" />
                              <span>Exports</span>
                            </Link>
                          </Button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <aside
              aria-label="Riwayat export terakhir"
              className="flex min-w-0 flex-col gap-3 lg:col-span-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold tracking-tight text-foreground">
                  Export Terakhir
                </h2>
                <Link
                  href="/exports"
                  className="text-sm font-medium text-accent underline-offset-4 hover:underline"
                >
                  Semua export
                </Link>
              </div>

              {recentExports.length === 0 ? (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">
                      Belum ada riwayat export
                    </CardTitle>
                    <CardDescription>
                      Pilih foto berstatus Keep di Gallery terlebih dahulu lalu
                      buat arsip ZIP di halaman Exports.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button asChild variant="outline" size="sm">
                      <Link href="/gallery">Tinjau Foto di Gallery</Link>
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
                  {recentExports.map((job) => (
                    <li
                      key={job.id}
                      className="flex flex-col gap-2.5 rounded-lg border border-border bg-card p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="min-w-0 truncate text-sm font-semibold text-card-foreground">
                          {job.project_name || job.project_id}
                        </h3>
                        <ExportStatusBadge status={job.status} />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs tabular-nums text-muted-foreground">
                        <span>
                          {typeof job.photo_count === "number"
                            ? `${job.photo_count} foto Keep`
                            : "Arsip ZIP"}
                        </span>
                        <span>{formatDateTime(job.created_at)}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </aside>
          </div>
        </>
      ) : null}
    </section>
  );
}
