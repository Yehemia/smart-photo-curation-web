export type DataMode = "api" | "demo";

export interface ApiErrorPayload {
  detail?: string | Array<{ loc?: Array<string | number>; msg: string }>;
  message?: string;
  code?: string;
  errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  has_next: boolean;
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
}
