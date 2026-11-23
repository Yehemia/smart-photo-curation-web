# SPCA Design System (Smart Photo Curation Assistant)

Dokumen ini adalah sumber kebenaran (*single source of truth*) arah visual, design tokens, tipografi, komponen, dan aturan aksesibilitas untuk frontend **Smart Photo Curation Assistant (SPCA)**.

---

## 1. Visual Identity & Design Principles

### Identitas Inti
- **Produk:** Smart Photo Curation Assistant (web workspace untuk *AI-assisted photo culling* berbasis Face Detection dan Facial Expression Classification).
- **Primary Identity:** Dark Teal (`#0F3D3E`, `#2E6F73`, `#7FB3B8`)
- **Secondary Identity:** Warm Orange (`#C6601F`)
- **Visual Direction:** Geometric Minimalist (presisi ruang kurasi studio yang bersih, modern, dan tenang)
- **Default Theme:** Dark Mode
- **Additional Theme:** Light Mode (dan opsi mengikuti preferensi OS `System`)

### Prinsip Desain Utama
1. **UI Recedes, Photos Lead:** Warna antarmuka tidak boleh mendominasi atau memengaruhi persepsi warna foto. Fondasi dark neutral (`#0A0F14`) dan turunan dark teal menjaga fokus fotografer pada ketajaman, komposisi, dan ekspresi subjek.
2. **One Deliberate Accent:** Highlight Orange (`#C6601F` / `#B55418`) digunakan secukupnya (maksimal 1 sampai 2 titik fokus per layar), khusus untuk aksi berintensitas tinggi seperti *Upload Photos*, *Export ZIP*, atau fokus seleksi aktif.
3. **Human-in-the-Loop Clarity:** Prediksi AI (bounding box, label ekspresi, confidence score) selalu ditampilkan sebagai informasi pendukung yang netral dan terukur, tidak pernah menyamarkan keputusan manual fotografer (`Keep`, `Reject`, `Pending`).
4. **Geometric Discipline:** Gunakan tepi presisi, garis pemisah 1px yang rapi, dan radius berjenjang yang sengaja dibedakan antar peran komponen (hindari bentuk pill seragam pada semua elemen).

### Antislop Liveliness Dials & Identity Motif
- **Dial:** `ENERGY 1 / RHYTHM 2 / MOTION 2`
  - **ENERGY 1 (Calm Studio Focus):** Permukaan matte dan tenang tanpa glow dekoratif berlebihan agar mata fotografer tidak lelah saat meninjau ratusan foto.
  - **RHYTHM 2 (Consistent with Purposeful Breaks):** Navigasi dan filter konsisten untuk *muscle memory*, sementara area kerja utama (ringkasan proyek, kanvas detail foto, dropzone upload) memiliki struktur yang dibedakan secara sadar.
  - **MOTION 2 (Functional UI Transitions):** Transisi responsif dan presisi melalui **Animate UI** (`@animate-ui/react` + `motion`) khusus untuk perpindahan dialog, tabs, tooltip, dropdown, switch, dan progress. Seluruh animasi dibungkus `<MotionConfig reducedMotion="user">` tanpa loop atau pulse dekoratif.
- **Identity Motif:** **Viewfinder Corner Framing**. Sudut geometris bergaya jendela bidik kamera digunakan secara konsisten pada frame foto aktif, placeholder media, dan penanda bounding box wajah.

---

## 2. Color System & Design Tokens

Seluruh token disusun dalam dua lapisan di `app/globals.css`: **Tier 1 Primitive Palette** dan **Tier 2 Semantic Theme Tokens** yang dipetakan langsung ke variabel `shadcn/ui` dan Tailwind CSS v4 (`@theme inline`).

### 2.1 Primary Brand Palette (Tier 1)

