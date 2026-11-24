import type { PaginationParams } from "@/types/api";
import type {
  CurationStatus,
  ExpressionLabel,
  ProcessingStatus,
} from "@/types/curation";

export interface NormalizedBoundingBox {
  bbox_x: number;
  bbox_y: number;
  bbox_width: number;
  bbox_height: number;
}

export interface FacePrediction {
  id: string;
  face_id: string;
  predicted_label: ExpressionLabel;
  confidence: number;
  probabilities: Record<ExpressionLabel, number>;
  classifier_version: string;
  created_at: string;
}

export interface FaceDetection extends NormalizedBoundingBox {
  id: string;
  photo_id: string;
  detection_confidence: number;
  detector_version: string;
  prediction: FacePrediction | null;
}

export interface ProcessingJob {
  id: string;
  photo_id: string;
  task_id: string | null;
  status: ProcessingStatus;
  attempts: number;
  error_message: string | null;
  created_at: string;
  completed_at: string | null;
}

export interface Photo {
  id: string;
  project_id: string;
  filename: string;
  mime_type: string;
  file_size: number;
  width: number;
  height: number;
  thumbnail_url: string | null;
  original_url?: string | null;
  processing_status: ProcessingStatus;
  curation_status: CurationStatus;
  face_count: number;
  primary_expression?: ExpressionLabel | null;
  primary_confidence?: number | null;
  created_at: string;
}

export interface PhotoDetail extends Photo {
  original_url: string | null;
  faces: FaceDetection[];
  latest_job: ProcessingJob | null;
}

export type FacePresenceFilter = "all" | "with_faces" | "no_faces";

export interface PhotoFilterParams extends PaginationParams {
  projectId?: string;
  expression?: ExpressionLabel;
  curationStatus?: CurationStatus;
  processingStatus?: ProcessingStatus;
  hasFace?: FacePresenceFilter;
}

export interface UploadFileMetadata {
  filename: string;
  mime_type: string;
  file_size: number;
}

export interface PresignedUploadItem {
  photo_id: string;
  object_key: string;
  upload_url: string;
  filename: string;
  expires_in?: number;
}

export interface BatchUploadUrlResponse {
  items: PresignedUploadItem[];
}

export interface ConfirmUploadPayload {
  photo_ids: string[];
}

export interface ConfirmUploadResponse {
  confirmed_photo_ids: string[];
  queued_count: number;
  failed_photo_ids?: string[];
}

export interface UpdateCurationPayload {
  curation_status: CurationStatus;
}
