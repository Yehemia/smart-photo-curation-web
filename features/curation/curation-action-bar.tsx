"use client";

import { CheckCircle, Clock, XCircle } from "@phosphor-icons/react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import type { CurationStatus } from "@/types/curation";

interface CurationActionBarProps {
  status: CurationStatus;
  onChange: (nextStatus: CurationStatus) => void;
  disabled?: boolean;
  variant?: "compact" | "full";
  className?: string;
}

const ACTIONS: ReadonlyArray<{
  value: CurationStatus;
  label: string;
  shortcut: string;
  Icon: typeof CheckCircle;
  activeClass: string;
}> = [
  {
    value: "keep",
    label: "Keep",
    shortcut: "K",
    Icon: CheckCircle,
    activeClass:
      "border-status-keep-border bg-status-keep-surface text-status-keep hover:bg-status-keep-surface",
  },
  {
    value: "reject",
    label: "Reject",
    shortcut: "R",
    Icon: XCircle,
    activeClass:
      "border-status-reject-border bg-status-reject-surface text-status-reject hover:bg-status-reject-surface",
  },
  {
    value: "pending",
    label: "Pending",
    shortcut: "P",
    Icon: Clock,
    activeClass:
      "border-status-pending-border bg-status-pending-surface text-status-pending hover:bg-status-pending-surface",
  },
];

export function CurationActionBar({
  status,
  onChange,
  disabled = false,
  variant = "compact",
  className,
}: CurationActionBarProps) {
  const isCompact = variant === "compact";

  return (
    <div
      role="group"
      aria-label="Status kurasi foto"
      className={cn(
        isCompact
          ? "grid w-full grid-cols-3 gap-1.5"
          : "grid w-full grid-cols-3 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center",
        className
      )}
    >
      {ACTIONS.map(({ value, label, shortcut, Icon, activeClass }) => {
        const isActive = status === value;
        return (
          <Button
            key={value}
            type="button"
            variant="outline"
            size={isCompact ? "sm" : "default"}
            disabled={disabled}
            aria-pressed={isActive}
            onClick={() => onChange(value)}
            className={cn(
              isCompact
                ? "min-h-11 w-full justify-center gap-1 px-1.5 text-xs sm:min-h-9 sm:px-2"
                : "min-h-11 px-2.5 text-xs sm:min-h-10 sm:px-4 sm:text-sm",
              isActive && activeClass
            )}
          >
            <Icon
              weight={isActive ? "fill" : "bold"}
              className="size-3.5 shrink-0 sm:size-4"
              aria-hidden="true"
            />
            <span>
              {label}
              {!isCompact ? (
                <span className="hidden sm:inline">{` (${shortcut})`}</span>
              ) : null}
            </span>
          </Button>
        );
      })}
    </div>
  );
}
