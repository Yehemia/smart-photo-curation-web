<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Smart Photo Curation Assistant - Web Frontend

Web frontend untuk aplikasi **Smart Photo Curation Assistant**, platform berbasis AI untuk kurasi, seleksi, dan pengorganisasian foto cerdas.

## 1. Tech Stack
- **Framework:** Next.js 16 (App Router)
- **Runtime & UI:** React 19, TypeScript 5
- **Styling:** Tailwind CSS v4 (via `@tailwindcss/postcss`)
- **Linting:** ESLint 9 (`eslint-config-next`)
- **Target Backend:** `smart-photo-curation-backend`

## 2. Architecture & File Structure
```
smart-photo-curation-web/
├── app/               # Next.js App Router (pages, layouts, route handlers)
├── components/        # Reusable UI components
│   ├── ui/            # shadcn/ui + Animate UI base primitives (button, badge, dialog, etc.)
│   ├── layout/        # App shell layout (Sidebar, Topbar, Breadcrumb)
│   └── shared/        # Shared UI blocks (ThemeToggle, MotionProvider, etc.)
├── features/          # Feature modules (auth, projects, uploads, gallery, curation, exports)
├── lib/               # Utility functions, theme helpers, env & API clients
├── hooks/             # Custom React hooks
├── services/          # Backend API service adapters
├── types/             # Shared TypeScript domain types
├── utils/             # Pure formatting & helper utilities
├── docs/              # Product & Technical documentation (PRD.md, TDD.md)
├── DESIGN.md          # Single source of truth for SPCA Design System & tokens
└── public/            # Static assets
```

## 3. Git Commit Rules (MANDATORY)
Setiap agent **WAJIB** melakukan git commit setiap kali menyelesaikan unit perubahan:
- **Kapan harus commit:**
  - Penambahan file/komponen/halaman baru (`feat` / `chore`).
  - Modifikasi kode, refactor, atau penyesuaian styling (`fix` / `style` / `refactor`).
  - Penghapusan file atau fitur yang sudah tidak terpakai (`chore`).
- **Konvensi Pesan Commit (Conventional Commits):**
  - `feat: <deskripsi singkat>` untuk penambahan fitur atau file baru.
  - `fix: <deskripsi singkat>` untuk perbaikan bug.
  - `refactor: <deskripsi singkat>` untuk restrukturisasi kode tanpa mengubah fungsionalitas.
  - `style: <deskripsi singkat>` untuk perbaikan styling, layout, atau UI tweak.
  - `docs: <deskripsi singkat>` untuk dokumentasi / markdown.
  - `chore: <deskripsi singkat>` untuk maintenance konfigurasi, dependencies, atau penghapusan file.
- **Aturan Eksekusi:** Pastikan kode lolos lint/build sebelum commit dan buat pesan commit yang jelas dan ringkas.

## 4. Core Development Principles
- **Server Components by Default:** Gunakan Server Components kecuali interaktivitas (event listener, state, browser APIs) memang membutuhkan `'use client'`.
- **Modern Web & Tailwind v4:** Gunakan class modern Tailwind CSS v4. Hindari inline styling acak.
- **UI & UX Quality (Anti-Slop):**
  - Sebelum membangun atau memodifikasi UI, baca `DESIGN.md` untuk arah visual, token warna, tipografi, dan komponen SPCA, lalu terapkan filter `antislop` (`antislop-ui`, `antislop-human`, `antislop-layoutmobile`).
  - Gunakan **Phosphor Icons** (`@phosphor-icons/react`) dan primitif animasi **Animate UI** (`@animate-ui/react`) dengan tetap mematuhi `prefers-reduced-motion`.
  - Hindari komentar AI generic/redundant di kode (ikuti `antislop-code`).
- **Data Fetching:** Gunakan Next.js native `fetch` dengan caching/revalidation yang tepat.

## 5. Useful Commands
- `npm run dev` : Menjalankan development server lokal (`http://localhost:3000`)
- `npm run build`: Memeriksa compile type-check dan build produksi
- `npm run lint` : Menjalankan static analysis ESLint

## 6. Agent Verification Checklist
Sebelum menyelesaikan tugas/task:
1. Pastikan tidak ada syntax error / TypeScript error.
2. Jalankan `npm run lint` untuk memastikan tidak ada lint failure.
3. Cek responsivitas layout dan tampilan visual.
4. Lakukan git commit atas semua perubahan yang dibuat sesuai panduan Git Commit Rules di atas.
