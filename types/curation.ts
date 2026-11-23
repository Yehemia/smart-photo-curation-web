export type ThemePreference = "dark" | "light" | "system";

export type CurationStatus = "pending" | "keep" | "reject";

export type ProcessingStatus =
  | "uploading"
  | "queued"
  | "processing"
  | "completed"
  | "failed";

export type ExpressionLabel =
  | "angry"
  | "disgust"
  | "fear"
  | "happy"
  | "sad"
  | "surprise"
  | "neutral";

export const EXPRESSION_LABELS: readonly ExpressionLabel[] = [
  "happy",
  "neutral",
  "surprise",
  "sad",
  "angry",
  "fear",
  "disgust",
] as const;