| Peran | Nama Token Primitif | Hex | Kegunaan |
| :--- | :--- | :--- | :--- |
| Background | `--spca-bg-950` | `#0A0F14` | Latar utama aplikasi (Dark Mode) |
| Surface (Sidebar) | `--spca-teal-900` | `#0F3D3E` | Sidebar navigasi dan panel struktural |
| Surface (Card/Panel) | `--spca-teal-950` | `#111F24` | Turunan dark teal untuk card dan panel |
| Surface (Elevated) | `--spca-teal-850` | `#162B31` | Popover, dropdown, hover surface |
| Primary | `--spca-teal-600` | `#2E6F73` | Tombol utama dan elemen interaktif primer |
| Accent | `--spca-teal-300` | `#7FB3B8` | Hover, active state, highlight, focus ring |
| Warm Neutral | `--spca-sand-200` | `#EADCC8` | Heading, teks utama, dan elemen terang |
| Highlight Orange | `--spca-orange-600` | `#C6601F` | Aksen khusus dan CTA utama |

### 2.2 Semantic Theme Mapping (Tier 2: Dark Mode Default vs Light Mode)

Semua pasangan warna telah dihitung menggunakan rumus luminansi relatif WCAG 2.x (target minimal **4.5:1** teks normal, **3.0:1** teks besar & batas komponen non-teks).

| Token CSS (`app/globals.css`) | Tailwind Utility | Dark Mode (Default) | Light Mode (Additional) | Kontras Terverifikasi |
| :--- | :--- | :--- | :--- | :--- |
| `--background` | `bg-background` | `#0A0F14` | `#F7F4EE` | Kanvas dasar |
| `--foreground` | `text-foreground` | `#EADCC8` | `#0F2326` | Dark 14.27:1 / Light 14.84:1 (AAA) |
| `--sidebar` | `bg-sidebar` | `#0F3D3E` | `#ECE6DC` | Panel navigasi utama |
| `--sidebar-foreground` | `text-sidebar-foreground` | `#EADCC8` | `#0F2326` | Dark 8.86:1 / Light 13.50:1 (AAA) |
| `--card` | `bg-card` | `#111F24` | `#FFFFFF` | Card & panel konten |
| `--popover` | `bg-popover` | `#162B31` | `#FFFFFF` | Popover, dropdown, dialog |
| `--muted` | `bg-muted` | `#0D171B` | `#EFEAE0` | Well, matte foto, header tabel |
| `--muted-foreground` | `text-muted-foreground` | `#A3B6B8` | `#475D60` | Dark 8.95:1 / Light 6.37:1 (AA/AAA) |
| `--primary` | `bg-primary` | `#2E6F73` | `#2E6F73` | Tombol & aksi utama |
| `--primary-foreground` | `text-primary-foreground` | `#FAF6F0` | `#FFFFFF` | Dark 5.36:1 / Light 5.77:1 (AA) |
| `--primary-hover` | `bg-primary-hover` | `#255B5E` | `#24595D` | Dark 7.11:1 / Light 7.89:1 (AAA) |
| `--accent` | `bg-accent` / `text-accent` | `#7FB3B8` | `#1F5E62` | Dark 8.29:1 / Light 7.12:1 (AAA) |
| `--accent-foreground` | `text-accent-foreground` | `#0A0F14` | `#FFFFFF` | Dark 8.29:1 / Light 7.12:1 (AAA) |
| `--highlight` | `bg-highlight` | `#C6601F` | `#B55418` | Dark 4.67:1 / Light 4.95:1 (AA) |
| `--highlight-hover` | `bg-highlight-hover` | `#D9722E` | `#9E4713` | Dark 5.86:1 / Light 6.18:1 (AA) |
| `--highlight-foreground` | `text-highlight-foreground` | `#0A0F14` | `#FFFFFF` | Teks kontras aman di atas oranye |
| `--border` | `border-border` | `#1E3A3F` | `#D8D1C4` | Hairline pembatas struktural |
| `--input` | `border-input` | `#437075` | `#6F8284` | Dark 3.06:1 / Light 3.68:1 (WCAG 1.4.11) |
| `--ring` | `ring-ring` | `#7FB3B8` | `#2E6F73` | Dark 8.29:1 / Light 5.26:1 (Focus ring) |

> **Catatan Aksesibilitas CTA Orange:** Pada Dark Mode, `#FFFFFF` di atas `#C6601F` hanya menghasilkan rasio 4.12:1 (di bawah batas 4.5:1 untuk teks normal). Karena itu tombol CTA `#C6601F` menggunakan ink gelap `#0A0F14` (4.67:1, lolos AA). Pada Light Mode, permukaan tombol memakai `#B55418` dengan teks putih `#FFFFFF` (4.95:1, lolos AA).

