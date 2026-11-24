import { apiRequest, normalizePaginatedResponse } from "@/lib/api-client";
import { env } from "@/lib/env";
import { demoAdapter } from "@/services/demo-adapter";
import type { PaginatedResponse, PaginationParams } from "@/types/api";
import type { ExportDownloadResponse, ExportJob } from "@/types/export";

export const exportsService = {
  async listExports(
    params?: { projectId?: string } & PaginationParams,
    signal?: AbortSignal
  ): Promise<PaginatedResponse<ExportJob>> {
    if (env.isDemoMode) {
      return demoAdapter.listExports(params);
    }

    const raw = await apiRequest<PaginatedResponse<ExportJob> | ExportJob[]>(
      "/exports",
      {
        method: "GET",
        query: {
          project_id: params?.projectId,
          page: params?.page,
          page_size: params?.pageSize,
        },
        signal,
      }
    );

    return normalizePaginatedResponse(raw, params?.page, params?.pageSize);
  },

  async createExport(projectId: string): Promise<ExportJob> {
    if (env.isDemoMode) {
      return demoAdapter.createExport(projectId);
    }

    return apiRequest<ExportJob>(
      `/projects/${encodeURIComponent(projectId)}/exports`,
      {
        method: "POST",
      }
    );
  },

  async getExportStatus(
    exportId: string,
    signal?: AbortSignal
  ): Promise<ExportJob> {
    if (env.isDemoMode) {
      return demoAdapter.getExportStatus(exportId);
    }

    return apiRequest<ExportJob>(`/exports/${encodeURIComponent(exportId)}`, {
      method: "GET",
      signal,
    });
  },

  async getExportDownloadUrl(
    exportId: string
  ): Promise<ExportDownloadResponse> {
    if (env.isDemoMode) {
      return demoAdapter.getExportDownloadUrl(exportId);
    }

    return apiRequest<ExportDownloadResponse>(
      `/exports/${encodeURIComponent(exportId)}/download`,
      {
        method: "GET",
      }
    );
  },
};
