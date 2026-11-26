"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowClockwise,
  ArrowLeft,
  Export,
  FolderSimple,
  Images,
  PencilSimple,
  Trash,
  UploadSimple,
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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { DeleteProjectDialog } from "@/features/projects/delete-project-dialog";
import { ProjectFormDialog } from "@/features/projects/project-form-dialog";
import { ApiClientError } from "@/lib/api-client";
import { projectsService } from "@/services/projects.service";
import type { Project, ProjectDetail } from "@/types/project";
import { formatDateTime } from "@/utils/format";

interface ProjectDetailState {
  status: "loading" | "ready" | "not_found" | "error";
  project: ProjectDetail | null;
  errorMessage: string | null;
}

export function ProjectDetailView({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [state, setState] = useState<ProjectDetailState>({
    status: "loading",
    project: null,
    errorMessage: null,
  });
  const [refreshing, setRefreshing] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const loadDetail = useCallback(
    async (signal?: AbortSignal, isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setState((prev) => ({
          ...prev,
          status: "loading",
          errorMessage: null,
        }));
      }

      try {
        const detail = await projectsService.getProject(projectId, signal);
        if (signal?.aborted) return;
        setState({ status: "ready", project: detail, errorMessage: null });
      } catch (error) {
        if (signal?.aborted) return;
        if (error instanceof ApiClientError && error.status === 404) {
          setState({
            status: "not_found",
            project: null,
            errorMessage: "Project tidak ditemukan.",
          });
          return;
        }
        const message =
          error instanceof ApiClientError
            ? error.message
            : "Gagal memuat detail project dari server.";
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
    },
    [projectId]
  );

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      void loadDetail(controller.signal, false);
    }, 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [loadDetail]);

  function handleSaved(updated: Project) {
    setState((prev) => {
      if (!prev.project) return prev;
      return {
        ...prev,
        project: {
          ...prev.project,
          ...updated,
          processing_counts:
            updated.processing_counts ?? prev.project.processing_counts,
          curation_counts:
            updated.curation_counts ?? prev.project.curation_counts,
        },
      };
    });
  }

  function handleDeleted() {
    router.replace("/projects");
  }

  if (state.status === "loading") {
    return (
      <section className="flex flex-col gap-6">
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/projects">
              <ArrowLeft weight="bold" aria-hidden="true" />
              <span>Kembali ke Projects</span>
            </Link>
          </Button>
        </div>
        <LoadingState label="Memuat ringkasan detail project..." rows={4} />
      </section>
    );
  }

  if (state.status === "not_found") {
    return (
      <section className="flex flex-col gap-6">
        <h1 className="font-display text-[clamp(1.5rem,1.25rem+1vw,2rem)] font-semibold tracking-tight">
          Project Tidak Ditemukan
        </h1>
        <EmptyState
          icon={<FolderSimple className="size-5" aria-hidden="true" />}
          title="Project tidak tersedia atau sudah dihapus"
          description="ID project yang dibuka tidak ditemukan di akun kamu. Kembali ke daftar project untuk memilih sesi lain."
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

  if (state.status === "error" || !state.project) {
    return (
      <section className="flex flex-col gap-6">
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/projects">
              <ArrowLeft weight="bold" aria-hidden="true" />
              <span>Kembali ke Projects</span>
            </Link>
          </Button>
        </div>
        <ErrorState
          title="Gagal memuat detail project"
          description={
            state.errorMessage ??
            "Periksa koneksi jaringan atau status backend lalu coba lagi."
          }
          onRetry={() => void loadDetail(undefined, false)}
        />
      </section>
    );
  }

  const project = state.project;
  const { processing_counts, curation_counts } = project;
  const totalPhotos = project.photo_count;
  const processedPercent =
    totalPhotos > 0
      ? Math.round((processing_counts.completed / totalPhotos) * 100)
      : 0;
  const encodedId = encodeURIComponent(project.id);

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <Button asChild variant="outline" size="sm" className="min-h-11 self-start sm:min-h-9">
          <Link href="/projects">
            <ArrowLeft weight="bold" aria-hidden="true" />
            <span>Semua Projects</span>
          </Link>
        </Button>

        <div className="grid w-full grid-cols-3 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
          <Button
            variant="outline"
            size="sm"
            onClick={() => void loadDetail(undefined, true)}
            disabled={refreshing}
            className="min-h-11 sm:min-h-9"
          >
            <ArrowClockwise weight="bold" aria-hidden="true" />
            <span>{refreshing ? "Memuat..." : "Muat Ulang"}</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setEditOpen(true)}
            className="min-h-11 sm:min-h-9"
          >
            <PencilSimple weight="bold" aria-hidden="true" />
            <span>Ubah</span>
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setDeleteOpen(true)}
            className="min-h-11 sm:min-h-9"
          >
            <Trash weight="bold" aria-hidden="true" />
            <span>Hapus</span>
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5 sm:p-6">
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-[clamp(1.5rem,1.25rem+1vw,2.125rem)] font-semibold tracking-tight text-card-foreground">
            {project.name}
          </h1>
          {project.description ? (
            <p className="max-w-[65ch] text-sm text-muted-foreground">
              {project.description}
            </p>
          ) : null}
          <p className="font-mono text-xs tabular-nums text-muted-foreground">
            {totalPhotos} foto total · Dibuat{" "}
            {formatDateTime(project.created_at)}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2.5 border-t border-border pt-4 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
          <Button asChild variant="highlight">
            <Link href={`/projects/${encodedId}/upload`}>
              <UploadSimple weight="bold" aria-hidden="true" />
              <span>Upload Foto</span>
            </Link>
          </Button>
          <Button asChild variant="default">
            <Link href={`/gallery?projectId=${encodedId}`}>
              <Images weight="bold" aria-hidden="true" />
              <span>Buka Gallery</span>
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={`/exports?projectId=${encodedId}`}>
              <Export weight="bold" aria-hidden="true" />
              <span>Kelola Exports</span>
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6">
        <Card>
          <CardHeader>
            <CardTitle>
              <h2>Progres Pemrosesan AI</h2>
            </CardTitle>
            <CardDescription>
              Status pipeline pembuatan thumbnail WebP, deteksi wajah, dan
              klasifikasi ekspresi untuk foto dalam project ini.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-muted-foreground">Selesai diproses</span>
                <span className="font-mono font-medium tabular-nums text-foreground">
                  {processing_counts.completed} / {totalPhotos} (
                  {processedPercent}%)
                </span>
              </div>
              <Progress
                value={processedPercent}
                aria-label="Persentase foto selesai diproses"
              />
            </div>

            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="flex flex-col gap-1.5 rounded-md border border-border bg-muted p-3">
                <dt>
                  <ProcessingStatusBadge status="queued" />
                </dt>
                <dd className="font-mono text-lg font-semibold tabular-nums text-foreground">
                  {processing_counts.queued}
                </dd>
              </div>
              <div className="flex flex-col gap-1.5 rounded-md border border-border bg-muted p-3">
                <dt>
                  <ProcessingStatusBadge status="processing" />
                </dt>
                <dd className="font-mono text-lg font-semibold tabular-nums text-foreground">
                  {processing_counts.processing}
                </dd>
              </div>
              <div className="flex flex-col gap-1.5 rounded-md border border-border bg-muted p-3">
                <dt>
                  <ProcessingStatusBadge status="completed" />
                </dt>
                <dd className="font-mono text-lg font-semibold tabular-nums text-foreground">
                  {processing_counts.completed}
                </dd>
              </div>
              <div className="flex flex-col gap-1.5 rounded-md border border-border bg-muted p-3">
                <dt>
                  <ProcessingStatusBadge status="failed" />
                </dt>
                <dd className="font-mono text-lg font-semibold tabular-nums text-foreground">
                  {processing_counts.failed}
                </dd>
              </div>
              <div className="flex flex-col gap-1.5 rounded-md border border-border bg-muted p-3">
                <dt>
                  <ProcessingStatusBadge status="uploading" />
                </dt>
                <dd className="font-mono text-lg font-semibold tabular-nums text-foreground">
                  {processing_counts.uploading}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              <h2>Status Kurasi Fotografer</h2>
            </CardTitle>
            <CardDescription>
              Ringkasan seleksi manual. Klik salah satu status untuk langsung
              meninjau foto di Gallery.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Link
              href={`/gallery?projectId=${encodedId}&curation=pending`}
              className="flex min-h-14 items-center justify-between gap-3 rounded-md border border-border bg-muted px-4 py-3 transition-colors hover:border-accent"
            >
              <div className="flex items-center gap-3">
                <CurationStatusBadge status="pending" />
                <span className="text-sm text-foreground">Belum ditinjau</span>
              </div>
              <span className="font-mono text-lg font-semibold tabular-nums text-foreground">
                {curation_counts.pending}
              </span>
            </Link>

            <Link
              href={`/gallery?projectId=${encodedId}&curation=keep`}
              className="flex min-h-14 items-center justify-between gap-3 rounded-md border border-border bg-muted px-4 py-3 transition-colors hover:border-accent"
            >
              <div className="flex items-center gap-3">
                <CurationStatusBadge status="keep" />
                <span className="text-sm text-foreground">
                  Dipertahankan untuk export
                </span>
              </div>
              <span className="font-mono text-lg font-semibold tabular-nums text-foreground">
                {curation_counts.keep}
              </span>
            </Link>

            <Link
              href={`/gallery?projectId=${encodedId}&curation=reject`}
              className="flex min-h-14 items-center justify-between gap-3 rounded-md border border-border bg-muted px-4 py-3 transition-colors hover:border-accent"
            >
              <div className="flex items-center gap-3">
                <CurationStatusBadge status="reject" />
                <span className="text-sm text-foreground">Ditolak</span>
              </div>
              <span className="font-mono text-lg font-semibold tabular-nums text-foreground">
                {curation_counts.reject}
              </span>
            </Link>
          </CardContent>
        </Card>
      </div>

      <ProjectFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        project={project}
        onSaved={handleSaved}
      />

      <DeleteProjectDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        project={project}
        onDeleted={handleDeleted}
      />
    </section>
  );
}
