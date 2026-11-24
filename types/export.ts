export type ExportStatus = "queued" | "processing" | "completed" | "failed";

export interface ExportJob {
  id: string;
  project_id: string;
  project_name?: string;
  status: ExportStatus;
  photo_count?: number;
  error_message?: string | null;
  created_at: string;
  completed_at: string | null;
}

export interface ExportDownloadResponse {
  download_url: string;
  expires_at: string;
}
