import type { ReactNode } from "react";
import { Eye, EyeSlash, WarningCircle } from "@phosphor-icons/react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";

export function AuthErrorBanner({ message }: { message?: string }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-lg border border-status-reject-border bg-status-reject-surface p-3 text-sm text-status-reject"
    >
      <WarningCircle
        className="mt-0.5 size-4 shrink-0"
        weight="bold"
        aria-hidden="true"
      />
      <span>{message}</span>
    </div>
  );
}

export function AuthFieldError({
  id,
  message,
}: {
  id: string;
  message?: string;
}) {
  if (!message) return null;

  return (
    <p
      id={id}
      role="alert"
      className="flex items-center gap-1.5 text-xs text-status-reject"
    >
      <WarningCircle
        className="size-3.5 shrink-0"
        weight="bold"
        aria-hidden="true"
      />
      <span>{message}</span>
    </p>
  );
}

export function AuthInputIconField({
  icon,
  children,
  trailingAction,
}: {
  icon: ReactNode;
  children: ReactNode;
  trailingAction?: ReactNode;
}) {
  return (
    <div className="group/field relative flex items-center">
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute left-3.5 flex items-center text-muted-foreground transition-colors duration-200 group-focus-within/field:text-accent"
        )}
      >
        {icon}
      </span>
      {children}
      {trailingAction}
    </div>
  );
}

export function AuthPasswordVisibilityToggle({
  visible,
  onToggle,
}: {
  visible: boolean;
  onToggle: () => void;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      shape="pill"
      size="icon-sm"
      onClick={onToggle}
      aria-pressed={visible}
      aria-label={visible ? "Sembunyikan password" : "Tampilkan password"}
      className="absolute right-1.5 min-h-9 min-w-9 text-muted-foreground hover:text-foreground"
    >
      {visible ? (
        <EyeSlash className="size-4" aria-hidden="true" />
      ) : (
        <Eye className="size-4" aria-hidden="true" />
      )}
    </Button>
  );
}
