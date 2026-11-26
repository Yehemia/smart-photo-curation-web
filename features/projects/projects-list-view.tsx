"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Aperture,
  ArrowClockwise,
  CheckCircle,
  Clock,
  DotsThree,
  FolderPlus,
  FolderSimple,
  MagnifyingGlass,
  PencilSimple,
  Trash,
  X,
  XCircle,
} from "@phosphor-icons/react";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/shared/page-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DeleteProjectDialog } from "@/features/projects/delete-project-dialog";
import { ProjectFormDialog } from "@/features/projects/project-form-dialog";
import { ApiClientError } from "@/lib/api-client";
import { projectsService } from "@/services/projects.service";
import type { Project } from "@/types/project";
import { formatDateTime } from "@/utils/format";

interface ProjectsState {
  status: "loading" | "ready" | "error";
  items: Project[];
  errorMessage: string | null;
}

export function ProjectsListView() {
  const [state, setState] = useState<ProjectsState>({
    status: "loading",
    items: [],
    errorMessage: null,
  });
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [announcement, setAnnouncement] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);

  const loadProjects = useCallback(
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
        const res = await projectsService.listProjects(
          { page: 1, pageSize: 50 },
          signal
        );
        if (signal?.aborted) return;

        const sorted = [...res.items].sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        setState({ status: "ready", items: sorted, errorMessage: null });
      } catch (error) {
        if (signal?.aborted) return;
        const message =
          error instanceof ApiClientError
            ? error.message
            : "Gagal memuat daftar project dari server.";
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
    []
  );

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      void loadProjects(controller.signal, false);
    }, 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [loadProjects]);

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return state.items;
    return state.items.filter(
      (project) =>
        project.name.toLowerCase().includes(query) ||
        (project.description?.toLowerCase().includes(query) ?? false)
    );
  }, [state.items, searchQuery]);

  function openCreateDialog() {
    setEditingProject(null);
    setFormOpen(true);
  }

  function openEditDialog(project: Project) {
    setEditingProject(project);
    setFormOpen(true);
  }

  function handleSaved(saved: Project, mode: "create" | "edit") {
    setState((prev) => {
      if (mode === "edit") {
        return {
          ...prev,
          items: prev.items.map((item) =>
            item.id === saved.id ? saved : item
          ),
        };
      }
      return {
        ...prev,
        items: [saved, ...prev.items],
      };
    });
    setAnnouncement(
      mode === "edit"
        ? `Detail project "${saved.name}" berhasil diperbarui.`
        : `Project "${saved.name}" berhasil dibuat.`
    );
  }

  function handleDeleted(deleted: Project) {
    setState((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== deleted.id),
    }));
    setAnnouncement(`Project "${deleted.name}" telah dihapus.`);
  }

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-[clamp(1.5rem,1.25rem+1vw,2rem)] font-semibold tracking-tight text-foreground">
            Projects
          </h1>
          <p className="max-w-[65ch] text-sm text-muted-foreground">
            Kelola sesi pemotretan, pantau progres pemrosesan foto, dan masuk ke
            ruang upload, galeri, atau export per project.
          </p>
        </div>

        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
          <Button
            variant="outline"
            onClick={() => void loadProjects(undefined, true)}
            disabled={state.status === "loading" || refreshing}
          >
            <ArrowClockwise weight="bold" aria-hidden="true" />
            <span>{refreshing ? "Memuat ulang..." : "Muat Ulang"}</span>
          </Button>
          <Button variant="highlight" onClick={openCreateDialog}>
            <FolderPlus weight="bold" aria-hidden="true" />
            <span>Buat Project</span>
          </Button>
        </div>
      </div>

      {announcement ? (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-between gap-3 rounded-md border border-status-keep-border bg-status-keep-surface px-3.5 py-2.5 text-sm text-status-keep"
        >
          <span className="flex items-center gap-2">
            <CheckCircle weight="bold" className="size-4 shrink-0" aria-hidden="true" />
            <span>{announcement}</span>
          </span>
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => setAnnouncement(null)}
            aria-label="Tutup pemberitahuan"
          >
            <X weight="bold" aria-hidden="true" />
          </Button>
        </div>
      ) : null}

      {state.status === "ready" && state.items.length > 0 ? (
        <search className="flex flex-col gap-1.5">
          <Label htmlFor="projects-search-input">Cari Project</Label>
          <div className="relative flex max-w-md items-center">
            <MagnifyingGlass
              className="pointer-events-none absolute left-3 size-4 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="projects-search-input"
              type="search"
              placeholder="Cari berdasarkan nama atau deskripsi..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="pl-9 pr-10"
            />
            {searchQuery ? (
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={() => setSearchQuery("")}
                aria-label="Hapus kata kunci pencarian"
                className="absolute right-1.5"
              >
                <X weight="bold" aria-hidden="true" />
              </Button>
            ) : null}
          </div>
        </search>
      ) : null}

      {state.status === "loading" ? (
        <LoadingState label="Memuat daftar project pemotretan..." rows={4} />
      ) : null}

      {state.status === "error" ? (
        <ErrorState
          title="Gagal memuat daftar project"
          description={
            state.errorMessage ??
            "Periksa koneksi jaringan atau status API backend lalu coba lagi."
          }
          onRetry={() => void loadProjects(undefined, false)}
        />
      ) : null}

      {state.status === "ready" && state.items.length === 0 ? (
        <EmptyState
          icon={<FolderSimple className="size-5" aria-hidden="true" />}
          title="Belum ada project pemotretan"
          description="Buat project pertama untuk mulai mengunggah foto dan menjalankan deteksi wajah serta klasifikasi ekspresi."
          action={
            <Button variant="highlight" onClick={openCreateDialog}>
              <FolderPlus weight="bold" aria-hidden="true" />
              <span>Buat Project Pertama</span>
            </Button>
          }
        />
      ) : null}

      {state.status === "ready" &&
      state.items.length > 0 &&
      filteredProjects.length === 0 ? (
        <EmptyState
          icon={<MagnifyingGlass className="size-5" aria-hidden="true" />}
          title="Tidak ada project yang cocok"
          description={`Tidak ditemukan project dengan kata kunci "${searchQuery.trim()}".`}
          action={
            <Button variant="outline" onClick={() => setSearchQuery("")}>
              Reset Pencarian
            </Button>
          }
        />
      ) : null}

      {state.status === "ready" && filteredProjects.length > 0 ? (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredProjects.map((project) => {
            const keep = project.curation_counts?.keep ?? 0;
            const pending = project.curation_counts?.pending ?? 0;
            const reject = project.curation_counts?.reject ?? 0;
            const activeJobs =
              (project.processing_counts?.uploading ?? 0) +
              (project.processing_counts?.queued ?? 0) +
              (project.processing_counts?.processing ?? 0);

            return (
              <li
                key={project.id}
                className="flex flex-col justify-between gap-4 rounded-lg border border-border bg-card p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <h2 className="font-display text-base font-semibold text-card-foreground">
                      <Link
                        href={`/projects/${encodeURIComponent(project.id)}`}
                        className="underline-offset-4 hover:text-accent hover:underline"
                      >
                        {project.name}
                      </Link>
                    </h2>
                    {project.description ? (
                      <p className="mt-1 line-clamp-2 max-w-[60ch] text-sm text-muted-foreground">
                        {project.description}
                      </p>
                    ) : (
                      <p className="mt-1 text-xs italic text-muted-foreground">
                        Tanpa deskripsi sesi.
                      </p>
                    )}
                  </div>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        size="icon"
                        aria-label={`Opsi project ${project.name}`}
                      >
                        <DotsThree weight="bold" aria-hidden="true" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        className="min-h-11 sm:min-h-9"
                        onSelect={() => openEditDialog(project)}
                      >
                        <PencilSimple weight="bold" aria-hidden="true" />
                        <span>Ubah Nama / Deskripsi</span>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        variant="destructive"
                        className="min-h-11 sm:min-h-9"
                        onSelect={() => setDeletingProject(project)}
                      >
                        <Trash weight="bold" aria-hidden="true" />
                        <span>Hapus Project</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="keep" className="font-mono tabular-nums">
                    <CheckCircle weight="bold" aria-hidden="true" />
                    <span>Keep {keep}</span>
                  </Badge>
                  <Badge variant="pending" className="font-mono tabular-nums">
                    <Clock weight="bold" aria-hidden="true" />
                    <span>Pending {pending}</span>
                  </Badge>
                  <Badge variant="reject" className="font-mono tabular-nums">
                    <XCircle weight="bold" aria-hidden="true" />
                    <span>Reject {reject}</span>
                  </Badge>
                  {activeJobs > 0 ? (
                    <Badge
                      variant="processing"
                      className="font-mono tabular-nums"
                    >
                      <Aperture weight="bold" aria-hidden="true" />
                      <span>Proses {activeJobs}</span>
                    </Badge>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                  <span className="font-mono text-xs tabular-nums text-muted-foreground">
                    {project.photo_count} foto ·{" "}
                    {formatDateTime(project.created_at)}
                  </span>

                  <Button asChild variant="default" size="sm" className="min-h-11 w-full sm:min-h-9 sm:w-auto">
                    <Link href={`/projects/${encodeURIComponent(project.id)}`}>
                      <span>Buka Project</span>
                    </Link>
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}

      <ProjectFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        project={editingProject}
        onSaved={handleSaved}
      />

      <DeleteProjectDialog
        open={Boolean(deletingProject)}
        onOpenChange={(open) => {
          if (!open) setDeletingProject(null);
        }}
        project={deletingProject}
        onDeleted={handleDeleted}
      />
    </section>
  );
}
