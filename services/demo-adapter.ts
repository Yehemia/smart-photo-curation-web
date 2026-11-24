import { ApiClientError } from "@/lib/api-client";
import {
  clearAuthToken,
  getAuthToken,
  setAuthToken,
} from "@/lib/auth-token";
import type { PaginatedResponse, PaginationParams } from "@/types/api";
import type {
  AuthTokenResponse,
  LoginPayload,
  RegisterPayload,
  User,
} from "@/types/auth";
import type { CurationStatus, ExpressionLabel } from "@/types/curation";
import type { ExportDownloadResponse, ExportJob } from "@/types/export";
import type {
  BatchUploadUrlResponse,
  ConfirmUploadPayload,
  ConfirmUploadResponse,
  FaceDetection,
  Photo,
  PhotoDetail,
  PhotoFilterParams,
  ProcessingJob,
  UploadFileMetadata,
} from "@/types/photo";
import type {
  CreateProjectPayload,
  Project,
  ProjectCurationCounts,
  ProjectDetail,
  ProjectProcessingCounts,
  UpdateProjectPayload,
} from "@/types/project";

const DEMO_STORE_KEY = "spca-demo-store-v1";
const DEMO_TOKEN_PREFIX = "spca-demo-jwt.";

interface DemoProjectRecord {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  created_at: string;
}

interface DemoPhotoRecord {
  id: string;
  project_id: string;
  filename: string;
  mime_type: string;
  file_size: number;
  width: number;
  height: number;
  thumbnail_url: string | null;
  original_url: string | null;
  processing_status: Photo["processing_status"];
  curation_status: CurationStatus;
  faces: FaceDetection[];
  latest_job: ProcessingJob | null;
  created_at: string;
}

interface DemoStoreState {
  user: User;
  projects: DemoProjectRecord[];
  photos: DemoPhotoRecord[];
  exports: ExportJob[];
}

let memoryStore: DemoStoreState | null = null;