### 2.3 Semantic Status Colors (Curation & Processing)

Status tidak boleh disampaikan lewat warna semata (WCAG 1.4.1): setiap badge atau indikator wajib memadukan **ikon/simbol + label teks**.

| Status | Makna Domain | Base Hex | Teks/Ikon Dark Mode | Teks/Ikon Light Mode | Tinted Surface |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Keep** | Success / Dipertahankan | `#22C55E` | `#22C55E` (7.40:1) | `#15803D` (5.02:1) | `rgba(34, 197, 94, 0.14)` / `0.12` |
| **Reject** | Danger / Ditolak | `#EF4444` | `#F87171` (6.10:1) | `#B91C1C` (6.47:1) | `rgba(239, 68, 68, 0.15)` / `0.10` |
| **Pending** | Warning / Belum ditinjau | `#EAB308` | `#EAB308` (8.79:1) | `#A16207` (4.92:1) | `rgba(234, 179, 8, 0.15)` / `0.14` |
| **Processing** | Info / Sedang diproses | `#3B82F6` | `#60A5FA` (6.63:1) | `#1D4ED8` (6.70:1) | `rgba(59, 130, 246, 0.16)` / `0.11` |

### 2.4 Overlay di Atas Foto
- Teks, label ekspresi, atau tombol aksi cepat yang tampil di atas gambar foto wajib memiliki **dark scrim solid/translucent** (`rgba(10, 15, 20, 0.82)`) di belakang teks dengan foreground `#EADCC8` agar kontras tetap >= 4.5:1 meskipun area foto di belakangnya berwarna putih terang.
- Bounding box wajah menggunakan garis 2px solid (`#7FB3B8` untuk wajah normal, `#C6601F` untuk wajah terpilih/aktif) tanpa blur atau shadow menyebar.

---

## 3. Typography System

### Pemilihan Typeface (R-06)
1. **Display & Heading (`--font-display`): `Plus Jakarta Sans`**
   - *Alasan:* Sans-serif geometris modern dengan proporsi karakter terbuka yang menyatu dengan warna Warm Neutral `#EADCC8`, memberikan kesan profesional dan presisi tanpa terlihat dingin.
2. **UI & Body (`--font-sans`): `DM Sans`**
   - *Alasan:* Neo-grotesque geometris yang netral, sangat mudah dipindai pada kepadatan tabel/filter, dan tidak mencuri perhatian dari galeri foto.
3. **Technical Metadata (`--font-mono`): `IBM Plex Mono`**
   - *Alasan:* Digunakan secara terukur (bukan untuk heading besar) khusus pada data telemetri foto: nama file (`IMG_4021.JPG`), confidence score (`94.2%`), dimensi piksel (`6000x4000`), dan versi model (`v1.0.0`) dengan `font-variant-numeric: tabular-nums`.

### Skala Tipografi (Fluid & Zoom-Safe)

Gunakan satuan `rem` dan `clamp()` (rasio max <= 2.5x min agar tetap bisa diperbesar hingga 200% sesuai WCAG 1.4.4). Jangan menetapkan `height` tetap pada elemen teks.

| Peran | Font | Ukuran | Line-Height | Tracking | Catatan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Page Title (`h1`) | Plus Jakarta Sans (600) | `clamp(1.625rem, 1.35rem + 1.1vw, 2.25rem)` | `1.2` | `-0.02em` | `text-wrap: balance` |
| Section Heading (`h2`) | Plus Jakarta Sans (600) | `clamp(1.25rem, 1.12rem + 0.55vw, 1.5rem)` | `1.3` | `-0.015em` | `text-wrap: balance` |
| Card Title (`h3`) | Plus Jakarta Sans (600) | `1.0625rem` (17px) | `1.35` | `-0.01em` | |
| Body Default | DM Sans (400) | `0.9375rem` (15px) | `1.55` | `0` | `max-width: 65ch` pada paragraf |
| UI Control / Label | DM Sans (500) | `0.875rem` (14px) | `1.4` | `0` | |
| Caption / Helper | DM Sans (400) | `0.8125rem` (13px) | `1.45` | `0` | Warna `--muted-foreground` |
| Technical Telemetry | IBM Plex Mono (500) | `0.8125rem` (13px) | `1.4` | `0` | Wajib `tabular-nums` |

