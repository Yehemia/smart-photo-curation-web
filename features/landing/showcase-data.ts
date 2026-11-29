import type { CurationStatus, ExpressionLabel } from "@/types/curation";
import type { PhotoDetail } from "@/types/photo";

export interface ShowcaseSamplePhoto extends PhotoDetail {
  sessionLabel: string;
  mobileTabLabel: string;
  helperNote: string;
  mobileHelperNote: string;
}

function buildProbabilities(
  entries: Partial<Record<ExpressionLabel, number>>
): Record<ExpressionLabel, number> {
  const base: Record<ExpressionLabel, number> = {
    happy: 0.01,
    neutral: 0.02,
    surprise: 0.01,
    sad: 0.01,
    angry: 0.005,
    fear: 0.005,
    disgust: 0.005,
    ...entries,
  };
  return base;
}

export const SHOWCASE_SAMPLES: readonly ShowcaseSamplePhoto[] = [
  {
    id: "showcase-wisuda-042",
    project_id: "showcase-wisuda",
    sessionLabel: "Sesi Wisuda Studio",
    mobileTabLabel: "Wisuda · 2",
    helperNote: "2 wajah terdeteksi · klik kotak wajah pada foto",
    mobileHelperNote: "Ketuk kotak wajah di foto",
    filename: "WISUDA_STUDIO_042.JPG",
    mime_type: "image/jpeg",
    file_size: 4_850_000,
    width: 1200,
    height: 900,
    thumbnail_url: "/showcase/wisuda-couple.jpg",
    original_url: "/showcase/wisuda-couple.jpg",
    processing_status: "completed",
    curation_status: "keep",
    face_count: 2,
    primary_expression: "happy",
    primary_confidence: 0.942,
    created_at: "2026-11-24T09:15:00.000Z",
    latest_job: null,
    faces: [
      {
        id: "sc-face-wisuda-1",
        photo_id: "showcase-wisuda-042",
        bbox_x: 0.255,
        bbox_y: 0.265,
        bbox_width: 0.17,
        bbox_height: 0.245,
        detection_confidence: 0.97,
        detector_version: "face-detector-v1.0.0",
        prediction: {
          id: "sc-pred-1",
          face_id: "sc-face-wisuda-1",
          predicted_label: "happy",
          confidence: 0.942,
          probabilities: buildProbabilities({
            happy: 0.942,
            neutral: 0.028,
            surprise: 0.014,
            sad: 0.006,
            angry: 0.004,
            fear: 0.003,
            disgust: 0.003,
          }),
          classifier_version: "expression-classifier-v1.0.0",
          created_at: "2026-11-24T09:15:00.000Z",
        },
      },
      {
        id: "sc-face-wisuda-2",
        photo_id: "showcase-wisuda-042",
        bbox_x: 0.575,
        bbox_y: 0.205,
        bbox_width: 0.17,
        bbox_height: 0.265,
        detection_confidence: 0.95,
        detector_version: "face-detector-v1.0.0",
        prediction: {
          id: "sc-pred-2",
          face_id: "sc-face-wisuda-2",
          predicted_label: "surprise",
          confidence: 0.884,
          probabilities: buildProbabilities({
            surprise: 0.884,
            happy: 0.072,
            neutral: 0.022,
            fear: 0.01,
            sad: 0.005,
            angry: 0.004,
            disgust: 0.003,
          }),
          classifier_version: "expression-classifier-v1.0.0",
          created_at: "2026-11-24T09:15:00.000Z",
        },
      },
    ],
  },
  {
    id: "showcase-portrait-018",
    project_id: "showcase-studio",
    sessionLabel: "Potret Personal Rim Light",
    mobileTabLabel: "Potret · 1",
    helperNote: "1 wajah terdeteksi · ekspresi dominan Happy",
    mobileHelperNote: "1 wajah · ekspresi Happy",
    filename: "POTRET_STUDIO_018.JPG",
    mime_type: "image/jpeg",
    file_size: 5_210_000,
    width: 1200,
    height: 900,
    thumbnail_url: "/showcase/portrait-studio.jpg",
    original_url: "/showcase/portrait-studio.jpg",
    processing_status: "completed",
    curation_status: "pending",
    face_count: 1,
    primary_expression: "happy",
    primary_confidence: 0.961,
    created_at: "2026-11-24T10:05:00.000Z",
    latest_job: null,
    faces: [
      {
        id: "sc-face-portrait-1",
        photo_id: "showcase-portrait-018",
        bbox_x: 0.375,
        bbox_y: 0.145,
        bbox_width: 0.25,
        bbox_height: 0.39,
        detection_confidence: 0.98,
        detector_version: "face-detector-v1.0.0",
        prediction: {
          id: "sc-pred-3",
          face_id: "sc-face-portrait-1",
          predicted_label: "happy",
          confidence: 0.961,
          probabilities: buildProbabilities({
            happy: 0.961,
            neutral: 0.02,
            surprise: 0.009,
            sad: 0.004,
            angry: 0.002,
            fear: 0.002,
            disgust: 0.002,
          }),
          classifier_version: "expression-classifier-v1.0.0",
          created_at: "2026-11-24T10:05:00.000Z",
        },
      },
    ],
  },
];

