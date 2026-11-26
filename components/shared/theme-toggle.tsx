"use client";

import {
  useCallback,
  useId,
  useLayoutEffect,
  useSyncExternalStore,
} from "react";
import { Moon, Sun } from "@phosphor-icons/react";
import { cn } from "cn";
import { motion } from "motion/react";
import {
  applyThemeToDocument,
  DEFAULT_THEME,
  persistTheme,
  readStoredTheme,
  THEME_STORAGE_KEY,
} from "@/lib/theme";
import type { ThemePreference } from "@/types/curation";

const THEME_CHANGE_EVENT = "spca-theme-change";

const THEME_OPTIONS: ReadonlyArray<{
  value: ThemePreference;
  label: string;
  Icon: typeof Moon;
}> = [
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "light", label: "Light", Icon: Sun },
];

function subscribeTheme(onStoreChange: () => void) {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === THEME_STORAGE_KEY) {
      onStoreChange();
    }
  };
  window.addEventListener("storage", handleStorage);
  window.addEventListener(THEME_CHANGE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(THEME_CHANGE_EVENT, onStoreChange);
  };
}

function getThemeSnapshot(): ThemePreference {
  return readStoredTheme();
}

function getThemeServerSnapshot(): ThemePreference {
  return DEFAULT_THEME;
}

export function ThemeToggle({ className }: { className?: string }) {
  const thumbId = useId();
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot
  );

  // Re-apply theme attribute on client mount/StrictMode remount without calling setState.
  useLayoutEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  const handleSelect = useCallback((next: ThemePreference) => {
    persistTheme(next);
    applyThemeToDocument(next);
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  }, []);

  return (
    <div
      role="group"
      aria-label="Pilihan tema tampilan"
      className={cn(
        "relative inline-grid grid-cols-2 items-center rounded-full border border-border bg-muted/90 p-1 shadow-xs",
        className
      )}
    >
      {THEME_OPTIONS.map(({ value, label, Icon }) => {
        const active = theme === value;

        return (
          <button
            key={value}
            type="button"
            onClick={() => handleSelect(value)}
            aria-pressed={active}
            aria-label={`Tema ${label}`}
            className={cn(
              "relative z-10 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:min-h-8 sm:text-[13px]",
              active
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {active ? (
              <motion.span
                layoutId={`spca-theme-thumb-${thumbId}`}
                transition={{
                  type: "spring",
                  stiffness: 460,
                  damping: 34,
                  mass: 0.8,
                }}
                aria-hidden="true"
                className={cn(
                  "absolute inset-0 -z-10 rounded-full ring-1 ring-border",
                  value === "dark"
                    ? "bg-secondary shadow-[0_1px_2px_rgba(0,0,0,0.28)]"
                    : "bg-card shadow-xs"
                )}
              />
            ) : null}

            <Icon
              className={cn(
                "size-3.5 shrink-0 transition-transform duration-200",
                active && value === "dark" && "text-accent",
                active && value === "light" && "text-highlight",
                !active && "opacity-80"
              )}
              weight={active ? "fill" : "regular"}
              aria-hidden="true"
            />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
