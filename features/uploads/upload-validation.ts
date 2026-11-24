export const SUPPORTED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export type SupportedImageMimeType =
  (typeof SUPPORTED_IMAGE_MIME_TYPES)[number];

export const MAX_PHOTO_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB
export const MAX_FILES_PER_BATCH_REQUEST = 50;

export interface ValidatedUploadFile {
  file: File;
  mimeType: SupportedImageMimeType;
  dedupeKey: string;
}

export interface RejectedUploadFile {
  filename: string;
  size: number;
  reason: string;
}

export interface FileValidationResult {
  accepted: ValidatedUploadFile[];
  rejected: RejectedUploadFile[];
}

const EXTENSION_TO_MIME: Record<string, SupportedImageMimeType> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

export function resolveImageMimeType(
  file: File
): SupportedImageMimeType | null {
  const normalizedType = file.type.trim().toLowerCase();
  if (normalizedType === "image/jpg") return "image/jpeg";
  if (
    normalizedType === "image/jpeg" ||
    normalizedType === "image/png" ||
    normalizedType === "image/webp"
  ) {
    return normalizedType;
  }

  const lowerName = file.name.trim().toLowerCase();
  const dotIndex = lowerName.lastIndexOf(".");
  if (dotIndex === -1) return null;
  const ext = lowerName.slice(dotIndex);
  return EXTENSION_TO_MIME[ext] ?? null;
}

export function buildFileDedupeKey(file: File): string {
  return `${file.name}::${file.size}::${file.lastModified}`;
}

export function validatePhotoFiles(
  incomingFiles: File[],
  existingKeys: Set<string> = new Set()
): FileValidationResult {
  const accepted: ValidatedUploadFile[] = [];
  const rejected: RejectedUploadFile[] = [];
  const seenKeys = new Set(existingKeys);

  for (const file of incomingFiles) {
    const mimeType = resolveImageMimeType(file);
    if (!mimeType) {
      rejected.push({
        filename: file.name,
        size: file.size,
        reason: "Format tidak didukung. Gunakan file JPG, JPEG, PNG, atau WebP.",
      });
      continue;
    }

    if (file.size <= 0) {
      rejected.push({
        filename: file.name,
        size: file.size,
        reason: "File kosong (0 B) tidak dapat diunggah.",
      });
      continue;
    }

    if (file.size > MAX_PHOTO_FILE_SIZE_BYTES) {
      rejected.push({
        filename: file.name,
        size: file.size,
        reason: "Ukuran file melebihi batas maksimal 25 MB.",
      });
      continue;
    }

    const dedupeKey = buildFileDedupeKey(file);
    if (seenKeys.has(dedupeKey)) {
      rejected.push({
        filename: file.name,
        size: file.size,
        reason: "File ini sudah ada di dalam antrean upload.",
      });
      continue;
    }

    seenKeys.add(dedupeKey);
    accepted.push({ file, mimeType, dedupeKey });
  }

  return { accepted, rejected };
}
