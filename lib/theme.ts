import type { ThemePreference } from "@/types/curation";

export const THEME_STORAGE_KEY = "spca-theme";
export const DEFAULT_THEME: ThemePreference = "dark";

export function isThemePreference(value: string | null): value is ThemePreference {
  return value === "dark" || value === "light" || value === "system";
}

export function getColorSchemeMetaContent(theme: ThemePreference): string {
  if (theme === "system") return "light dark";
  return theme;
}

export function applyThemeToDocument(theme: ThemePreference): void {
  if (typeof document === "undefined") return;

  document.documentElement.setAttribute("data-theme", theme);

  const meta = document.querySelector<HTMLMetaElement>(
    'meta[name="color-scheme"]'
  );
  if (meta) {
    meta.content = getColorSchemeMetaContent(theme);
  }
}

export function readStoredTheme(): ThemePreference {
  if (typeof window === "undefined") return DEFAULT_THEME;
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isThemePreference(raw) ? raw : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

export function persistTheme(theme: ThemePreference): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage may be blocked in restricted browser modes; theme still applies in DOM.
  }
}

export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");var v=(t==="dark"||t==="light"||t==="system")?t:"${DEFAULT_THEME}";document.documentElement.setAttribute("data-theme",v);var m=document.querySelector('meta[name="color-scheme"]');if(m)m.content=v==="system"?"light dark":v;}catch(e){}})();`;
