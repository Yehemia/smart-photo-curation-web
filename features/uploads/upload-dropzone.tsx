"use client";

import { useRef, useState } from "react";
import { Images, UploadSimple } from "@phosphor-icons/react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";

interface UploadDropzoneProps {
  disabled?: boolean;
  onFilesSelected: (files: FileList) => void;
}

export function UploadDropzone({
  disabled = false,
  onFilesSelected,
}: UploadDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleDragOver(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    if (!disabled) setIsDragging(true);
  }

  function handleDragLeave(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsDragging(false);
    }
  }

  function handleDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    if (event.dataTransfer.files && event.dataTransfer.files.length > 0) {
      onFilesSelected(event.dataTransfer.files);
    }
  }

  function handleInputChange(event: React.ChangeEvent<HTMLInputElement>) {
    if (event.target.files && event.target.files.length > 0) {
      onFilesSelected(event.target.files);
      event.target.value = "";
    }
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        "relative flex flex-col items-center justify-center gap-4 rounded-lg border-2 border-dashed bg-muted/60 px-6 py-10 text-center transition-colors",
        isDragging ? "border-highlight bg-muted" : "border-input",
        disabled && "opacity-60"
      )}
    >
      <span
        aria-hidden="true"
        className="absolute top-3 left-3 size-4 border-t-2 border-l-2 border-accent"
      />
      <span
        aria-hidden="true"
        className="absolute top-3 right-3 size-4 border-t-2 border-r-2 border-accent"
      />
      <span
        aria-hidden="true"
        className="absolute bottom-3 left-3 size-4 border-b-2 border-l-2 border-accent"
      />
      <span
        aria-hidden="true"
        className="absolute right-3 bottom-3 size-4 border-r-2 border-b-2 border-accent"
      />

      <div className="flex size-12 items-center justify-center rounded-md border border-border bg-card text-accent">
        <Images className="size-6" weight="regular" aria-hidden="true" />
      </div>

      <div className="flex max-w-[48ch] flex-col gap-1">
        <h2 className="font-display text-base font-semibold text-foreground">
          Tarik foto ke area ini atau pilih file secara langsung
        </h2>
        <p className="text-sm text-muted-foreground">
          Foto asli diunggah utuh ke Cloudflare R2 tanpa diubah. Format didukung:{" "}
          <span className="font-mono text-xs text-foreground">
            JPG, JPEG, PNG, WebP
          </span>{" "}
          (maks. <span className="font-mono text-xs text-foreground">25 MB</span>{" "}
          per file).
        </p>
      </div>

      <input
        ref={inputRef}
        id="batch-photo-file-input"
        type="file"
        multiple
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        disabled={disabled}
        onChange={handleInputChange}
        className="sr-only"
      />

      <Button
        type="button"
        variant="default"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
      >
        <UploadSimple weight="bold" aria-hidden="true" />
        <span>Pilih Foto dari Perangkat</span>
      </Button>
    </div>
  );
}
