"use client";

import { useState } from "react";
import { ArrowCounterClockwise, CaretDown, Funnel } from "@phosphor-icons/react";
import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  EXPRESSION_LABELS,
  type CurationStatus,
  type ExpressionLabel,
  type ProcessingStatus,
} from "@/types/curation";
import type { FacePresenceFilter, PhotoFilterParams } from "@/types/photo";
import type { Project } from "@/types/project";

interface GalleryFilterBarProps {
  filters: PhotoFilterParams;
  projects: Project[];
  activeFilterCount: number;
  onUpdateFilters: (patch: Partial<PhotoFilterParams>) => void;
  onResetFilters: () => void;
}

const selectClassName =
  "min-h-11 w-full appearance-none rounded-lg border border-input/85 bg-muted/85 py-2 pr-9 pl-3.5 text-sm text-foreground shadow-[inset_0_1px_2px_rgba(0,0,0,0.06)] transition-all duration-200 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25 sm:min-h-10";

function SelectField({
  id,
  label,
  value,
  onChange,
  children,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <Label htmlFor={id} className="text-xs text-muted-foreground">
        {label}
      </Label>
      <div className="relative flex items-center">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={selectClassName}
        >
          {children}
        </select>
        <CaretDown
          className="pointer-events-none absolute right-3 size-3.5 text-muted-foreground"
          weight="bold"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

export function GalleryFilterBar({
  filters,
  projects,
  activeFilterCount,
  onUpdateFilters,
  onResetFilters,
}: GalleryFilterBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <search
      aria-label="Filter galeri foto"
      className="flex flex-col gap-3.5 rounded-lg border border-border bg-card p-3.5 sm:gap-4 sm:p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Funnel className="size-4 text-accent" weight="bold" aria-hidden="true" />
          <span className="font-display text-sm font-semibold text-card-foreground">
            Filter Galeri
          </span>
          {activeFilterCount > 0 ? (
            <Badge variant="outline" className="font-mono tabular-nums">
              {activeFilterCount} aktif
            </Badge>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          {activeFilterCount > 0 ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onResetFilters}
              className="min-h-11 sm:min-h-9"
            >
              <ArrowCounterClockwise weight="bold" aria-hidden="true" />
              <span>Reset</span>
            </Button>
          ) : null}

          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-expanded={mobileOpen}
            aria-controls="gallery-filter-grid"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="min-h-11 sm:hidden"
          >
            <span>{mobileOpen ? "Tutup" : "Atur Filter"}</span>
            <CaretDown
              className={cn(
                "size-3.5 transition-transform duration-200",
                mobileOpen && "rotate-180"
              )}
              weight="bold"
              aria-hidden="true"
            />
          </Button>
        </div>
      </div>

      <div
        id="gallery-filter-grid"
        className={cn(
          mobileOpen ? "grid" : "hidden sm:grid",
          "grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5"
        )}
      >
        <SelectField
          id="gallery-filter-project"
          label="Project"
          value={filters.projectId ?? ""}
          onChange={(val) =>
            onUpdateFilters({ projectId: val || undefined })
          }
        >
          <option value="">Semua Project</option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </SelectField>

        <SelectField
          id="gallery-filter-expression"
          label="Ekspresi Wajah"
          value={filters.expression ?? ""}
          onChange={(val) =>
            onUpdateFilters({
              expression: (val as ExpressionLabel) || undefined,
            })
          }
        >
          <option value="">Semua Ekspresi</option>
          {EXPRESSION_LABELS.map((label) => (
            <option key={label} value={label}>
              {label.charAt(0).toUpperCase() + label.slice(1)}
            </option>
          ))}
        </SelectField>

        <SelectField
          id="gallery-filter-curation"
          label="Status Kurasi"
          value={filters.curationStatus ?? ""}
          onChange={(val) =>
            onUpdateFilters({
              curationStatus: (val as CurationStatus) || undefined,
            })
          }
        >
          <option value="">Semua Status</option>
          <option value="pending">Pending</option>
          <option value="keep">Keep</option>
          <option value="reject">Reject</option>
        </SelectField>

        <SelectField
          id="gallery-filter-processing"
          label="Status Pemrosesan"
          value={filters.processingStatus ?? ""}
          onChange={(val) =>
            onUpdateFilters({
              processingStatus: (val as ProcessingStatus) || undefined,
            })
          }
        >
          <option value="">Semua Proses</option>
          <option value="completed">Completed</option>
          <option value="processing">Processing</option>
          <option value="queued">Queued</option>
          <option value="uploading">Uploading</option>
          <option value="failed">Failed</option>
        </SelectField>

        <SelectField
          id="gallery-filter-face"
          label="Keberadaan Wajah"
          value={filters.hasFace ?? "all"}
          onChange={(val) =>
            onUpdateFilters({
              hasFace:
                val === "with_faces" || val === "no_faces"
                  ? (val as FacePresenceFilter)
                  : undefined,
            })
          }
        >
          <option value="all">Semua Foto</option>
          <option value="with_faces">Ada Wajah (&gt;= 1)</option>
          <option value="no_faces">Tanpa Wajah (0)</option>
        </SelectField>
      </div>
    </search>
  );
}