function createDemoPlaceholderSvg(label: string, accentHex: string): string {
  const safeLabel = label.replace(/[<>&"']/g, "");
  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">`,
    `<rect width="800" height="600" fill="#0D171B"/>`,
    `<rect x="28" y="28" width="744" height="544" fill="none" stroke="#1E3A3F" stroke-width="2"/>`,
    `<path d="M56 96 V56 H96 M704 56 H744 V96 M56 504 V544 H96 M704 544 H744 V504" fill="none" stroke="${accentHex}" stroke-width="3"/>`,
    `<rect x="260" y="150" width="280" height="240" fill="#111F24" stroke="#2E6F73" stroke-width="2"/>`,
    `<text x="400" y="266" fill="#EADCC8" font-family="monospace" font-size="18" text-anchor="middle">[DEMO SAMPLE]</text>`,
    `<text x="400" y="296" fill="#A3B6B8" font-family="monospace" font-size="14" text-anchor="middle">${safeLabel}</text>`,
    `</svg>`,
  ].join("");
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function makeProbabilities(
  primary: ExpressionLabel,
  confidence: number
): Record<ExpressionLabel, number> {
  const remainder = Number(((1 - confidence) / 6).toFixed(4));
  return {
    angry: primary === "angry" ? confidence : remainder,
    disgust: primary === "disgust" ? confidence : remainder,
    fear: primary === "fear" ? confidence : remainder,
    happy: primary === "happy" ? confidence : remainder,
    sad: primary === "sad" ? confidence : remainder,
    surprise: primary === "surprise" ? confidence : remainder,
    neutral: primary === "neutral" ? confidence : remainder,
  };
}

function createSeedState(): DemoStoreState {
  const userId = "demo-user-001";
  const now = new Date("2026-11-24T09:00:00.000Z").toISOString();
  const project1Id = "demo-proj-wisuda";
  const project2Id = "demo-proj-seminar";

  const makeFace = (
    id: string,
    photoId: string,
    label: ExpressionLabel,
    confidence: number,
    bbox: [number, number, number, number]
  ): FaceDetection => ({
    id,
    photo_id: photoId,
    bbox_x: bbox[0],
    bbox_y: bbox[1],
    bbox_width: bbox[2],
    bbox_height: bbox[3],
    detection_confidence: 0.96,
    detector_version: "face-detector-v1.0.0",
    prediction: {
      id: `pred-${id}`,
      face_id: id,
      predicted_label: label,
      confidence,
      probabilities: makeProbabilities(label, confidence),
      classifier_version: "expression-classifier-v1.0.0",
      created_at: now,
    },
  });

  const photos: DemoPhotoRecord[] = [
    {
      id: "demo-photo-001",
      project_id: project1Id,
      filename: "SAMPLE_WISUDA_001.JPG",
      mime_type: "image/jpeg",
      file_size: 4_280_000,
      width: 6000,
      height: 4000,
      thumbnail_url: createDemoPlaceholderSvg("SAMPLE_WISUDA_001.JPG", "#7FB3B8"),
      original_url: createDemoPlaceholderSvg("SAMPLE_WISUDA_001.JPG", "#7FB3B8"),
      processing_status: "completed",
      curation_status: "keep",
      faces: [
        makeFace("face-001", "demo-photo-001", "happy", 0.94, [0.33, 0.25, 0.34, 0.4]),
      ],
      latest_job: {
        id: "job-001",
        photo_id: "demo-photo-001",
        task_id: "celery-demo-001",
        status: "completed",
        attempts: 1,
        error_message: null,
        created_at: now,
        completed_at: now,
      },
      created_at: now,
    },
    {
      id: "demo-photo-002",
      project_id: project1Id,
      filename: "SAMPLE_WISUDA_002.JPG",
      mime_type: "image/jpeg",
      file_size: 3_920_000,
      width: 6000,
      height: 4000,
      thumbnail_url: createDemoPlaceholderSvg("SAMPLE_WISUDA_002.JPG", "#C6601F"),
      original_url: createDemoPlaceholderSvg("SAMPLE_WISUDA_002.JPG", "#C6601F"),
      processing_status: "completed",
      curation_status: "pending",
      faces: [
        makeFace("face-002a", "demo-photo-002", "surprise", 0.87, [0.22, 0.26, 0.24, 0.36]),
        makeFace("face-002b", "demo-photo-002", "happy", 0.91, [0.54, 0.24, 0.24, 0.38]),
      ],
      latest_job: {
        id: "job-002",
        photo_id: "demo-photo-002",
        task_id: "celery-demo-002",
        status: "completed",
        attempts: 1,
        error_message: null,
        created_at: now,
        completed_at: now,
      },
      created_at: now,
    },
    {
      id: "demo-photo-003",
      project_id: project1Id,
      filename: "SAMPLE_WISUDA_003.JPG",
      mime_type: "image/jpeg",
      file_size: 3_510_000,
      width: 6000,
      height: 4000,
      thumbnail_url: createDemoPlaceholderSvg("SAMPLE_WISUDA_003.JPG", "#7FB3B8"),
      original_url: createDemoPlaceholderSvg("SAMPLE_WISUDA_003.JPG", "#7FB3B8"),
      processing_status: "completed",
      curation_status: "reject",
      faces: [],
      latest_job: {
        id: "job-003",
        photo_id: "demo-photo-003",
        task_id: "celery-demo-003",
        status: "completed",
        attempts: 1,
        error_message: null,
        created_at: now,
        completed_at: now,
      },
      created_at: now,
    },
    {
      id: "demo-photo-004",
      project_id: project2Id,
      filename: "SAMPLE_SEMINAR_001.WEBP",
      mime_type: "image/webp",
      file_size: 2_140_000,
      width: 4000,
      height: 3000,
      thumbnail_url: createDemoPlaceholderSvg("SAMPLE_SEMINAR_001.WEBP", "#7FB3B8"),
      original_url: createDemoPlaceholderSvg("SAMPLE_SEMINAR_001.WEBP", "#7FB3B8"),
      processing_status: "completed",
      curation_status: "pending",
      faces: [
        makeFace("face-004", "demo-photo-004", "neutral", 0.89, [0.34, 0.24, 0.32, 0.42]),
      ],
      latest_job: {
        id: "job-004",
        photo_id: "demo-photo-004",
        task_id: "celery-demo-004",
        status: "completed",
        attempts: 1,
        error_message: null,
        created_at: now,
        completed_at: now,
      },
      created_at: now,
    },
  ];

  return {
    user: {
      id: userId,
      email: "photographer@demo.local",
      created_at: now,
    },
    projects: [
      {
        id: project1Id,
        user_id: userId,
        name: "[Demo] Sesi Wisuda Sample",
        description: "Data simulasi lokal untuk menguji alur kurasi dan export.",
        created_at: now,
      },
      {
        id: project2Id,
        user_id: userId,
        name: "[Demo] Dokumentasi Seminar Sample",
        description: "Contoh project kedua untuk menguji filter lintas project.",
        created_at: now,
      },
    ],
    photos,
    exports: [
      {
        id: "demo-export-001",
        project_id: project1Id,
        project_name: "[Demo] Sesi Wisuda Sample",
        status: "completed",
        photo_count: 1,
        error_message: null,
        created_at: now,
        completed_at: now,
      },
    ],
  };
}

function loadStore(): DemoStoreState {
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(DEMO_STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DemoStoreState;
        memoryStore = parsed;
        return parsed;
      }
    } catch {
      // Fall through to in-memory seed store.
    }
  }

  if (!memoryStore) {
    memoryStore = createSeedState();
    saveStore(memoryStore);
  }
  return memoryStore;
}

