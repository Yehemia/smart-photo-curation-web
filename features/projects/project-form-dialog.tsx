"use client";

import { useRef, useState } from "react";
import { FloppyDisk, FolderPlus, WarningCircle } from "@phosphor-icons/react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiClientError } from "@/lib/api-client";
import { projectsService } from "@/services/projects.service";
import type { Project } from "@/types/project";

interface ProjectFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project?: Project | null;
  onSaved: (project: Project, mode: "create" | "edit") => void;
}

interface InnerFormProps {
  project?: Project | null;
  onSaved: (project: Project, mode: "create" | "edit") => void;
  onClose: () => void;
}

function ProjectFormInner({ project, onSaved, onClose }: InnerFormProps) {
  const mode: "create" | "edit" = project ? "edit" : "create";
  const [name, setName] = useState(project?.name ?? "");
  const [description, setDescription] = useState(project?.description ?? "");
  const [nameError, setNameError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const nameInputRef = useRef<HTMLInputElement>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedDescription = description.trim();

    if (trimmedName.length < 3) {
      setNameError("Nama project harus terdiri dari minimal 3 karakter.");
      nameInputRef.current?.focus();
      return;
    }

    if (trimmedName.length > 120) {
      setNameError("Nama project maksimal 120 karakter.");
      nameInputRef.current?.focus();
      return;
    }

    setNameError(null);
    setServerError(null);
    setSubmitting(true);

    try {
      const saved =
        mode === "edit" && project
          ? await projectsService.updateProject(project.id, {
              name: trimmedName,
              description: trimmedDescription || null,
            })
          : await projectsService.createProject({
              name: trimmedName,
              description: trimmedDescription || null,
            });

      onSaved(saved, mode);
      onClose();
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.message
          : "Gagal menyimpan data project. Periksa koneksi lalu coba lagi.";
      setServerError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2 font-display text-lg font-semibold">
          {mode === "edit" ? (
            <FloppyDisk className="size-5 text-accent" weight="bold" aria-hidden="true" />
          ) : (
            <FolderPlus className="size-5 text-accent" weight="bold" aria-hidden="true" />
          )}
          <span>
            {mode === "edit" ? "Ubah Detail Project" : "Buat Project Baru"}
          </span>
        </DialogTitle>
        <DialogDescription>
          {mode === "edit"
            ? "Perbarui nama atau catatan sesi pemotretan ini."
            : "Kelompokkan foto berdasarkan sesi acara seperti pernikahan, wisuda, atau dokumentasi."}
        </DialogDescription>
      </DialogHeader>

      {serverError ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-status-reject-border bg-status-reject-surface p-3 text-sm text-status-reject"
        >
          <WarningCircle
            className="mt-0.5 size-4 shrink-0"
            weight="bold"
            aria-hidden="true"
          />
          <span>{serverError}</span>
        </div>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="project-name-input">
          Nama Project <span aria-hidden="true">*</span>
        </Label>
        <Input
          ref={nameInputRef}
          id="project-name-input"
          name="name"
          type="text"
          required
          minLength={3}
          maxLength={120}
          autoFocus
          placeholder="Contoh: Wisuda Fakultas Teknik 2026"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            if (nameError) setNameError(null);
            if (serverError) setServerError(null);
          }}
          aria-invalid={Boolean(nameError)}
          aria-describedby={
            nameError ? "project-name-error" : "project-name-hint"
          }
        />
        {nameError ? (
          <p
            id="project-name-error"
            role="alert"
            className="flex items-center gap-1.5 text-xs text-status-reject"
          >
            <WarningCircle
              className="size-3.5 shrink-0"
              weight="bold"
              aria-hidden="true"
            />
            <span>{nameError}</span>
          </p>
        ) : (
          <p id="project-name-hint" className="text-xs text-muted-foreground">
            3 sampai 120 karakter.
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="project-description-input">
          Deskripsi Sesi (Opsional)
        </Label>
        <textarea
          id="project-description-input"
          name="description"
          rows={3}
          maxLength={500}
          placeholder="Catatan lokasi, klien, atau konteks pemotretan..."
          value={description}
          onChange={(event) => {
            setDescription(event.target.value);
            if (serverError) setServerError(null);
          }}
          className="min-h-24 w-full min-w-0 resize-y rounded-md border border-input bg-muted px-3 py-2 text-base text-foreground transition-colors placeholder:text-muted-foreground focus-visible:border-ring disabled:opacity-50 md:text-sm"
        />
      </div>

      <DialogFooter className="mt-2">
        <DialogClose asChild>
          <Button type="button" variant="outline" disabled={submitting}>
            Batal
          </Button>
        </DialogClose>
        <Button type="submit" variant="default" disabled={submitting}>
          {submitting
            ? "Menyimpan..."
            : mode === "edit"
              ? "Simpan Perubahan"
              : "Buat Project"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function ProjectFormDialog({
  open,
  onOpenChange,
  project,
  onSaved,
}: ProjectFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        {open ? (
          <ProjectFormInner
            key={`${project?.id ?? "new"}-${open ? "open" : "closed"}`}
            project={project}
            onSaved={onSaved}
            onClose={() => onOpenChange(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
