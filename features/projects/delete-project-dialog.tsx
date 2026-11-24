"use client";

import { useState } from "react";
import { Trash, WarningCircle } from "@phosphor-icons/react";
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
import { ApiClientError } from "@/lib/api-client";
import { projectsService } from "@/services/projects.service";
import type { Project } from "@/types/project";

interface DeleteProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: Project | null;
  onDeleted: (project: Project) => void;
}

function DeleteProjectInner({
  project,
  onDeleted,
  onClose,
}: {
  project: Project;
  onDeleted: (project: Project) => void;
  onClose: () => void;
}) {
  const [deleting, setDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleConfirmDelete() {
    setErrorMessage(null);
    setDeleting(true);
    try {
      await projectsService.deleteProject(project.id);
      onDeleted(project);
      onClose();
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.message
          : "Gagal menghapus project. Periksa koneksi lalu coba lagi.";
      setErrorMessage(message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2 font-display text-lg font-semibold text-status-reject">
          <Trash className="size-5 shrink-0" weight="bold" aria-hidden="true" />
          <span>Hapus Project?</span>
        </DialogTitle>
        <DialogDescription>
          Tindakan ini permanen dan tidak dapat dibatalkan.
        </DialogDescription>
      </DialogHeader>

      <div className="rounded-md border border-status-reject-border bg-status-reject-surface p-3.5 text-sm text-foreground">
        <p className="font-medium">
          Project:{" "}
          <span className="font-semibold text-status-reject">
            {project.name}
          </span>
        </p>
        <p className="mt-1.5 text-xs text-muted-foreground">
          Seluruh foto ({project.photo_count} foto), thumbnail, hasil deteksi
          wajah, prediksi ekspresi, dan riwayat export di dalam project ini
          akan ikut terhapus.
        </p>
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-status-reject-border bg-status-reject-surface p-3 text-sm text-status-reject"
        >
          <WarningCircle
            className="mt-0.5 size-4 shrink-0"
            weight="bold"
            aria-hidden="true"
          />
          <span>{errorMessage}</span>
        </div>
      ) : null}

      <DialogFooter>
        <DialogClose asChild>
          <Button
            type="button"
            variant="outline"
            autoFocus
            disabled={deleting}
          >
            Batal
          </Button>
        </DialogClose>
        <Button
          type="button"
          variant="destructive"
          onClick={handleConfirmDelete}
          disabled={deleting}
        >
          <Trash weight="bold" aria-hidden="true" />
          <span>{deleting ? "Menghapus..." : "Hapus Project"}</span>
        </Button>
      </DialogFooter>
    </div>
  );
}

export function DeleteProjectDialog({
  open,
  onOpenChange,
  project,
  onDeleted,
}: DeleteProjectDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        {open && project ? (
          <DeleteProjectInner
            key={project.id}
            project={project}
            onDeleted={onDeleted}
            onClose={() => onOpenChange(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
