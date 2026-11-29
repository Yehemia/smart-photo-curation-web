import {
  clearAuthToken,
  getAuthToken,
  notifyUnauthorized,
} from "@/lib/auth-token";
import { env } from "@/lib/env";
import type { ApiErrorPayload, PaginatedResponse } from "@/types/api";

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: ApiErrorPayload;
  readonly retryAfter?: number;

  constructor(
    message: string,
    status: number,
    code = "API_ERROR",
    details?: ApiErrorPayload,
    retryAfter?: number
  ) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
    this.details = details;
    this.retryAfter = retryAfter;
  }
}

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, string | number | boolean | null | undefined>;
  headers?: Record<string, string>;
  auth?: boolean;
  signal?: AbortSignal;
}

function buildUrl(
  path: string,
  query?: Record<string, string | number | boolean | null | undefined>
): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${env.apiBaseUrl}${normalizedPath}`);

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === null || value === "") continue;
      url.searchParams.set(key, String(value));
    }
  }

  return url.toString();
}

function parseRetryAfter(headerValue: string | null): number | undefined {
  if (!headerValue) return undefined;
  const seconds = Number.parseInt(headerValue, 10);
  return Number.isFinite(seconds) && seconds > 0 ? seconds : undefined;
}

function extractErrorMessage(
  payload: ApiErrorPayload | null,
  status: number,
  retryAfter?: number
): string {
  if (status === 429) {
    if (retryAfter) {
      return `Terlalu banyak permintaan. Coba lagi dalam ${retryAfter} detik.`;
    }
    const detail = typeof payload?.detail === "string" ? payload.detail : "";
    const secondsMatch = detail.match(/(\d+)\s*seconds?/i);
    if (secondsMatch) {
      return `Terlalu banyak permintaan. Coba lagi dalam ${secondsMatch[1]} detik.`;
    }
    return "Terlalu banyak permintaan. Silakan tunggu beberapa saat lalu coba lagi.";
  }
  if (payload?.message) return payload.message;
  if (typeof payload?.detail === "string" && payload.detail.trim()) {
    return payload.detail;
  }
  if (Array.isArray(payload?.detail) && payload.detail.length > 0) {
    return payload.detail.map((entry) => entry.msg).join(", ");
  }
  if (status === 401) {
    return "Sesi autentikasi tidak valid atau telah berakhir. Silakan masuk kembali.";
  }
  if (status === 403) {
    return "Kamu tidak memiliki izin untuk mengakses sumber daya ini.";
  }
  if (status === 404) {
    return "Data yang diminta tidak ditemukan.";
  }
  if (status === 503) {
    return "Layanan pemrosesan latar belakang sedang tidak tersedia. Silakan coba lagi nanti.";
  }
  return `Permintaan ke server gagal dengan status ${status}.`;
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const {
    method = "GET",
    body,
    query,
    headers = {},
    auth = true,
    signal,
  } = options;

  const requestHeaders = new Headers(headers);
  requestHeaders.set("Accept", "application/json");

  if (body !== undefined && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json");
  }

  if (auth) {
    const token = getAuthToken();
    if (token) {
      requestHeaders.set("Authorization", `Bearer ${token}`);
    }
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiClientError("Permintaan dibatalkan.", 0, "ABORTED");
    }
    throw new ApiClientError(
      "Gagal terhubung ke server API. Periksa koneksi jaringan atau status backend.",
      0,
      "NETWORK_ERROR"
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  let payload: unknown = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    const errorPayload =
      payload && typeof payload === "object"
        ? (payload as ApiErrorPayload)
        : null;

    if (response.status === 401 && auth) {
      clearAuthToken();
      notifyUnauthorized();
    }

    const retryAfter = parseRetryAfter(response.headers.get("retry-after"));
    throw new ApiClientError(
      extractErrorMessage(errorPayload, response.status, retryAfter),
      response.status,
      errorPayload?.code || `HTTP_${response.status}`,
      errorPayload || undefined,
      retryAfter
    );
  }

  return payload as T;
}

export function normalizePaginatedResponse<T>(
  raw: PaginatedResponse<T> | T[],
  page = 1,
  pageSize = 24
): PaginatedResponse<T> {
  if (Array.isArray(raw)) {
    return {
      items: raw,
      total: raw.length,
      page,
      page_size: pageSize,
      has_next: false,
    };
  }

  const items = Array.isArray(raw.items) ? raw.items : [];
  const total = typeof raw.total === "number" ? raw.total : items.length;
  const currentPage = typeof raw.page === "number" ? raw.page : page;
  const currentSize =
    typeof raw.page_size === "number" ? raw.page_size : pageSize;
  const hasNext =
    typeof raw.has_next === "boolean"
      ? raw.has_next
      : currentPage * currentSize < total;

  return {
    items,
    total,
    page: currentPage,
    page_size: currentSize,
    has_next: hasNext,
  };
}