---

## 4. Spacing, Radii, Elevation & Layout Geometry

### Spacing Scale
Berbasis kelipatan `4px` (`0.25rem`):
- Micro gap antar ikon dan label: `6px` atau `8px` (`gap-1.5` / `gap-2`)
- Padding kontrol (button, input): vertikal `10px`, horizontal `14px` sampai `16px`
- Padding internal card: `16px` pada mobile, `20px` sampai `24px` pada desktop (`p-4 md:p-6`)
- Jarak antar grup section: `24px` pada mobile, `32px` sampai `48px` pada desktop

### Border Radius Hierarchy (R-11)
Hindari bentuk pill seragam pada semua komponen. Radius membedakan jenis elemen:
- **Badge / Tag Status:** `4px` (`rounded-sm`)
- **Button, Input, Select, Tab Trigger:** `6px` (`rounded-md`)
- **Card, Panel, Photo Tile Frame:** `8px` (`rounded-lg`)
- **Dialog / Modal / Popover:** `12px` (`rounded-xl`)
- **Switch Thumb / Status Dot:** `9999px` (`rounded-full`, khusus elemen kontrol sirkular kecil)

### Elevation & Surface Separation (R-12, R-13)
- **Dark Mode:** Pisahkan hierarki permukaan melalui langkah warna dark teal (`#0A0F14` -> `#111F24` -> `#162B31`) dan hairline border `1px` (`#1E3A3F`). Hindari drop shadow besar pada card statis. Shadow lembut hanya dipakai pada overlay mengambang (`Dialog`, `DropdownMenu`, `Tooltip`).
- **Light Mode:** Gunakan kontras kanvas warm off-white (`#F7F4EE`) terhadap permukaan card `#FFFFFF` dengan border `#D8D1C4` dan shadow sangat tipis hanya pada elemen elevated.
- **Glassmorphism & Glow:** Tidak dipakai sebagai karakter umum. Maksimal 1 elemen overlay (misal scrim backdrop modal) jika memang diperlukan secara fungsional.

### Layout & Responsive Breakpoints (Sesuai PRD & TDD)
- **Desktop (`>= 1024px`):** Sidebar permanen kiri `240px` (`bg-sidebar`), topbar breadcrumb `56px`, area kerja utama fleksibel (`min-w-0 flex-1`).
- **Tablet (`640px` sampai `1023px`):** Sidebar menyusut ke drawer/rail yang dapat dibuka-tutup; grid galeri menyesuaikan ke 2 sampai 3 kolom dengan `grid-template-columns: repeat(auto-fill, minmax(220px, 1fr))`.
- **Mobile (`< 640px`):** Tidak ada horizontal overflow; navigasi berpindah ke drawer berlabel jelas ("Menu") atau bottom bar ringkas dengan ruang padding aman; seluruh target sentuh minimal `44x44px` dengan jarak aman minimal `8px`.

---

## 5. Iconography & Motion Standards

### Iconography: Phosphor Icons (`@phosphor-icons/react`)
- Dipilih menggantikan icon set default generik agar selaras dengan karakter **Geometric Minimalist** SPCA.
- **Standar pemakaian:**
  - Gunakan `weight="regular"` untuk ikon navigasi dan kontrol standar, serta `weight="bold"` untuk status aktif atau indikator kecil (`14px` sampai `16px`).
  - Setiap ikon wajib relevan secara langsung dengan domain fotografi dan kurasi (contoh: `Aperture`, `CheckCircle`, `XCircle`, `Clock`, `BoundingBox`, `UploadSimple`, `Export`, `FolderSimple`, `SlidersHorizontal`, `Sun`, `Moon`, `Monitor`).
  - **Dilarang** memakai ikon klise AI (sparkle, star, magic wand, robot, lightning) sebagai dekorasi.
  - Ikon dekoratif di dalam tombol berlabel wajib memiliki `aria-hidden="true"`. Tombol khusus ikon wajib memiliki `aria-label`.

