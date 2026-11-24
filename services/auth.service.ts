import { apiRequest } from "@/lib/api-client";
import { clearAuthToken, setAuthToken } from "@/lib/auth-token";
import { env } from "@/lib/env";
import { demoAdapter } from "@/services/demo-adapter";
import type {
  AuthTokenResponse,
  LoginPayload,
  RegisterPayload,
  User,
} from "@/types/auth";

export const authService = {
  async register(payload: RegisterPayload): Promise<AuthTokenResponse> {
    if (env.isDemoMode) {
      return demoAdapter.register(payload);
    }

    const result = await apiRequest<AuthTokenResponse>("/auth/register", {
      method: "POST",
      body: payload,
      auth: false,
    });

    if (result.access_token) {
      setAuthToken(result.access_token);
    }

    return result;
  },

  async login(payload: LoginPayload): Promise<AuthTokenResponse> {
    if (env.isDemoMode) {
      return demoAdapter.login(payload);
    }

    const result = await apiRequest<AuthTokenResponse>("/auth/login", {
      method: "POST",
      body: payload,
      auth: false,
    });

    if (result.access_token) {
      setAuthToken(result.access_token);
    }

    return result;
  },

  async getMe(signal?: AbortSignal): Promise<User> {
    if (env.isDemoMode) {
      return demoAdapter.getMe();
    }

    return apiRequest<User>("/auth/me", {
      method: "GET",
      signal,
    });
  },

  logout(): void {
    if (env.isDemoMode) {
      demoAdapter.logout();
      return;
    }

    clearAuthToken();
  },
};
