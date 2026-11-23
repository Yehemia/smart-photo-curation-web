"use client";

import { useCallback, useLayoutEffect, useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "@phosphor-icons/react";
import { cn } from "cn";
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
  { value: "system", label: "System", Icon: Monitor },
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

function subscribeOsDark(onStoreChange: () => void) {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

function getOsDarkSnapshot(): boolean {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function getOsDarkServerSnapshot(): boolean {
  return true;
}

export function ThemeToggle({ className }: { className?: string }) {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot
  );
  const osPrefersDark = useSyncExternalStore(
    subscribeOsDark,
    getOsDarkSnapshot,
    getOsDarkServerSnapshot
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
        "inline-flex flex-wrap items-center gap-1 rounded-md border border-input bg-muted p-1",
        className
      )}
    >
      {THEME_OPTIONS.map(({ value, label, Icon }) => {
        const active = theme === value;
        const accessibleLabel =
          value === "system"
            ? `System (saat ini ${osPrefersDark ? "Dark" : "Light"})`
            : `Tema ${label}`;

        return (
          <button
            key={value}
            type="button"
            onClick={() => handleSelect(value)}
            aria-pressed={active}
            aria-label={accessibleLabel}
            className={cn(
              "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-sm px-3 py-1.5 text-sm font-medium transition-colors sm:min-h-9",
              active
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            )}
          >
            <Icon
              className="size-4 shrink-0"
              weight={active ? "bold" : "regular"}
              aria-hidden="true"
            />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
