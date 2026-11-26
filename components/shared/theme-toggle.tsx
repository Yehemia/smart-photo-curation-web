"use client";

import {
  useCallback,
  useId,
  useLayoutEffect,
  useSyncExternalStore,
  type MouseEvent,
} from "react";
import { flushSync } from "react-dom";
import { Moon, Sun } from "@phosphor-icons/react";
import { cn } from "cn";
import { motion } from "motion/react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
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

  const handleSelect = useCallback(
    (next: ThemePreference, event: MouseEvent<HTMLButtonElement>) => {
      if (next === theme) return;

      const commitTheme = () => {
        persistTheme(next);
        applyThemeToDocument(next);
        window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
      };

      type DocumentWithViewTransition = Document & {
        startViewTransition?: (updateCallback: () => void) => {
          ready: Promise<void>;
        };
      };

      const doc = document as DocumentWithViewTransition;
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (!doc.startViewTransition || reducedMotion) {
        commitTheme();
        return;
      }

      const rect = event.currentTarget.getBoundingClientRect();
      const hasBounds = rect.width > 0 && rect.height > 0;
      const x = hasBounds ? rect.left + rect.width / 2 : window.innerWidth / 2;
      const y = hasBounds ? rect.top + rect.height / 2 : window.innerHeight / 2;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      let transition: { ready: Promise<void> } | undefined;
      try {
        transition = doc.startViewTransition(() => {
          flushSync(() => {
            commitTheme();
          });
        });
      } catch {
        commitTheme();
        return;
      }

      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 520,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              pseudoElement: "::view-transition-new(root)",
            }
          );
        })
        .catch(() => {});
    },
    [theme]
  );

  return (
    <div
      role="group"
      aria-label="Pilihan tema tampilan"
      className={cn(
        "relative inline-grid grid-cols-2 items-center rounded-full border border-border bg-muted/90 p-0.5 shadow-xs sm:p-1",
        className
      )}
    >
      {THEME_OPTIONS.map(({ value, label, Icon }) => {
        const active = theme === value;
        const isSun = value === "light";

        return (
          <Tooltip key={value}>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={(event) => handleSelect(value, event)}
                aria-pressed={active}
                aria-label={`Tema ${label}`}
                className={cn(
                  "group relative z-10 inline-flex size-8 items-center justify-center rounded-full transition-colors after:absolute after:-inset-y-1.5 after:inset-x-0 after:content-[''] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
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
                      stiffness: 420,
                      damping: 30,
                      mass: 0.78,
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

                <motion.span
                  aria-hidden="true"
                  className="inline-flex items-center justify-center"
                  animate={{
                    rotate: active ? (isSun ? 22.5 : 0) : isSun ? -45 : -32,
                    scale: active ? 1.08 : 0.9,
                    opacity: active ? 1 : 0.65,
                  }}
                  whileHover={{
                    rotate: isSun ? (active ? 67.5 : 0) : active ? -14 : -10,
                    scale: 1.15,
                  }}
                  whileTap={{ scale: 0.88 }}
                  transition={{
                    type: "spring",
                    stiffness: 300,
                    damping: 19,
                  }}
                >
                  <Icon
                    className={cn(
                      "size-4 shrink-0 transition-colors duration-200",
                      active && value === "dark" && "text-accent",
                      active && value === "light" && "text-highlight"
                    )}
                    weight={active ? "fill" : "regular"}
                  />
                </motion.span>
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom" sideOffset={6}>
              Mode {label}
            </TooltipContent>
          </Tooltip>
        );
      })}
    </div>
  );
}
