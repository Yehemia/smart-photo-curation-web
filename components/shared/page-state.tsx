import type { ReactNode } from "react";
import {
  Aperture,
  ArrowClockwise,
  Images,
  WarningCircle,
} from "@phosphor-icons/react/dist/ssr";
import { cn } from "cn";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-start gap-4 rounded-lg border border-border bg-card p-6",
        className
      )}
    >
      <div className="flex items-center gap-2.5 text-muted-foreground">
        {icon ?? <Images className="size-5" aria-hidden="true" />}
        <h2 className="font-display text-base font-semibold text-card-foreground">
          {title}
        </h2>
      </div>
      <p className="max-w-[60ch] text-sm text-muted-foreground">{description}</p>
      {action ? <div className="pt-1">{action}</div> : null}
    </div>
  );
}

interface LoadingStateProps {
  label?: string;
  rows?: number;
  className?: string;
}

export function LoadingState({
  label = "Memuat data workspace...",
  rows = 3,
  className,
}: LoadingStateProps) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuetext={label}
      className={cn(
        "flex flex-col gap-3 rounded-lg border border-border bg-card p-6",
        className
      )}
    >
      <div className="flex items-center gap-2.5 text-status-processing">
        <Aperture className="size-5" aria-hidden="true" />
        <p className="text-sm font-medium text-card-foreground">{label}</p>
      </div>
      <div className="flex flex-col gap-2 pt-1" aria-hidden="true">
        {Array.from({ length: rows }).map((_, idx) => (
          <div
            key={idx}
            className={cn(
              "h-3 rounded-xs bg-muted",
              idx === 0 ? "w-4/5" : idx === 1 ? "w-3/5" : "w-2/3"
            )}
          />
        ))}
      </div>
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  description: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

export function ErrorState({
  title = "Terjadi kesalahan saat memuat data",
  description,
  onRetry,
  retryLabel = "Coba Lagi",
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-start gap-4 rounded-lg border border-status-reject-border bg-card p-6",
        className
      )}
    >
      <div className="flex items-center gap-2.5 text-status-reject">
        <WarningCircle className="size-5" weight="bold" aria-hidden="true" />
        <h2 className="font-display text-base font-semibold text-card-foreground">
          {title}
        </h2>
      </div>
      <p className="max-w-[60ch] text-sm text-muted-foreground">{description}</p>
      {onRetry ? (
        <Button variant="outline" size="sm" onClick={onRetry}>
          <ArrowClockwise weight="bold" aria-hidden="true" />
          {retryLabel}
        </Button>
      ) : null}
    </div>
  );
}
