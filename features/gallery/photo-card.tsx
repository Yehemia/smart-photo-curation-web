"use client";

import Link from "next/link";
import { Aperture, UserFocus } from "@phosphor-icons/react";
import { cn } from "cn";
import {
  CurationStatusBadge,
  ProcessingStatusBadge,
} from "@/components/shared/status-badge";
import { CurationActionBar } from "@/features/curation/curation-action-bar";
import type { CurationStatus } from "@/types/curation";
import type { Photo } from "@/types/photo";
import { formatConfidence } from "@/utils/format";

interface PhotoCardProps {
  photo: Photo;
  detailHref: string;
  mutating?: boolean;
  onCurationChange: (photoId: string, nextStatus: CurationStatus) => void;
}

export function PhotoCard({
  photo,
  detailHref,
  mutating = false,
  onCurationChange,
}: PhotoCardProps) {
  const showProcessingBadge = photo.processing_status !== "completed";
  const faceSummary =
    photo.face_count === 0
      ? "0 wajah"
      : `${photo.face_count} wajah`;

  const expressionSummary =
    photo.primary_expression && typeof photo.primary_confidence === "number"
      ? `${photo.primary_expression} · ${formatConfidence(photo.primary_confidence)}`
      : photo.processing_status === "completed"
        ? "Tanpa wajah"
        : "Menunggu analisis";

  return (
    <article
      className={cn(
        "group/photo flex flex-col overflow-hidden rounded-lg border bg-card transition-colors",
        photo.curation_status === "keep"
          ? "border-status-keep-border"
          : photo.curation_status === "reject"
            ? "border-status-reject-border"
            : "border-border"
      )}
    >
      <Link
        href={detailHref}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-muted focus-visible:outline-offset-[-2px]"
      >
        {photo.thumbnail_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photo.thumbnail_url}
            alt={`Pratinjau foto ${photo.filename}`}
            width={photo.width || 800}
            height={photo.height || 600}
            loading="lazy"
            decoding="async"
            className="size-full object-cover"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-2 p-4 text-center text-muted-foreground">
            <Aperture className="size-6" aria-hidden="true" />
            <span className="font-mono text-xs">
              Thumbnail sedang diproses...
            </span>
          </div>
        )}

        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-2 left-2 size-3 border-t-2 border-l-2 border-accent opacity-0 transition-opacity group-focus-within/photo:opacity-100 group-hover/photo:opacity-100"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-2 right-2 size-3 border-t-2 border-r-2 border-accent opacity-0 transition-opacity group-focus-within/photo:opacity-100 group-hover/photo:opacity-100"
        />

        {showProcessingBadge ? (
          <div className="absolute top-2.5 left-2.5 rounded-sm bg-scrim p-0.5">
            <ProcessingStatusBadge status={photo.processing_status} />
          </div>
        ) : null}

        <div className="absolute right-0 bottom-0 left-0 flex items-center justify-between gap-2 bg-scrim px-3 py-1.5 font-mono text-xs tabular-nums text-scrim-foreground">
          <span className="truncate capitalize">{expressionSummary}</span>
          <span className="inline-flex shrink-0 items-center gap-1">
            <UserFocus className="size-3.5" aria-hidden="true" />
            <span>{faceSummary}</span>
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <Link
            href={detailHref}
            title={photo.filename}
            className="min-w-0 flex-1 truncate font-mono text-xs font-medium text-card-foreground underline-offset-4 hover:text-accent hover:underline"
          >
            {photo.filename}
          </Link>
          <CurationStatusBadge status={photo.curation_status} />
        </div>

        <CurationActionBar
          status={photo.curation_status}
          disabled={mutating}
          variant="compact"
          onChange={(nextStatus) => onCurationChange(photo.id, nextStatus)}
        />
      </div>
    </article>
  );
}