export interface WorkflowChapter {
  id: string;
  step: string;
  shortLabel: string;
  title: string;
  summary: string;
  badgeText: string;
  statusTag: CurationStatus | "processing";
  highlights: readonly string[];
}

export const WORKFLOW_CHAPTERS: readonly WorkflowChapter[] = [
  {
    id: "upload",
    step: "01",
    shortLabel: "Unggah",
    title: "Unggah Batch Langsung ke Object Storage",
    summary:
      "Tarik puluhan foto JPG, PNG, atau WebP sekaligus ke satu project. File asli diunggah langsung via presigned URL tanpa membebani server aplikasi.",
    badgeText: "Direct Upload",
    statusTag: "processing",
    highlights: [
      "Validasi format dan batas ukuran file sebelum antrean dimulai",
      "Progres unggah paralel per foto dengan opsi ulangi jika terputus",
      "Konfirmasi batch otomatis mengirim job ke antrean AI",
    ],
  },
  {
    id: "detect",
    step: "02",
    shortLabel: "Deteksi",
    title: "Deteksi Wajah & Klasifikasi 7 Kelas Ekspresi",
    summary:
      "Worker di latar belakang mendeteksi koordinat wajah ternormalisasi (0..1) lalu menghitung distribusi probabilitas untuk 7 kelas ekspresi.",
    badgeText: "AI Assistant",
    statusTag: "pending",
    highlights: [
      "7 kelas: Happy, Neutral, Surprise, Sad, Angry, Fear, Disgust",
      "Thumbnail WebP ringan untuk browsing galeri cepat",
      "Tombol Reprocess kapan saja tanpa mengunggah ulang file",
    ],
  },
  {
    id: "curate",
    step: "03",
    shortLabel: "Kurasi",
    title: "Filter Galeri & Kurasi Keyboard Secepat Kilat",
    summary:
      "Saring foto berdasarkan project, ekspresi, status kurasi, atau keberadaan wajah, lalu putuskan Keep, Reject, atau Pending lewat tombol atau shortcut keyboard.",
    badgeText: "Manual Control",
    statusTag: "keep",
    highlights: [
      "Shortcut K (Keep), R (Reject), P (Pending), dan B (Bounding Box)",
      "Navigasi Prev / Next mengikuti query filter yang aktif",
      "Tidak ada auto-keep atau auto-reject sepihak tanpa fotografer",
    ],
  },
  {
    id: "export",
    step: "04",
    shortLabel: "Export",
    title: "Kemas Foto Asli Berstatus Keep ke Arsip ZIP",
    summary:
      "Setelah seleksi final selesai, buat job export ZIP per project. Sistem hanya mengemas file asli resolusi penuh yang ditandai Keep dengan tautan unduh bertenggat.",
    badgeText: "Full-Res ZIP",
    statusTag: "keep",
    highlights: [
      "Bukan thumbnail atau crop wajah, murni foto original berstatus Keep",
      "Pantau status pembuatan arsip secara otomatis setiap 5 detik",
      "Presigned download URL aman lengkap dengan batas waktu berlaku",
    ],
  },
];
