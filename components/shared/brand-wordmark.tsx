import { Aperture } from "@phosphor-icons/react/dist/ssr";
import { cn } from "cn";

interface BrandWordmarkProps {
  subtitle?: string;
  compact?: boolean;
  className?: string;
}

export function BrandWordmark({
  subtitle,
  compact = false,
  className,
}: BrandWordmarkProps) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div
        aria-hidden="true"
        className="relative flex size-9 shrink-0 items-center justify-center rounded-sm border border-input bg-sidebar text-sidebar-foreground"
      >
        <span className="absolute top-1 left-1 size-1.5 border-t border-l border-accent" />
        <span className="absolute top-1 right-1 size-1.5 border-t border-r border-accent" />
        <span className="absolute bottom-1 left-1 size-1.5 border-b border-l border-accent" />
        <span className="absolute right-1 bottom-1 size-1.5 border-r border-b border-accent" />
        <Aperture className="size-4" weight="bold" />
      </div>
      <div className="min-w-0">
        <span className="block font-display text-sm font-semibold tracking-tight text-current">
          SPCA
        </span>
        {!compact && (
          <span className="block truncate text-xs opacity-80">
            {subtitle ?? "Photo Curation Workspace"}
          </span>
        )}
      </div>
    </div>
  );
}
