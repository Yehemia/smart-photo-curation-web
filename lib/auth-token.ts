export const AUTH_TOKEN_STORAGE_KEY = "spca-access-token";

let memoryToken: string | null = null;
const unauthorizedListeners = new Set<() => void>();

export function getAuthToken(): string | null {
  if (typeof window === "undefined") {
    return memoryToken;
  }

  try {
    const stored = window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
    if (stored) {
      memoryToken = stored;
      return stored;
    }
  } catch {
    return memoryToken;
  }

  return memoryToken;
}

export function setAuthToken(token: string): void {
  memoryToken = token;
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
  } catch {
    // Keep token in memory if browser storage is blocked.
  }
}

export function clearAuthToken(): void {
  memoryToken = null;
  if (typeof window === "undefined") return;

  try {
    window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage errors when clearing token.
  }
}

export function subscribeUnauthorized(listener: () => void): () => void {
  unauthorizedListeners.add(listener);
  return () => {
    unauthorizedListeners.delete(listener);
  };
}

export function notifyUnauthorized(): void {
  for (const listener of unauthorizedListeners) {
    listener();
  }
}
