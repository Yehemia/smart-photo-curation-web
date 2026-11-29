"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Export, Info, WarningCircle } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { ApiClientError } from "@/lib/api-client";
import { exportsService } from "@/services/exports.service";
import { photosService } from "@/services/photos.service";
import type { ExportJob } from "@/types/export";
import type { Project } from "@/types/project";

interface CreateExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projects: Project[];
  defaultProjectId?: string;
  onCreated: (job: ExportJob) => void;
  onSyncRequired?: () => void;
}

function CreateExportInner({
  projects,
  defaultProjectId,
  onCreated,
  onSyncRequired,
  onClose,
}: {
  projects: Project[];
  defaultProjectId?: string;
  onCreated: (job: ExportJob) => void;
  onSyncRequired?: () => void;
  onClose: () => void;
}) {
  const initialProjectId =
    (defaultProjectId && projects.some((p) => p.id === defaultProjectId)
      ? defaultProjectId
      : projects[0]?.id) ?? "";

  const [selectedProjectId, setSelectedProjectId] = useState(initialProjectId);
  const [liveKeepCounts, setLiveKeepCounts] = useState<Record<string, number>>(
    {}
  );
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedProjectId) return;
    const controller = new AbortController();
    photosService
      .listPhotos(
        {
          projectId: selectedProjectId,
          curationStatus: "keep",
          page: 1,
          pageSize: 1,
        },
        controller.signal
      )
      .then((res) => {
        if (!controller.signal.aborted) {
          setLiveKeepCounts((prev) => ({
            ...prev,
            [selectedProjectId]: res.total,
          }));
        }
      })
      .catch(() => {
        // Keep cached project count if live count fetch fails.
      });

    return () => controller.abort();
  }, [selectedProjectId]);

  const selectedProject = projects.find((p) => p.id === selectedProjectId);
  const keepCount =
    selectedProjectId in liveKeepCounts
      ? liveKeepCounts[selectedProjectId]
      : (selectedProject?.curation_counts?.keep ?? null);
  const hasNoKeepPhotos = keepCount === 0;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedProjectId || hasNoKeepPhotos) return;

    setServerError(null);
    setSubmitting(true);
    try {
      const created = await exportsService.createExport(selectedProjectId);
      onCreated(created);
      onClose();
    } catch (error) {
      if (
        error instanceof ApiClientError &&
        (error.status === 409 || error.status === 503)
      ) {
        onSyncRequired?.();
      }
      setServerError(
        error instanceof ApiClientError
          ? error.message
          : "Gagal membuat job export ZIP. Periksa koneksi lalu coba lagi."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2 font-display text-lg font-semibold">
          <Export className="size-5 text-highlight" weight="bold" aria-hidden="true" />
          <span>Buat Export ZIP Baru</span>
        </DialogTitle>
        <DialogDescription className="text-sm text-muted-foreground">
          Kemas seluruh foto asli berstatus Keep dari satu project ke dalam satu
          arsip ZIP siap unduh.
        </DialogDescription>
      </DialogHeader>

      {projects.length === 0 ? (
        <div className="rounded-md border border-border bg-muted p-4 text-sm text-muted-foreground">
          Belum ada project yang tersedia. Buat project dan unggah foto terlebih
          dahulu sebelum membuat export.
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="export-project-select">Project Target</Label>
            <select
              id="export-project-select"
              value={selectedProjectId}
              onChange={(event) => {
                setSelectedProjectId(event.target.value);
                setServerError(null);
              }}
              className="min-h-11 w-full rounded-md border border-input bg-muted px-3 py-2 text-sm text-foreground focus-visible:border-ring sm:min-h-10"
            >
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2 rounded-md border border-border bg-muted p-3.5 text-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Jumlah foto Keep</span>
              <span className="font-mono font-semibold tabular-nums text-foreground">
                {keepCount === null ? "Memeriksa..." : `${keepCount} foto asli`}
              </span>
            </div>
            <div className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
              <Info
                className="mt-0.5 size-4 shrink-0 text-accent"
                aria-hidden="true"
              />
              <p>
                Arsip ZIP hanya berisi <strong>foto asli</strong> (resolusi
                penuh) yang ditandai Keep, bukan thumbnail WebP maupun crop
                wajah.
              </p>
            </div>
          </div>

          {hasNoKeepPhotos ? (
            <div className="flex flex-col gap-2 rounded-md border border-status-pending-border bg-status-pending-surface p-3 text-xs text-status-pending">
              <p>
                Project ini belum memiliki foto berstatus Keep untuk diekspor.
              </p>
              <Link
                href={`/gallery?projectId=${encodeURIComponent(selectedProjectId)}`}
                onClick={onClose}
                className="font-medium underline underline-offset-4 hover:text-foreground"
              >
                Buka Gallery Project untuk kurasi foto Keep
              </Link>
            </div>
          ) : null}
        </>
      )}

      {serverError ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-status-reject-border bg-status-reject-surface px-3 py-2 text-xs text-status-reject"
        >
          <WarningCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      ) : null}

      <DialogFooter className="gap-2 pt-2">
        <DialogClose asChild>
          <Button
            type="button"
            variant="outline"
            disabled={submitting}
            className="min-h-11 sm:min-h-9"
          >
            Batal
          </Button>
        </DialogClose>
        <Button
          type="submit"
          variant="highlight"
          disabled={
            submitting ||
            projects.length === 0 ||
            !selectedProjectId ||
            hasNoKeepPhotos ||
            keepCount === null
          }
          className="min-h-11 sm:min-h-9"
        >
          <Export weight="bold" aria-hidden="true" />
          <span>
            {submitting ? "Membuat Job Export..." : "Mulai Export ZIP"}
          </span>
        </Button>
      </DialogFooter>
    </form>
  );
}

export function CreateExportDialog({
  open,
  onOpenChange,
  projects,
  defaultProjectId,
  onCreated,
  onSyncRequired,
}: CreateExportDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {open ? (
          <CreateExportInner
            key={defaultProjectId || "all"}
            projects={projects}
            defaultProjectId={defaultProjectId}
            onCreated={onCreated}
            onSyncRequired={onSyncRequired}
            onClose={() => onOpenChange(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
