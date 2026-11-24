import { apiRequest, normalizePaginatedResponse } from "@/lib/api-client";
import { env } from "@/lib/env";
import { demoAdapter } from "@/services/demo-adapter";
import type { PaginatedResponse, PaginationParams } from "@/types/api";
import type {
  CreateProjectPayload,
  Project,
  ProjectDetail,
  UpdateProjectPayload,
} from "@/types/project";

export const projectsService = {
  async listProjects(
    params?: PaginationParams,
    signal?: AbortSignal
  ): Promise<PaginatedResponse<Project>> {
    if (env.isDemoMode) {
      return demoAdapter.listProjects(params);
    }

    const raw = await apiRequest<PaginatedResponse<Project> | Project[]>(
      "/projects",
      {
        method: "GET",
        query: {
          page: params?.page,
          page_size: params?.pageSize,
        },
        signal,
      }
    );

    return normalizePaginatedResponse(raw, params?.page, params?.pageSize);
  },

  async createProject(payload: CreateProjectPayload): Promise<Project> {
    if (env.isDemoMode) {
      return demoAdapter.createProject(payload);
    }

    return apiRequest<Project>("/projects", {
      method: "POST",
      body: payload,
    });
  },

  async getProject(
    projectId: string,
    signal?: AbortSignal
  ): Promise<ProjectDetail> {
    if (env.isDemoMode) {
      return demoAdapter.getProject(projectId);
    }

    return apiRequest<ProjectDetail>(
      `/projects/${encodeURIComponent(projectId)}`,
      {
        method: "GET",
        signal,
      }
    );
  },

  async updateProject(
    projectId: string,
    payload: UpdateProjectPayload
  ): Promise<Project> {
    if (env.isDemoMode) {
      return demoAdapter.updateProject(projectId, payload);
    }

    return apiRequest<Project>(
      `/projects/${encodeURIComponent(projectId)}`,
      {
        method: "PATCH",
        body: payload,
      }
    );
  },

  async deleteProject(projectId: string): Promise<void> {
    if (env.isDemoMode) {
      return demoAdapter.deleteProject(projectId);
    }

    await apiRequest<void>(`/projects/${encodeURIComponent(projectId)}`, {
      method: "DELETE",
    });
  },
};