function saveStore(state: DemoStoreState): void {
  memoryStore = state;
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DEMO_STORE_KEY, JSON.stringify(state));
  } catch {
    // Keep updates in memory when storage is unavailable.
  }
}

function requireDemoAuth(): User {
  const token = getAuthToken();
  if (!token) {
    throw new ApiClientError(
      "Sesi autentikasi tidak ditemukan. Silakan masuk terlebih dahulu.",
      401,
      "UNAUTHORIZED"
    );
  }
  return loadStore().user;
}

function computeCounts(photos: DemoPhotoRecord[]): {
  processing_counts: ProjectProcessingCounts;
  curation_counts: ProjectCurationCounts;
} {
  const processing_counts: ProjectProcessingCounts = {
    uploading: 0,
    queued: 0,
    processing: 0,
    completed: 0,
    failed: 0,
  };
  const curation_counts: ProjectCurationCounts = {
    pending: 0,
    keep: 0,
    reject: 0,
  };

  for (const photo of photos) {
    processing_counts[photo.processing_status] += 1;
    curation_counts[photo.curation_status] += 1;
  }

  return { processing_counts, curation_counts };
}

function toProjectDetail(
  record: DemoProjectRecord,
  allPhotos: DemoPhotoRecord[]
): ProjectDetail {
  const projectPhotos = allPhotos.filter((p) => p.project_id === record.id);
  const { processing_counts, curation_counts } = computeCounts(projectPhotos);
  return {
    ...record,
    photo_count: projectPhotos.length,
    processing_counts,
    curation_counts,
  };
}

function toPhotoSummary(record: DemoPhotoRecord): Photo {
  const primaryFace = record.faces[0]?.prediction ?? null;
  return {
    id: record.id,
    project_id: record.project_id,
    filename: record.filename,
    mime_type: record.mime_type,
    file_size: record.file_size,
    width: record.width,
    height: record.height,
    thumbnail_url: record.thumbnail_url,
    original_url: record.original_url,
    processing_status: record.processing_status,
    curation_status: record.curation_status,
    face_count: record.faces.length,
    primary_expression: primaryFace?.predicted_label ?? null,
    primary_confidence: primaryFace?.confidence ?? null,
    created_at: record.created_at,
  };
}

function toPhotoDetail(record: DemoPhotoRecord): PhotoDetail {
  return {
    ...toPhotoSummary(record),
    original_url: record.original_url,
    faces: record.faces,
    latest_job: record.latest_job,
  };
}

