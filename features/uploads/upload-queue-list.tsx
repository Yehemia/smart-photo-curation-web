"use client";

import {
  Aperture,
  CheckCircle,
  Clock,
  Trash,
  UploadSimple,
  WarningCircle,
} from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type {
  UploadItemStatus,
  UploadQueueItem,
} from "@/hooks/use-batch-upload";
import { formatFileSize } from "@/utils/format";

interface UploadQueueListProps {
  items: UploadQueueItem[];
  onRemove: (localId: string) => void;
}

const STATUS_DISPLAY: Record<
  UploadItemStatus,
  {
    label: string;
    variant: "secondary" | "processing" | "pending" | "keep" | "reject";
    Icon: typeof Clock;
  }
> = {
  ready: { label: "Siap Diunggah", variant: "secondary", Icon: Clock },
  requesting_url: {
    label: "Meminta URL",
    variant: "processing",
    Icon: Aperture,
  },
  uploading: {
    label: "Mengunggah",
    variant: "processing",
    Icon: UploadSimple,
  },
  uploaded: {
    label: "Menunggu Konfirmasi",
    variant: "pending",
    Icon: Clock,
  },
  confirming: {
    label: "Mengonfirmasi",
    variant: "processing",
    Icon: Aperture,
  },
  confirmed: { label: "Terkonfirmasi", variant: "keep", Icon: CheckCircle },
  error: { label: "Gagal", variant: "reject", Icon: WarningCircle },
};

export function UploadQueueList({ items, onRemove }: UploadQueueListProps) {
  if (items.length === 0) return null;

  return (
    <div className="flex flex-col gap-3">
      <h2 className="font-display text-base font-semibold text-foreground">
        Antrean Upload ({items.length} file)
      </h2>

      <ul className="flex flex-col gap-2.5">
        {items.map((item) => {
          const meta = STATUS_DISPLAY[item.status];
          const StatusIcon = meta.Icon;
          const isLocked =
            item.status === "requesting_url" ||
            item.status === "uploading" ||
            item.status === "confirming";
          const showProgress =
            item.status === "uploading" ||
            item.status === "uploaded" ||
            item.status === "confirming" ||
            item.status === "confirmed";

          return (
            <li
              key={item.localId}
              className="flex flex-col gap-2.5 rounded-lg border border-border bg-card p-3.5 sm:p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-mono text-sm font-medium text-card-foreground">
                    {item.file.name}
                  </p>
                  <p className="mt-0.5 font-mono text-xs tabular-nums text-muted-foreground">
                    {formatFileSize(item.file.size)} · {item.mimeType}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Badge variant={meta.variant} className="font-mono tabular-nums">
                    <StatusIcon weight="bold" aria-hidden="true" />
                    <span>
                      {item.status === "uploading"
                        ? `${meta.label} ${item.progress}%`
                        : meta.label}
                    </span>
                  </Badge>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    disabled={isLocked}
                    onClick={() => onRemove(item.localId)}
                    aria-label={`Hapus ${item.file.name} dari antrean`}
                    className="min-h-11 min-w-11 sm:min-h-9 sm:min-w-9"
                  >
                    <Trash weight="bold" aria-hidden="true" />
                  </Button>
                </div>
              </div>

              {showProgress ? (
                <Progress
                  value={item.status === "confirmed" ? 100 : item.progress}
                  aria-label={`Progres unggah ${item.file.name}`}
                />
              ) : null}

              {item.status === "error" && item.errorMessage ? (
                <p
                  role="alert"
                  className="flex items-center gap-1.5 text-xs text-status-reject"
                >
                  <WarningCircle
                    className="size-3.5 shrink-0"
                    weight="bold"
                    aria-hidden="true"
                  />
                  <span>{item.errorMessage}</span>
                </p>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
