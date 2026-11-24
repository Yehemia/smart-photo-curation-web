export interface ProjectProcessingCounts {
  uploading: number;
  queued: number;
  processing: number;
  completed: number;
  failed: number;
}

export interface ProjectCurationCounts {
  pending: number;
  keep: number;
  reject: number;
}

export interface Project {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  created_at: string;
  photo_count: number;
  processing_counts?: ProjectProcessingCounts;
  curation_counts?: ProjectCurationCounts;
}

export interface ProjectDetail extends Project {
  processing_counts: ProjectProcessingCounts;
  curation_counts: ProjectCurationCounts;
}

export interface CreateProjectPayload {
  name: string;
  description?: string | null;
}

export interface UpdateProjectPayload {
  name?: string;
  description?: string | null;
}