### Motion: Animate UI (`@animate-ui/cli` + `motion`)
- Primitif interaktif (`Dialog`, `Tabs`, `Tooltip`, `DropdownMenu`, `Switch`, `Progress`) menggunakan primitif animasi dari **Animate UI** (`@animate-ui/react/primitives/radix/*`) yang menggantikan animasi CSS default shadcn/ui.
- **Aturan gerak:**
  - Cepat dan fungsional (durasi `150ms` sampai `220ms`, spring teredam tanpa bounce berlebihan).
  - Seluruh aplikasi dibungkus `<MotionConfig reducedMotion="user">` dan didukung `@media (prefers-reduced-motion: reduce)` di CSS.
  - **Dilarang** memakai animasi loop tak berujung (pulsing dot, floating card) pada elemen statis.

---

## 6. Component & State Standards

### Varian Komponen Inti
- **Button:**
  - `default` (Primary): `#2E6F73` dengan `#FAF6F0` / `#FFFFFF` untuk aksi primer standar (Simpan, Buat Project, Konfirmasi).
  - `highlight`: `#C6601F` (dark) / `#B55418` (light) khusus untuk 1 CTA paling penting di layar (Upload Photos, Export ZIP).
  - `secondary`: Surface elevated dengan teks utama untuk aksi pendukung.
  - `outline`: Border `#437075` / `#6F8284` (>= 3:1) untuk tombol filter atau aksi alternatif.
  - `ghost`: Tanpa latar saat istirahat, hover halus untuk kontrol toolbar.
  - `destructive`: Untuk aksi hapus project atau reject tegas.
- **Badge (Functional Only):**
  - Hanya digunakan untuk status nyata: `keep`, `reject`, `pending`, `processing`, `failed`, atau label ekspresi wajah (`Happy`, `Neutral`, `Surprise`, `Sad`, `Angry`, `Fear`, `Disgust`).
  - Dilarang memakai badge dekoratif seperti "AI Powered", "New", atau "Beta".

### Mandatory UI States (R-27)
Setiap tampilan data (Daftar Project, Galeri Foto, Riwayat Export) wajib menyediakan 3 kondisi lengkap yang informatif:
1. **Empty State:** Menjelaskan mengapa kosong dan menampilkan satu aksi nyata untuk mengisinya (contoh: *"Belum ada foto di project ini. Unggah foto JPG, PNG, atau WebP untuk memulai deteksi wajah."* + tombol *Upload Photos*).
2. **Loading State:** Menyebutkan apa yang sedang dimuat secara spesifik dengan indikator progres/skeleton proporsional (bukan spinner kosong tanpa teks).
3. **Error State:** Menjelaskan kegagalan secara jujur dan menyediakan tombol pemulihan (contoh: *"Gagal memuat daftar foto dari server. Periksa koneksi lalu coba lagi."* + tombol *Coba Lagi*).

### Brand Logo Placeholder (R-23)
Sebelum aset logo final tersedia dari pemilik produk, aplikasi menggunakan wordmark tipografi **SPCA** dengan bingkai viewfinder geometris sederhana dan ditandai sebagai placeholder resmi, bukan logo final hasil asumsi.

---

## 7. Accessibility & Keyboard Shortcuts

- **Focus Indicator (R-32):** Semua elemen interaktif menampilkan outline `2px solid var(--ring)` dengan `outline-offset: 2px` saat `:focus-visible`. Dilarang menghapus outline tanpa pengganti kontras >= 3:1.
- **Interaction Affordances (R-39):** Kontrol aktif selalu menampilkan `cursor: pointer`, kontrol nonaktif menampilkan `cursor: not-allowed`. Gunakan elemen native (`<button>`, `<a href>`, `<label htmlFor>`).
- **Forced Colors Mode:** Token warna menyediakan fallback sistem (`Canvas`, `CanvasText`, `Highlight`, `ButtonBorder`) pada `@media (forced-colors: active)`.
- **Curation Keyboard Shortcuts (Standar untuk Halaman Gallery & Photo Detail):**
  - `K` : Tandai foto sebagai **Keep**
  - `R` : Tandai foto sebagai **Reject**
  - `P` : Kembalikan status ke **Pending**
  - `ArrowLeft` / `ArrowRight` : Navigasi foto Sebelumnya / Berikutnya
  - `B` : Toggle tampilan **Bounding Box** wajah
  - `Escape` : Tutup dialog atau popover aktif
