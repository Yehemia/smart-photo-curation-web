"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CaretRight } from "@phosphor-icons/react";

interface Crumb {
  href: string;
  label: string;
}

const SEGMENT_LABELS: Record<string, string> = {
  dashboard: "Dashboard",
  projects: "Projects",
  upload: "Upload Photos",
  gallery: "Gallery",
  exports: "Exports",
  settings: "Settings",
};

function buildBreadcrumbs(pathname: string): Crumb[] {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 0) return [];

  const crumbs: Crumb[] = [];
  let accumulated = "";

  for (let i = 0; i < segments.length; i += 1) {
    const segment = segments[i];
    const prev = segments[i - 1];
    accumulated += `/${segment}`;

    let label = SEGMENT_LABELS[segment];
    if (!label) {
      if (prev === "projects") {
        label = "Project Detail";
      } else if (prev === "gallery") {
        label = "Photo Detail";
      } else {
        label = decodeURIComponent(segment);
      }
    }

    crumbs.push({ href: accumulated, label });
  }

  return crumbs;
}

export function Breadcrumb() {
  const pathname = usePathname();
  const crumbs = buildBreadcrumbs(pathname);

  if (crumbs.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm">
        {crumbs.map((crumb, index) => {
          const isCurrent = index === crumbs.length - 1;
          return (
            <li
              key={crumb.href}
              className="flex min-w-0 items-center gap-1.5"
            >
              {index > 0 && (
                <CaretRight
                  className="size-3.5 shrink-0 text-muted-foreground"
                  weight="bold"
                  aria-hidden="true"
                />
              )}
              {isCurrent ? (
                <span
                  aria-current="page"
                  className="truncate font-medium text-foreground"
                >
                  {crumb.label}
                </span>
              ) : (
                <Link
                  href={crumb.href}
                  className="truncate text-muted-foreground transition-colors hover:text-foreground"
                >
                  {crumb.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
