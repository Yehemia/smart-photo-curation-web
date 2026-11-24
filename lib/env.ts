import type { DataMode } from "@/types/api";

const DEFAULT_API_BASE_URL = "http://localhost:8000/api/v1";

function resolveDataMode(raw: string | undefined): DataMode {
  return raw === "demo" ? "demo" : "api";
}

export const env = {
  get apiBaseUrl(): string {
    return (
      process.env.NEXT_PUBLIC_API_BASE_URL || DEFAULT_API_BASE_URL
    ).replace(/\/+$/, "");
  },
  get dataMode(): DataMode {
    return resolveDataMode(process.env.NEXT_PUBLIC_DATA_MODE);
  },
  get isDemoMode(): boolean {
    return this.dataMode === "demo";
  },
};
