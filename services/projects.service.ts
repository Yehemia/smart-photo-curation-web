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

interface BackendProjectStats {
  total_photos?: number;
  uploading?: number;
  queued?: number;
  processing?: number;
  completed?: number;
  failed?: number;
  pending?: number;
  keep?: number;
  reject?: number;
}

interface BackendProjectRaw {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  created_at: string;
  stats?: BackendProjectStats;
  photo_count?: number;
  processing_counts?: ProjectDetail["processing_counts"];
  curation_counts?: ProjectDetail["curation_counts"];
}

function normalizeProject(raw: BackendProjectRaw): ProjectDetail {
  const stats = raw.stats;
  const processing_counts = raw.processing_counts ?? {
    uploading: stats?.uploading ?? 0,
    queued: stats?.queued ?? 0,
    processing: stats?.processing ?? 0,
    completed: stats?.completed ?? 0,
    failed: stats?.failed ?? 0,
  };
  const curation_counts = raw.curation_counts ?? {
    pending: stats?.pending ?? 0,
    keep: stats?.keep ?? 0,
    reject: stats?.reject ?? 0,
  };
  const photo_count =
    typeof raw.photo_count === "number"
      ? raw.photo_count
      : (stats?.total_photos ?? 0);

  return {
    id: raw.id,
    user_id: raw.user_id,
    name: raw.name,
    description: raw.description,
    created_at: raw.created_at,
    photo_count,
    processing_counts,
    curation_counts,
  };
}

export const projectsService = {
  async listProjects(
    params?: PaginationParams,
    signal?: AbortSignal
  ): Promise<PaginatedResponse<Project>> {
    if (env.isDemoMode) {
      return demoAdapter.listProjects(params);
    }

    const raw = await apiRequest<
      PaginatedResponse<BackendProjectRaw> | BackendProjectRaw[]
    >("/projects", {
      method: "GET",
      query: {
        page: params?.page,
        page_size: params?.pageSize,
      },
      signal,
    });

    const paginated = normalizePaginatedResponse(
      raw,
      params?.page,
      params?.pageSize
    );
    return {
      ...paginated,
      items: paginated.items.map(normalizeProject),
    };
  },

  async createProject(payload: CreateProjectPayload): Promise<Project> {
    if (env.isDemoMode) {
      return demoAdapter.createProject(payload);
    }

    const raw = await apiRequest<BackendProjectRaw>("/projects", {
      method: "POST",
      body: payload,
    });
    return normalizeProject(raw);
  },

  async getProject(
    projectId: string,
    signal?: AbortSignal
  ): Promise<ProjectDetail> {
    if (env.isDemoMode) {
      return demoAdapter.getProject(projectId);
    }

    const raw = await apiRequest<BackendProjectRaw>(
      `/projects/${encodeURIComponent(projectId)}`,
      {
        method: "GET",
        signal,
      }
    );
    return normalizeProject(raw);
  },

  async updateProject(
    projectId: string,
    payload: UpdateProjectPayload
  ): Promise<Project> {
    if (env.isDemoMode) {
      return demoAdapter.updateProject(projectId, payload);
    }

    const raw = await apiRequest<BackendProjectRaw>(
      `/projects/${encodeURIComponent(projectId)}`,
      {
        method: "PATCH",
        body: payload,
      }
    );
    return normalizeProject(raw);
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