function paginate<T>(
  items: T[],
  page = 1,
  pageSize = 24
): PaginatedResponse<T> {
  const safePage = Math.max(1, page);
  const safeSize = Math.max(1, pageSize);
  const start = (safePage - 1) * safeSize;
  const sliced = items.slice(start, start + safeSize);

  return {
    items: sliced,
    total: items.length,
    page: safePage,
    page_size: safeSize,
    has_next: start + safeSize < items.length,
  };
}

function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export const demoAdapter = {
  reset(): void {
    memoryStore = createSeedState();
    saveStore(memoryStore);
  },

  async register(payload: RegisterPayload): Promise<AuthTokenResponse> {
    const state = loadStore();
    const user: User = {
      id: createId("demo-user"),
      email: payload.email.trim().toLowerCase(),
      created_at: new Date().toISOString(),
    };
    state.user = user;
    saveStore(state);
    const token = `${DEMO_TOKEN_PREFIX}${user.id}`;
    setAuthToken(token);
    return { access_token: token, token_type: "bearer", user };
  },

  async login(payload: LoginPayload): Promise<AuthTokenResponse> {
    const state = loadStore();
    state.user = {
      ...state.user,
      email: payload.email.trim().toLowerCase() || state.user.email,
    };
    saveStore(state);
    const token = `${DEMO_TOKEN_PREFIX}${state.user.id}`;
    setAuthToken(token);
    return { access_token: token, token_type: "bearer", user: state.user };
  },

  async getMe(): Promise<User> {
    return requireDemoAuth();
  },

  logout(): void {
    clearAuthToken();
  },

  async listProjects(
    params?: PaginationParams
  ): Promise<PaginatedResponse<Project>> {
    requireDemoAuth();
    const state = loadStore();
    const mapped = state.projects.map((project) =>
      toProjectDetail(project, state.photos)
    );
    return paginate(mapped, params?.page, params?.pageSize);
  },

  async createProject(payload: CreateProjectPayload): Promise<Project> {
    const user = requireDemoAuth();
    const state = loadStore();
    const created: DemoProjectRecord = {
      id: createId("demo-proj"),
      user_id: user.id,
      name: payload.name.trim(),
      description: payload.description?.trim() || null,
      created_at: new Date().toISOString(),
    };
    state.projects = [created, ...state.projects];
    saveStore(state);
    return toProjectDetail(created, state.photos);
  },

  async getProject(projectId: string): Promise<ProjectDetail> {
    requireDemoAuth();
    const state = loadStore();
    const found = state.projects.find((p) => p.id === projectId);
    if (!found) {
      throw new ApiClientError("Project tidak ditemukan.", 404, "NOT_FOUND");
    }
    return toProjectDetail(found, state.photos);
  },

  async updateProject(
    projectId: string,
    payload: UpdateProjectPayload
  ): Promise<Project> {
    requireDemoAuth();
    const state = loadStore();
    const found = state.projects.find((p) => p.id === projectId);
    if (!found) {
      throw new ApiClientError("Project tidak ditemukan.", 404, "NOT_FOUND");
    }
    if (payload.name !== undefined) found.name = payload.name.trim();
    if (payload.description !== undefined) {
      found.description = payload.description?.trim() || null;
    }
    saveStore(state);
    return toProjectDetail(found, state.photos);
  },

  async deleteProject(projectId: string): Promise<void> {
    requireDemoAuth();
    const state = loadStore();
    const exists = state.projects.some((p) => p.id === projectId);
    if (!exists) {
      throw new ApiClientError("Project tidak ditemukan.", 404, "NOT_FOUND");
    }
    state.projects = state.projects.filter((p) => p.id !== projectId);
    state.photos = state.photos.filter((p) => p.project_id !== projectId);
    state.exports = state.exports.filter((e) => e.project_id !== projectId);
    saveStore(state);
  },

  async requestUploadUrls(
    projectId: string,
    files: UploadFileMetadata[]
  ): Promise<BatchUploadUrlResponse> {
    requireDemoAuth();
    const state = loadStore();
    if (!state.projects.some((p) => p.id === projectId)) {
      throw new ApiClientError("Project tidak ditemukan.", 404, "NOT_FOUND");
    }

    const now = new Date().toISOString();
    const items = files.map((file) => {
      const photoId = createId("demo-photo");
      const placeholder = createDemoPlaceholderSvg(file.filename, "#7FB3B8");
      const record: DemoPhotoRecord = {
        id: photoId,
        project_id: projectId,
        filename: file.filename,
        mime_type: file.mime_type,
        file_size: file.file_size,
        width: 4000,
        height: 3000,
        thumbnail_url: placeholder,
        original_url: placeholder,
        processing_status: "uploading",
        curation_status: "pending",
        faces: [],
        latest_job: null,
        created_at: now,
      };
      state.photos = [record, ...state.photos];
      return {
        photo_id: photoId,
        object_key: `originals/${projectId}/${photoId}-${file.filename}`,
        upload_url: `demo-upload://${photoId}`,
        filename: file.filename,
        expires_in: 900,
      };
    });

    saveStore(state);
    return { items };
  },

  async simulatePresignedUpload(
    onProgress?: (percent: number) => void
  ): Promise<void> {
    onProgress?.(35);
    await new Promise((resolve) => setTimeout(resolve, 60));
    onProgress?.(100);
  },

  async confirmUploads(
    projectId: string,
    payload: ConfirmUploadPayload
  ): Promise<ConfirmUploadResponse> {
    requireDemoAuth();
    const state = loadStore();
    const now = new Date().toISOString();
    const confirmed: string[] = [];

    for (const photoId of payload.photo_ids) {
      const photo = state.photos.find(
        (p) => p.id === photoId && p.project_id === projectId
      );
      if (!photo) continue;

      const faceId = createId("face");
      photo.processing_status = "completed";
      photo.faces = [
        {
          id: faceId,
          photo_id: photo.id,
          bbox_x: 0.32,
          bbox_y: 0.24,
          bbox_width: 0.36,
          bbox_height: 0.42,
          detection_confidence: 0.94,
          detector_version: "face-detector-v1.0.0",
          prediction: {
            id: createId("pred"),
            face_id: faceId,
            predicted_label: "happy",
            confidence: 0.88,
            probabilities: makeProbabilities("happy", 0.88),
            classifier_version: "expression-classifier-v1.0.0",
            created_at: now,
          },
        },
      ];
      photo.latest_job = {
        id: createId("job"),
        photo_id: photo.id,
        task_id: createId("celery-demo"),
        status: "completed",
        attempts: 1,
        error_message: null,
        created_at: now,
        completed_at: now,
      };
      confirmed.push(photo.id);
    }

    saveStore(state);
    return {
      confirmed_photo_ids: confirmed,
      queued_count: confirmed.length,
    };
  },

  async listPhotos(
    filters?: PhotoFilterParams
  ): Promise<PaginatedResponse<Photo>> {
    requireDemoAuth();
    const state = loadStore();
    let results = [...state.photos];

    if (filters?.projectId) {
      results = results.filter((p) => p.project_id === filters.projectId);
    }
    if (filters?.curationStatus) {
      results = results.filter(
        (p) => p.curation_status === filters.curationStatus
      );
    }
    if (filters?.processingStatus) {
      results = results.filter(
        (p) => p.processing_status === filters.processingStatus
      );
    }
    if (filters?.hasFace === "with_faces") {
      results = results.filter((p) => p.faces.length > 0);
    } else if (filters?.hasFace === "no_faces") {
      results = results.filter((p) => p.faces.length === 0);
    }
    if (filters?.expression) {
      results = results.filter((p) =>
        p.faces.some(
          (face) => face.prediction?.predicted_label === filters.expression
        )
      );
    }

    return paginate(
      results.map(toPhotoSummary),
      filters?.page,
      filters?.pageSize
    );
  },

  async getPhotoDetail(photoId: string): Promise<PhotoDetail> {
    requireDemoAuth();
    const state = loadStore();
    const found = state.photos.find((p) => p.id === photoId);
    if (!found) {
      throw new ApiClientError("Foto tidak ditemukan.", 404, "NOT_FOUND");
    }
    return toPhotoDetail(found);
  },

  async getPhotoProcessing(photoId: string): Promise<ProcessingJob> {
    const detail = await this.getPhotoDetail(photoId);
    if (detail.latest_job) return detail.latest_job;
    return {
      id: createId("job"),
      photo_id: detail.id,
      task_id: null,
      status: detail.processing_status,
      attempts: 0,
      error_message: null,
      created_at: detail.created_at,
      completed_at: null,
    };
  },

  async updateCurationStatus(
    photoId: string,
    status: CurationStatus
  ): Promise<Photo> {
    requireDemoAuth();
    const state = loadStore();
    const found = state.photos.find((p) => p.id === photoId);
    if (!found) {
      throw new ApiClientError("Foto tidak ditemukan.", 404, "NOT_FOUND");
    }
    found.curation_status = status;
    saveStore(state);
    return toPhotoSummary(found);
  },

  async reprocessPhoto(photoId: string): Promise<ProcessingJob> {
    requireDemoAuth();
    const state = loadStore();
    const found = state.photos.find((p) => p.id === photoId);
    if (!found) {
      throw new ApiClientError("Foto tidak ditemukan.", 404, "NOT_FOUND");
    }
    const now = new Date().toISOString();
    const job: ProcessingJob = {
      id: createId("job"),
      photo_id: found.id,
      task_id: createId("celery-reprocess"),
      status: "completed",
      attempts: (found.latest_job?.attempts ?? 0) + 1,
      error_message: null,
      created_at: now,
      completed_at: now,
    };
    found.processing_status = "completed";
    found.latest_job = job;
    saveStore(state);
    return job;
  },

  async listExports(
    params?: { projectId?: string } & PaginationParams
  ): Promise<PaginatedResponse<ExportJob>> {
    requireDemoAuth();
    const state = loadStore();
    const filtered = params?.projectId
      ? state.exports.filter((item) => item.project_id === params.projectId)
      : state.exports;
    return paginate(filtered, params?.page, params?.pageSize);
  },

  async createExport(projectId: string): Promise<ExportJob> {
    requireDemoAuth();
    const state = loadStore();
    const project = state.projects.find((p) => p.id === projectId);
    if (!project) {
      throw new ApiClientError("Project tidak ditemukan.", 404, "NOT_FOUND");
    }
    const keepCount = state.photos.filter(
      (p) => p.project_id === projectId && p.curation_status === "keep"
    ).length;
    if (keepCount === 0) {
      throw new ApiClientError(
        "Belum ada foto berstatus Keep di project ini untuk diekspor.",
        400,
        "NO_KEEP_PHOTOS"
      );
    }

    const now = new Date().toISOString();
    const job: ExportJob = {
      id: createId("demo-export"),
      project_id: project.id,
      project_name: project.name,
      status: "completed",
      photo_count: keepCount,
      error_message: null,
      created_at: now,
      completed_at: now,
    };
    state.exports = [job, ...state.exports];
    saveStore(state);
    return job;
  },

  async getExportStatus(exportId: string): Promise<ExportJob> {
    requireDemoAuth();
    const state = loadStore();
    const found = state.exports.find((item) => item.id === exportId);
    if (!found) {
      throw new ApiClientError(
        "Export job tidak ditemukan.",
        404,
        "NOT_FOUND"
      );
    }
    return found;
  },

  async getExportDownloadUrl(exportId: string): Promise<ExportDownloadResponse> {
    const job = await this.getExportStatus(exportId);
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
    const manifest = `SPCA Demo Export Manifest\nExport ID: ${job.id}\nProject: ${job.project_name || job.project_id}\nKeep Photos: ${job.photo_count ?? 0}\n`;
    return {
      download_url: `data:text/plain;charset=utf-8,${encodeURIComponent(manifest)}`,
      expires_at: expiresAt,
    };
  },
};
