"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  AUTH_TOKEN_STORAGE_KEY,
  clearAuthToken,
  getAuthToken,
  subscribeUnauthorized,
} from "@/lib/auth-token";
import { authService } from "@/services/auth.service";
import type { LoginPayload, RegisterPayload, User } from "@/types/auth";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

interface AuthContextValue {
  user: User | null;
  status: AuthStatus;
  login: (payload: LoginPayload) => Promise<User>;
  register: (payload: RegisterPayload) => Promise<User>;
  logout: () => void;
  refreshSession: () => Promise<User | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");

  const refreshSession = useCallback(async (signal?: AbortSignal) => {
    const token = getAuthToken();
    if (!token) {
      setUser(null);
      setStatus("unauthenticated");
      return null;
    }

    try {
      const me = await authService.getMe(signal);
      setUser(me);
      setStatus("authenticated");
      return me;
    } catch {
      if (signal?.aborted) return null;
      clearAuthToken();
      setUser(null);
      setStatus("unauthenticated");
      return null;
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      void refreshSession(controller.signal);
    }, 0);

    const unsubscribe = subscribeUnauthorized(() => {
      setUser(null);
      setStatus("unauthenticated");
    });

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== null && event.key !== AUTH_TOKEN_STORAGE_KEY) return;
      void refreshSession();
    };

    window.addEventListener("storage", handleStorage);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
      unsubscribe();
      window.removeEventListener("storage", handleStorage);
    };
  }, [refreshSession]);

  const login = useCallback(async (payload: LoginPayload) => {
    const response = await authService.login(payload);
    const resolvedUser = response.user ?? (await authService.getMe());
    setUser(resolvedUser);
    setStatus("authenticated");
    return resolvedUser;
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const response = await authService.register(payload);
    const resolvedUser = response.user ?? (await authService.getMe());
    setUser(resolvedUser);
    setStatus("authenticated");
    return resolvedUser;
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
    setStatus("unauthenticated");
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      status,
      login,
      register,
      logout,
      refreshSession: () => refreshSession(),
    }),
    [user, status, login, register, logout, refreshSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }
  return ctx;
}
