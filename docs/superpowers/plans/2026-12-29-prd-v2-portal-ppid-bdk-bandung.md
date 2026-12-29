# Portal Website PPID Pelaksana BDK Bandung (PRD v2.0) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Meng-upgrade Portal PPID Pelaksana BDK Bandung ke desain Hybrid Nimbus Atmospheric Hero + Kanvas Konten Terang, melengkapi struktur konten ala PPID Jabar dengan konsep Upload Drive + Embed PDF di seluruh halaman, serta menjalankan alur end-to-end Permohonan Informasi dan Pengajuan Keberatan hingga Feedback pasca-layanan.

**Architecture:** Frontend tetap 100% HTML/CSS/JS statis murni di folder `frontend/` yang ter-deploy otomatis ke GitHub Pages (`bdkbandung/ppid-bdkbandung`) tanpa ketergantungan `google.script.run` atau template server GAS. Backend `gas/Code.gs` bertindak sebagai JSON API (`GET` bootstrap/status/ping + `POST` permohonan/keberatan/feedback), membaca 7 folder Drive publik dengan `previewUrl` embed PDF, dan mengelola 3 tab Google Sheets Private (`Permohonan`, `Keberatan`, `Feedback`) termasuk lampiran email otomatis (`<= 15 MB`) dari folder `Jawaban_Permohonan_Private/` agar folder tetap Restricted.

**Tech Stack:** Vanilla HTML5, CSS3 (Google Fonts: `Schibsted Grotesk`, `Silkscreen`, `JetBrains Mono`), Vanilla ES5-compatible browser JS (`frontend/*.js`), Google Apps Script V8 (`gas/Code.gs`, `gas/appsscript.json`), Node.js built-in test runner (`node:test`, `node:assert/strict`), GitHub Actions Pages workflow.

**Spec:** [2026-12-29-prd-portal-ppid-bdk-bandung.md](file:///D:/Fauzan/Project%20PPID%20BDK%20Bandung/docs/superpowers/specs/2026-12-29-prd-portal-ppid-bdk-bandung.md)

## Global Constraints

- Lokasi kerja repo: `D:\Fauzan\Project PPID BDK Bandung` (remote `origin`: `https://github.com/bdkbandung/ppid-bdkbandung.git`, branch `main`).
- Folder Google Drive Induk sementara: `197if6zg0AQswY7bZEhXQVUgYtA94Vs5p` (`https://drive.google.com/drive/u/2/folders/197if6zg0AQswY7bZEhXQVUgYtA94Vs5p`).
- Zero build-tool dependencies pada `frontend/` (`package.json` tanpa bundler eksternal; tetap portabel ke GitHub Pages dan server biasa; dilarang `google.script.run` dan tag `<?`).
- Aturan `antislop` (Mode DURING aktif):
  - **R-02:** Dilarang menggunakan karakter em dash pada seluruh teks UI, komentar, dan dokumentasi baru.
  - **R-03 & R-39:** Target sentuh minimal `44px`, zero horizontal overflow pada viewport `360px`, `cursor: pointer` pada seluruh kontrol aktif, dimensi eksplisit pada seluruh `<img>` dan `<iframe>`, `prefers-reduced-motion: reduce` wajib menghentikan animasi.
  - **R-04 & R-09:** Tanpa emoji dekoratif, tanpa ikon AI generik, dan tanpa pill `NOW IN BETA` / titik hijau berkedip dekoratif di hero.
  - **R-10:** Glassmorphism dibatasi maksimal 2 elemen di Hero (`.hero-composer` dan `.nav-cta`); seluruh kartu di bawah hero memakai permukaan solid.
  - **R-17 & R-38:** Dilarang menampilkan angka statistik atau testimoni fiktif; data belum terisi wajib diberi label placeholder jujur atau status kosong.
  - **R-25 & R-32:** Kontras teks minimal WCAG AA (`>= 4.5:1` teks normal, `>= 3:1` teks besar), fokus keyboard `:focus-visible` jelas, modal dapat ditutup dengan `Escape`.
  - **R-35:** Sebelum serah terima akhir, jalankan verifikasi langsung di browser (desktop & mobile) dan catat bukti klik tiap elemen interaktif.
- Privasi Cara 1: `action=status` dilarang mengembalikan PII maupun `Link_Jawaban_Resmi`; file jawaban dari Drive Private dilampirkan ke email `MailApp` (batas `<= 15 MB`) tanpa mengubah izin folder Drive.

## Review Focus

1. **Hash route dengan query parameter tiket (`#permohonan/feedback?tiket=PPID-2026-0001` atau `#permohonan/keberatan?tiket=PPID-2026-0001`):** `parseHashRoute` wajib memisahkan `?tiket=...` sebelum mencocokkan sub-tab agar tautan dari email jawaban langsung membuka tab yang tepat dengan nomor tiket terisi otomatis (uji di Task 1 & Task 5).
2. **File jawaban Drive Private > 15 MB atau tautan Drive tidak dapat diakses saat petugas mencentang `Kirim_Email_Status`:** `processNotificationRow_` tidak boleh crash, tidak boleh mengubah izin folder/file Drive menjadi publik, wajib mengosongkan centang, dan menulis peringatan jelas di `Notifikasi_Terakhir` (uji di Task 2).
3. **Pengajuan Feedback tidak sah (tiket belum `Selesai`/`Ditolak`, email tidak cocok, atau kiriman duplikat untuk tiket yang sama):** `handleSubmitFeedback_` wajib menolak di dalam `LockService` dengan pesan generik yang tidak membocorkan email pemohon asli (uji di Task 2).
4. **File native Google Docs/Sheets atau nama file berbahaya (XSS) di folder publik Drive:** `listDriveFolderFiles_` wajib menghasilkan `previewUrl` & `downloadUrl` yang aman (termasuk export PDF untuk file native Workspace), dan komponen Embed PDF di frontend wajib memvalidasi protokol URL serta men-escape judul file (uji di Task 2 & Task 4).
5. **Kompatibilitas Spreadsheet skema lama (20 kolom `Permohonan` / 14 kolom `Keberatan`) saat di-upgrade ke skema baru (`Link_Jawaban_Resmi` / `Link_Tanggapan_Resmi`):** `setupDatabase()` dan `handleSheetEdit()` wajib membaca kolom berdasarkan nama header sehingga data baris lama tidak rusak dan upgrade berjalan idempoten (uji di Task 2).

---

### Task 1: Konfigurasi Instansi, Data PPID Jabar, & Utilitas Routing/Feedback

**Files:**
- Modify: `frontend/config.js`
- Modify: `frontend/utils.js`
- Test: `tests/config.test.mjs`
- Test: `tests/utils.test.mjs`

**Interfaces:**
- Consumes: `PPID_CONFIG` dan `PPIDUtils` yang sudah ada.
- Produces:
  - `PPID_CONFIG.LINKS`: menambah `lapor` (`"https://www.lapor.go.id/"`) dan `komisiInformasi` (`"https://komisiinformasi.go.id/"`).
  - `PPID_CONFIG.LEADERSHIP`: `{ headName, headPosition, lhkpnLabel, lhkpnUrl, profileSummary }`.
  - `PPID_CONFIG.HERO_BG_IMAGE_URL`: `""` (slot foto Gedung BDK Bandung opsional).
  - `PPID_CONFIG.HERO_SEARCH_CHIPS`: array `{ label, query, route }` (5 chip pintas dokumen populer).
  - `PPID_CONFIG.SERVICE_PROCEDURES`: array 4 prosedur standar (`Permohonan Informasi`, `Pengajuan Keberatan`, `Penyelesaian Sengketa Informasi`, `Pengaduan Penyalahgunaan Wewenang`).
  - `PPID_CONFIG.FAQ_ITEMS`: array 5 objek `{ question, answer }` spesifik PPID BDK Bandung.
  - `PPID_CONFIG.STATUS_FLOWS`: `{ permohonan: [...], keberatan: [...] }` untuk timeline progres.
  - `PPID_CONFIG.FEEDBACK_MATCH_OPTIONS`: `["Ya", "Sebagian", "Tidak"]`.
  - `PPIDUtils.parseHashRoute(hash) -> { page: string, tab: string | null, params: Record<string, string> }`.
  - `PPIDUtils.buildDrivePreviewUrl(doc) -> string` (mengembalikan URL aman `https://drive.google.com/file/d/<id>/preview` atau `""`).
  - `PPIDUtils.validateFeedbackForm(fields) -> { valid: boolean, errors: Record<string, string> }`.

- [ ] **Step 1: Tulis unit test yang gagal pada `tests/config.test.mjs` dan `tests/utils.test.mjs`**

Tambahkan test baru di `tests/config.test.mjs`:
```js
test("PPID_CONFIG memuat kelengkapan PRD v2: Leadership/LHKPN, 4 Prosedur Standar, FAQ, Chips Hero, Status Flows, dan Tautan Resmi", () => {
  assert.equal(config.LINKS.lapor, "https://www.lapor.go.id/");
  assert.equal(config.LINKS.komisiInformasi, "https://komisiinformasi.go.id/");
  assert.ok(config.LEADERSHIP && typeof config.LEADERSHIP.headName === "string");
  assert.ok(Array.isArray(config.HERO_SEARCH_CHIPS) && config.HERO_SEARCH_CHIPS.length >= 4);
  assert.equal(config.SERVICE_PROCEDURES.length, 4);
  assert.ok(Array.isArray(config.FAQ_ITEMS) && config.FAQ_ITEMS.length >= 5);
  assert.deepEqual(config.STATUS_FLOWS.permohonan, [
    "Diterima", "Verifikasi", "Perlu Perbaikan", "Diproses", "Perlu Perpanjangan", "Selesai", "Ditolak"
  ]);
  assert.deepEqual(config.STATUS_FLOWS.keberatan, [
    "Diterima", "Diteruskan ke Atasan PPID", "Diproses", "Selesai", "Ditolak"
  ]);
  assert.deepEqual(config.FEEDBACK_MATCH_OPTIONS, ["Ya", "Sebagian", "Tidak"]);
  assert.equal(JSON.stringify(config).includes("\u2014"), false, "R-02: tidak boleh ada em dash di config.js");
});
```

Tambahkan test baru di `tests/utils.test.mjs`:
```js
test("parseHashRoute mendukung sub-tab feedback dan mengekstrak query params tiket dari hash", () => {
  assert.deepEqual(utils.parseHashRoute("#permohonan/feedback?tiket=PPID-2026-0001"), {
    page: "permohonan",
    tab: "feedback",
    params: { tiket: "PPID-2026-0001" }
  });
  assert.deepEqual(utils.parseHashRoute("#permohonan/keberatan?tiket=ppid-2026-0009"), {
    page: "permohonan",
    tab: "keberatan",
    params: { tiket: "ppid-2026-0009" }
  });
  assert.deepEqual(utils.parseHashRoute("#beranda"), { page: "beranda", tab: null, params: {} });
});

test("buildDrivePreviewUrl menghasilkan URL embed preview yang valid dan menolak skema berbahaya", () => {
  assert.equal(
    utils.buildDrivePreviewUrl({ id: "abc_123", previewUrl: "https://drive.google.com/file/d/abc_123/preview" }),
    "https://drive.google.com/file/d/abc_123/preview"
  );
  assert.equal(
    utils.buildDrivePreviewUrl({ id: "xyz789" }),
    "https://drive.google.com/file/d/xyz789/preview"
  );
  assert.equal(utils.buildDrivePreviewUrl({ previewUrl: "javascript:alert(1)" }), "");
});

test("validateFeedbackForm memvalidasi tiket, email tunggal, 3 skor 1..5, kesesuaian, honeypot, dan batas saran", () => {
  const validPayload = {
    nomor_tiket: "PPID-2026-0001",
    email: "pemohon@example.com",
    skor_keseluruhan: "5",
    skor_kecepatan: "4",
    skor_kemudahan: "5",
    informasi_sesuai: "Ya",
    saran_masukan: "Pelayanan cepat dan jelas.",
    website_url: ""
  };
  assert.equal(utils.validateFeedbackForm(validPayload).valid, true);

  const badRes = utils.validateFeedbackForm({
    nomor_tiket: "BAD-1",
    email: "a@b.com,c@d.com",
    skor_keseluruhan: "6",
    skor_kecepatan: "0",
    skor_kemudahan: "",
    informasi_sesuai: "Mungkin",
    saran_masukan: "x".repeat(1001),
    website_url: "http://spam"
  });
  assert.equal(badRes.valid, false);
  assert.ok(badRes.errors._form);
  assert.ok(badRes.errors.nomor_tiket);
  assert.ok(badRes.errors.email);
  assert.ok(badRes.errors.skor_keseluruhan);
  assert.ok(badRes.errors.skor_kecepatan);
  assert.ok(badRes.errors.skor_kemudahan);
  assert.ok(badRes.errors.informasi_sesuai);
  assert.ok(badRes.errors.saran_masukan);
});

test("isPhoneValid menolak karakter + berulang tanpa cukup digit angka", () => {
  const res = utils.validateKeberatanForm(
    {
      nama_pemohon: "Budi",
      email: "budi@example.com",
      no_hp: "++++++++++",
      alasan_keberatan: config.KEBERATAN_REASONS[0],
      uraian_keberatan: "Uraian keberatan lebih dari sepuluh karakter."
    },
    null,
    config
  );
  assert.equal(res.valid, false);
  assert.ok(res.errors.no_hp);
});
```

- [ ] **Step 2: Jalankan test untuk memastikan gagal sebelum implementasi**

Run: `node --test tests/config.test.mjs tests/utils.test.mjs`
Expected: FAIL pada seluruh test baru (property undefined / return shape mismatch).

- [ ] **Step 3: Implementasi pembaruan `frontend/config.js` dan `frontend/utils.js`**

- Di `frontend/config.js`: tambahkan seluruh properti yang disyaratkan pada blok **Interfaces** dengan teks berbahasa Indonesia resmi, tanpa em dash, dan placeholder jujur (`[Isi ...]`) untuk nama pimpinan/LHKPN yang belum tersedia.
- Di `frontend/utils.js`:
  - Perbarui `normalizePermohonanTab` untuk menerima `"feedback"`.
  - Perbarui `parseHashRoute(hash)` agar memisahkan bagian path dan `?query` terlebih dahulu, mem-parse `params` dengan `decodeURIComponent` aman (try/catch), dan selalu mengembalikan `{ page, tab, params }`. Perbarui assertion test lama di `tests/utils.test.mjs` yang membandingkan `parseHashRoute` agar menyertakan `params: {}`.
  - Perbaiki `isPhoneValid(phone)` agar menghitung digit murni (`String(phone || "").replace(/\D/g, "")`, panjang `8..16`).
  - Tambahkan dan ekspor `buildDrivePreviewUrl(doc)` (menerima hanya `https://drive.google.com/...` atau `https://docs.google.com/...`, atau membentuk `https://drive.google.com/file/d/<id>/preview` bila `id` valid `/^[A-Za-z0-9_-]{4,}$/`).
  - Tambahkan dan ekspor `validateFeedbackForm(fields)`.

- [ ] **Step 4: Verifikasi syntax & test lulus**

Run: `node --check frontend/config.js; node --check frontend/utils.js; node --test tests/config.test.mjs tests/utils.test.mjs`
Expected: PASS seluruh assertion (0 fail).

- [ ] **Step 5: Commit**

```powershell
git add frontend/config.js frontend/utils.js tests/config.test.mjs tests/utils.test.mjs
git commit -m "feat: perbarui config PRD v2 dan utilitas routing serta validasi feedback"
```

---

### Task 2: Backend Google Apps Script End-to-End, Embed Preview URL, & Lampiran Jawaban Private

**Files:**
- Modify: `gas/Code.gs`
- Test: `tests/gas.test.mjs`

**Interfaces:**
- Consumes: `GAS_CONFIG` dan struktur Spreadsheet/Drive di `gas/Code.gs`.
- Produces:
  - `GAS_CONFIG.ROOT_FOLDER_ID = "197if6zg0AQswY7bZEhXQVUgYtA94Vs5p"`, `GAS_CONFIG.PRIVATE_FOLDERS.jawabanPrivate`, `GAS_CONFIG.MAX_EMAIL_ATTACHMENT_BYTES = 15 * 1024 * 1024`, `GAS_CONFIG.PERMOHONAN_STATUSES`, `GAS_CONFIG.KEBERATAN_STATUSES`.
  - `listDriveFolderFiles_(folderId)` mengembalikan field `previewUrl` (termasuk dukungan native Google Docs/Sheets/Slides export PDF).
  - `buildBootstrapPayload_(forceRefresh)` mengembalikan `stats`: `{ totalDocuments, totalPermohonan, prosesPermohonan, selesaiPermohonan, totalKeberatan, feedbackCount, feedbackAvgScore, feedbackAvgSpeed, feedbackAvgEase, feedbackMatchPct }`.
  - `lookupSanitizedTicket_(ticket)` mengembalikan `ticket`: `{ ticketNumber, type, submittedAt, status, statusNote, updatedAt, canSubmitFeedback, feedbackSubmitted, canFileObjection }` (tanpa PII & tanpa `Link_Jawaban_Resmi`).
  - `doPost` mendukung `action: "submitFeedback"` via `handleSubmitFeedback_(payload)`.
  - `processNotificationRow_()` mendukung `Perlu Perbaikan`, lampiran PDF otomatis dari Drive Private (`<= 15 MB`) via `extractDriveFileId_(url)` + `DriveApp.getFileById()`, guard `> 15 MB` tanpa ubah izin Drive, serta deep link `#permohonan/feedback?tiket=...` dan `#permohonan/keberatan?tiket=...`.
  - `setupDatabase()` bersifat idempoten untuk 3 tab (`Permohonan` 21 kolom, `Keberatan` 15 kolom, `Feedback` 10 kolom) dan upgrade aman dari sheet 20/14 kolom lama berbasis peta header `getHeaderMap_(sheet)`.
  - `setupWorkspaceFolders()` helper 1-klik untuk membuat/menemukan struktur 2 jalur Drive + Spreadsheet di dalam `GAS_CONFIG.ROOT_FOLDER_ID`.

- [ ] **Step 1: Tulis unit test yang gagal pada `tests/gas.test.mjs`**

Perluas `createMockGasEnv` di `tests/gas.test.mjs` agar mendukung:
- `feedbackRows` (tab `Feedback`)
- `DriveApp.getFileById(id)` (mengembalikan mock file dengan `getSize()`, `getBlob()`, `getName()`, `getMimeType()`)
- `DriveApp.getFolderById` mendukung `getFoldersByName(name)` & `createFolder(name)` serta `SpreadsheetApp.create(name)` untuk `setupWorkspaceFolders()`
- `MailApp.sendEmail` mencatat `attachments` (jika ada) di `sentEmails`

Tambahkan 5 test baru yang mengunci seluruh **Review Focus** #2, #3, #4, #5:
1. `listDriveFolderFiles_ menyertakan previewUrl untuk PDF dan export PDF untuk Google Docs native`
2. `doPost submitFeedback memvalidasi status Selesai/Ditolak, kecocokan email, anti-duplikat per tiket, dan memperbarui statistik audit ZI di bootstrap` (memverifikasi `feedbackAvgScore`, `feedbackAvgSpeed`, `feedbackAvgEase`, `feedbackMatchPct` ketat `Ya / total * 100`, dan `lookupSanitizedTicket_` menandai `canSubmitFeedback: false` + `feedbackSubmitted: true` setelah submit, tanpa pernah membocorkan PII atau `Link_Jawaban_Resmi`)
3. `handleSheetEdit melampirkan PDF dari Drive Private (<= 15 MB) ke email saat status Selesai, mengirim instruksi Perlu Perbaikan, dan menolak lampiran > 15 MB tanpa mengubah izin Drive`
4. `setupDatabase meng-upgrade sheet skema lama (20 kolom Permohonan / 14 kolom Keberatan) secara idempoten tanpa kehilangan data dan membuat tab Feedback`
5. `setupWorkspaceFolders membuat struktur folder 2 jalur dan Spreadsheet di bawah ROOT_FOLDER_ID 197if6zg0AQswY7bZEhXQVUgYtA94Vs5p`

- [ ] **Step 2: Jalankan test untuk memastikan gagal sebelum implementasi**

Run: `node --test tests/gas.test.mjs`
Expected: FAIL pada 5 test baru.

- [ ] **Step 3: Implementasi pembaruan `gas/Code.gs`**

- Definisikan `PERMOHONAN_HEADERS_` (21 kolom, menambah `Link_Jawaban_Resmi`), `KEBERATAN_HEADERS_` (15 kolom, menambah `Link_Tanggapan_Resmi`), dan `FEEDBACK_HEADERS_` (10 kolom).
- Tambahkan `getHeaderMap_(sheet)` untuk memetakan nama header -> indeks kolom berbasis 1, dan pastikan `ensureSheetTab_(ss, name, headers, statusAllowedList)` menambahkan kolom yang belum ada di kanan atau memperbarui validasi secara idempoten bila sheet lama belum memiliki `Link_Jawaban_Resmi` / `Link_Tanggapan_Resmi` tanpa menghapus data baris lama.
- Perbarui `listDriveFolderFiles_(folderId)` untuk menyertakan `previewUrl`:
  - File PDF/umum: `https://drive.google.com/file/d/<id>/preview` dan `downloadUrl: https://drive.google.com/uc?export=download&id=<id>`.
  - Native Google Docs/Sheets/Slides (`application/vnd.google-apps.*`): `previewUrl` memakai `https://docs.google.com/<type>/d/<id>/preview` dan `downloadUrl` memakai `export?format=pdf`.
- Tambahkan `extractDriveFileId_(rawUrl)` yang mengenali pola `/file/d/<ID>`, `/d/<ID>`, dan `[?&]id=<ID>`.
- Perbarui `safeSendEmail_(to, subject, body, attachments)` agar mendukung `attachments` opsional.
- Perbarui `computeStats_(totalDocuments)` membaca tab `Permohonan`, `Keberatan`, dan `Feedback` berdasarkan `getHeaderMap_`, menghitung `feedbackAvgScore`, `feedbackAvgSpeed`, `feedbackAvgEase`, dan `feedbackMatchPct` (ketat `Ya / feedbackCount * 100`, dibulatkan 1 desimal; `null` bila `feedbackCount === 0`).
- Perbarui `lookupSanitizedTicket_(ticket)` memakai `getHeaderMap_` + memeriksa apakah tiket sudah ada di tab `Feedback`, lalu mengembalikan `canSubmitFeedback`, `feedbackSubmitted`, dan `canFileObjection` tanpa PII/link jawaban.
- Implementasikan `handleSubmitFeedback_(payload)` di dalam `LockService` dengan seluruh aturan validasi PRD Bagian 6.B.4.
- Perbarui `processNotificationRow_()` dan `handleSheetEdit()` memakai `getHeaderMap_`:
  - Trigger `Updated_At` saat mengedit `Status`, `Keterangan_Status`, atau `Link_Jawaban_Resmi`/`Link_Tanggapan_Resmi`.
  - Pada `Status === "Perlu Perbaikan"`, sertakan instruksi balas email ke `ADMIN_EMAIL` dengan Nomor Tiket di subjek.
  - Pada `Status === "Selesai"` atau `"Ditolak"`, cek `Link_Jawaban_Resmi`/`Link_Tanggapan_Resmi`: bila URL Drive -> ambil via `DriveApp.getFileById`, cek `file.getSize() <= GAS_CONFIG.MAX_EMAIL_ATTACHMENT_BYTES`, lampirkan blob; jika `> 15 MB` atau error akses -> batalkan kirim, tulis peringatan di `Notifikasi_Terakhir`, uncheck checkbox, tanpa menyentuh izin Drive. Sertakan deep link `#permohonan/feedback?tiket=...` dan `#permohonan/keberatan?tiket=...` (atau catatan sengketa Komisi Informasi 14 hari kerja untuk tiket `KEB-*`).
- Implementasikan `setupWorkspaceFolders()` menggunakan `GAS_CONFIG.ROOT_FOLDER_ID`.

- [ ] **Step 4: Verifikasi seluruh test GAS lulus**

Run: `node --test tests/gas.test.mjs`
Expected: PASS seluruh test (termasuk semua test lama dan 5 test baru).

- [ ] **Step 5: Commit**

```powershell
git add gas/Code.gs tests/gas.test.mjs
git commit -m "feat: tambah alur end-to-end feedback, lampiran jawaban private, dan previewUrl di Code.gs"
```

---

### Task 3: Shell HTML, Desain Visual Hybrid Nimbus + Civic Light, & Bundler

**Files:**
- Modify: `frontend/index.html`
- Modify: `frontend/styles.css`
- Modify: `scripts/build-gas.mjs`
- Test: `tests/ui-contract.test.mjs`
- Test: `tests/build-gas.test.mjs`
- Test: `tests/pages-redesign.test.mjs`

**Interfaces:**
- Consumes: `./assets/logo-kemenag.png`, Google Fonts (`Schibsted Grotesk`, `Silkscreen`, `JetBrains Mono`).
- Produces:
  - `frontend/index.html` dengan:
    - Landmark semantik (`#skip-link`, `<header id="site-header" class="site-header">`, `<nav id="main-nav">`, `<main id="main-content">`, `<footer class="site-footer">`).
    - Navbar berisi Logo Kemenag (`width="40" height="36" fetchpriority="high"`), wordmark `PPID BDK Bandung` + tag mikro `[PPID]` (`brand__tag`), 6 tautan menu, dan 1 tombol CTA pill `.nav-cta` (`#permohonan`).
    - Container modal PDF aksesibel: `<div id="pdf-preview-modal" class="pdf-modal" hidden role="dialog" aria-modal="true" aria-labelledby="pdf-modal-title">`.
    - Footer resmi 3 zona: identitas & jam layanan BDK Bandung, tautan instansi resmi (BDK Bandung, PPID Kemenag, SP4N-LAPOR!, Komisi Informasi), serta tautan cepat Cek Status & Feedback.
  - `frontend/styles.css` dengan token desain Nimbus + Kemenag:
    - `--color-hero-bg: #071A1C`, `--color-hero-deep: #0B1626`, `--color-bg: #F6F8FA`, `--color-surface: #FFFFFF`, `--color-primary: #0D5C56`, `--color-accent: #B45309`, `--font-heading` / `--font-body` memakai `"Schibsted Grotesk"`, `--font-pixel` memakai `"Silkscreen"`, `--font-mono` memakai `"JetBrains Mono"`.
    - Kelas hero Nimbus (`.nimbus-hero`, `.nimbus-hero__canvas`, `.nimbus-hero__scrim`, `.hero-composer`, `.hero-chips`, `.hero-motion-btn`), kelas kanvas terang (`.quick-services`, `.stats-split`, `.pdf-workspace`, `.pdf-embed-frame`, `.pdf-modal`, `.ticket-timeline`, `.rating-scale`, `.faq-list`).
    - Glassmorphism (`backdrop-filter`) hanya pada 2 elemen hero (`.hero-composer` dan `.nav-cta`) untuk patuh R-10; `cursor: pointer` pada seluruh elemen interaktif aktif (R-39).
  - `scripts/build-gas.mjs` memvalidasi setiap penggantian `<link>` / `<script>` dan gagal eksplisit bila ada tag yang tidak terganti.

- [ ] **Step 1: Perbarui dan tambahkan test kontrak pada `tests/ui-contract.test.mjs`, `tests/build-gas.test.mjs`, dan `tests/pages-redesign.test.mjs`**

Di `tests/ui-contract.test.mjs`:
```js
test("index.html memenuhi kontrak Nimbus, semantik aksesibel, modal Embed PDF, dan portabilitas", () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  assert.ok(html.includes('href="#main-content"'));
  assert.ok(html.includes('id="site-header"'));
  assert.ok(html.includes('<nav id="main-nav"'));
  assert.ok(html.includes('<main id="main-content"'));
  assert.ok(html.includes("<footer"));
  assert.ok(html.includes('id="pdf-preview-modal"') && html.includes('role="dialog"'));
  assert.ok(html.includes("Schibsted+Grotesk") && html.includes("Silkscreen") && html.includes("JetBrains+Mono"));
  assert.ok(html.includes("./assets/logo-kemenag.png") && html.includes('fetchpriority="high"'));
  assert.ok(html.includes("https://www.lapor.go.id/") && html.includes("https://komisiinformasi.go.id/"));
  assert.equal(html.includes("google.script.run"), false);
  assert.equal(html.includes("<?"), false);
  assert.equal(html.includes("\u2014"), false, "R-02: tanpa em dash");
});

test("styles.css memenuhi sistem desain Hybrid Nimbus + Civic Light dan aturan antislop", () => {
  const css = fs.readFileSync(path.join(root, "styles.css"), "utf8");
  assert.ok(css.includes("--color-primary: #0D5C56"));
  assert.ok(css.includes("--color-hero-deep: #0B1626"));
  assert.ok(css.includes("Schibsted Grotesk") && css.includes("Silkscreen"));
  assert.ok(css.includes(".nimbus-hero") && css.includes(".hero-composer"));
  assert.ok(css.includes(".quick-services") && css.includes(".pdf-workspace") && css.includes(".ticket-timeline") && css.includes(".rating-scale"));
  assert.ok(css.includes(":focus-visible") && css.includes("prefers-reduced-motion: reduce"));
  assert.ok(css.includes("44px") && css.includes("overflow-wrap: anywhere") && css.includes("cursor: pointer"));
  const blurCount = (css.match(/backdrop-filter:/g) || []).length;
  assert.ok(blurCount >= 1 && blurCount <= 2, "R-10: backdrop-filter dibatasi maksimal 2 elemen hero");
  assert.equal(css.includes("\u2014"), false, "R-02: tanpa em dash");
});
```

Perbarui `tests/build-gas.test.mjs` agar memeriksa `Schibsted+Grotesk` & `Silkscreen` (menggantikan assertion `Lexend`/`Source+Sans+3`).

- [ ] **Step 2: Jalankan test untuk memastikan gagal sebelum implementasi**

Run: `node --test tests/ui-contract.test.mjs tests/build-gas.test.mjs`
Expected: FAIL karena `index.html` dan `styles.css` masih memakai font dan kelas versi lama.

- [ ] **Step 3: Implementasi `frontend/index.html`, `frontend/styles.css`, dan guard di `scripts/build-gas.mjs`**

- Tulis ulang `frontend/index.html` sesuai **Interfaces** di atas (tanpa top-utility bar dengan pill dekoratif, tanpa em dash, penuh landmark semantik, modal PDF siap pakai, footer resmi 3 zona).
- Tulis ulang `frontend/styles.css` menerapkan palet, tipografi `Schibsted Grotesk` + `Silkscreen` + `JetBrains Mono`, hero full-viewport Nimbus (`.nimbus-hero` dengan canvas dither + scrim keterbacaan + `.hero-composer` Liquid Glass `min(720px, 100%)` radius `28px` + chips `999px` + tombol submit bulat putih), transisi halus ke kanvas terang `#F6F8FA` / `#FFFFFF` solid, 4 kartu aksi cepat, split stats, panel inline Embed PDF, modal PDF, timeline status, rating scale 1..5, FAQ accordion, dan aturan responsif penuh `360px`..`1280px`.
- Tambahkan assertion pada `scripts/build-gas.mjs` agar memastikan tag `styles.css`, `config.js`, `utils.js`, dan `app.js` benar-benar terganti.

- [ ] **Step 4: Jalankan build GAS dan verifikasi test lulus**

Run: `node scripts/build-gas.mjs; node --test tests/ui-contract.test.mjs tests/build-gas.test.mjs`
Expected: PASS 100% (0 fail).

- [ ] **Step 5: Commit**

```powershell
git add frontend/index.html frontend/styles.css scripts/build-gas.mjs tests/ui-contract.test.mjs tests/build-gas.test.mjs
git commit -m "feat: terapkan shell HTML dan sistem desain Hybrid Nimbus + Civic Light"
```

---

### Task 4: Kontroler SPA Beranda Nimbus, Profil Pimpinan/LHKPN, Standar Layanan Embed PDF, & Modal PDF Viewer

**Files:**
- Modify: `frontend/app.js`
- Test: `tests/app.test.mjs`

**Interfaces:**
- Consumes: `PPID_CONFIG`, `PPIDUtils` (termasuk `buildDrivePreviewUrl`, `parseHashRoute`), dan elemen DOM dari `frontend/index.html` (`#site-header`, `#pdf-preview-modal`).
- Produces (tambahan pada ekspor `PPIDApp`):
  - `renderPdfEmbedFrame(doc, options) -> string` (menghasilkan HTML `<iframe>` embed Drive `/preview` dengan dimensi eksplisit + tombol fallback *Buka di Tab Baru* & *Unduh PDF*, atau empty/error notice bila URL tidak valid).
  - `renderDocumentsList(docs, folderMeta, options) -> string` (setiap item dokumen menyediakan tombol **Baca (Embed)** dengan `data-preview-doc-id` & `data-preview-folder`, plus **Tab Baru** dan **Unduh**).
  - `renderBeranda`, `renderProfil`, `renderInformasiPublik`, `renderStandarLayanan` sesuai PRD Bagian 5 (Nimbus Hero + Liquid Glass Search + Suggestion Chips + Pause/Play + 4 Quick Cards + Split Real-Time Stats + Profil Pimpinan/LHKPN + 4 Prosedur Standar + Inline Embed PDF Standar Layanan + FAQ PPID BDK).

- [ ] **Step 1: Tulis unit test yang gagal pada `tests/app.test.mjs`**

Tambahkan test baru di `tests/app.test.mjs` (serta sesuaikan test lama yang mengecek nama kelas versi lama `.hero__grid`/`.hero__panel` ke kelas Nimbus `.nimbus-hero`/`.hero-composer`):
```js
test("Beranda memakai Nimbus Atmospheric Hero dengan Liquid Glass Search, chips, 4 kartu aksi cepat, tanpa pill beta berkedip", () => {
  const html = app.renderAppPage({ page: "beranda", tab: null, params: {} }, previewState, config);
  assert.ok(html.includes("nimbus-hero") && html.includes("hero-dither-canvas"));
  assert.ok(html.includes("hero-composer") && html.includes("global-search-form"));
  assert.ok(html.includes("hero-motion-toggle"));
  assert.ok(html.includes("quick-services"));
  assert.ok(html.includes("#permohonan/feedback"));
  assert.equal(html.includes("NOW IN BETA"), false);
  assert.equal(html.includes("\u2014"), false, "R-02: tanpa em dash");
});

test("renderPdfEmbedFrame memvalidasi URL Drive, men-escape judul XSS, dan menyediakan fallback Tab Baru serta Unduh", () => {
  const safeHtml = app.renderPdfEmbedFrame({
    id: "file123",
    name: "<script>x</script>SOP_PPID.pdf",
    previewUrl: "https://drive.google.com/file/d/file123/preview",
    viewUrl: "https://drive.google.com/file/d/file123/view",
    downloadUrl: "https://drive.google.com/uc?export=download&id=file123"
  });
  assert.ok(safeHtml.includes("<iframe") && safeHtml.includes("https://drive.google.com/file/d/file123/preview"));
  assert.equal(safeHtml.includes("<script>x</script>"), false);
  assert.ok(safeHtml.includes("&lt;script&gt;x&lt;/script&gt;SOP_PPID.pdf"));
  assert.ok(safeHtml.includes("Buka di Tab Baru") && safeHtml.includes("Unduh"));

  const badHtml = app.renderPdfEmbedFrame({ name: "Bad", previewUrl: "javascript:alert(1)" });
  assert.equal(badHtml.includes("<iframe"), false);
});

test("Standar Layanan menampilkan 4 prosedur termasuk Sengketa & Pengaduan, inline Embed PDF folder 06, dan FAQ PPID", () => {
  const stateWithSop = {
    ...previewState,
    previewMode: false,
    folders: {
      ...previewState.folders,
      standar: [{
        id: "sop01",
        name: "01_SOP_Layanan_PPID.pdf",
        sizeBytes: 120000,
        updatedAt: "2026-12-28T00:00:00Z",
        previewUrl: "https://drive.google.com/file/d/sop01/preview",
        viewUrl: "https://drive.google.com/file/d/sop01/view",
        downloadUrl: "https://drive.google.com/uc?export=download&id=sop01"
      }]
    }
  };
  const html = app.renderAppPage({ page: "standar-layanan", tab: null, params: {} }, stateWithSop, config);
  assert.ok(html.includes("Sengketa Informasi") && html.includes("Penyalahgunaan Wewenang"));
  assert.ok(html.includes("pdf-workspace") && html.includes("https://drive.google.com/file/d/sop01/preview"));
  assert.ok(html.includes("faq-list"));
});

test("Profil menyertakan slot Profil Pimpinan dan LHKPN serta tombol Baca (Embed) dokumen folder 01", () => {
  const html = app.renderAppPage({ page: "profil", tab: null, params: {} }, previewState, config);
  assert.ok(html.includes("LHKPN") && html.includes("JUARA"));
});
```

- [ ] **Step 2: Jalankan test untuk memastikan gagal sebelum implementasi**

Run: `node --test tests/app.test.mjs`
Expected: FAIL pada test baru.

- [ ] **Step 3: Implementasi Nimbus Hero, Dither Canvas, Embed PDF Viewer (Inline & Modal), Profil, Informasi Publik, dan Standar Layanan di `frontend/app.js`**

- Tambahkan `renderPdfEmbedFrame(doc, options)` dan ekspor pada `PPIDApp`.
- Perbarui `renderDocumentsList`: tambahkan tombol `<button type="button" class="btn btn--secondary btn--sm" data-preview-doc-id="..." data-preview-folder="...">Baca (Embed)</button>` di samping tautan *Tab Baru* dan *Unduh*.
- Implementasikan `renderBeranda` sesuai desain Hybrid Nimbus + 4 Quick Cards + Split Real-Time Stats (menampilkan `"Belum ada penilaian"` bila `feedbackCount === 0`) + daftar pintasan kategori.
- Implementasikan kanvas *ordered color-dither* ringan (`initHeroDitherCanvas`) pada `#hero-dither-canvas`: mendukung `HERO_BG_IMAGE_URL` bila diisi, tombol `#hero-motion-toggle` (Pause/Play), dan berhenti statis otomatis saat `prefers-reduced-motion: reduce`.
- Implementasikan pengelola modal `#pdf-preview-modal` (`openPdfModal`, `closePdfModal`, fokus otomatis ke tombol tutup, tutup via `Escape`/klik backdrop, pulihkan fokus ke pemicu).
- Implementasikan peralihan kelas `site-header--over-hero` pada `#site-header` berdasarkan rute aktif (`beranda`) dan posisi scroll, serta tutup menu drawer mobile dengan `Escape`.
- Perbarui `renderProfil` (tambah kartu Profil Instansi, Pimpinan, & slot LHKPN) dan `renderStandarLayanan` (Maklumat, Waktu/Biaya, 4 prosedur standar termasuk Sengketa & Pengaduan Wewenang, workspace inline Embed PDF folder `06` dengan seleksi dokumen aktif via `state.selectedStandarDocId`, serta FAQ PPID BDK `<details>`).
- Pastikan nol em dash (`—`) di seluruh copy UI `frontend/app.js`.

- [ ] **Step 4: Verifikasi syntax & test lulus**

Run: `node --check frontend/app.js; node --test tests/app.test.mjs`
Expected: PASS seluruh test di `tests/app.test.mjs`.

- [ ] **Step 5: Commit**

```powershell
git add frontend/app.js tests/app.test.mjs
git commit -m "feat: implementasi hero Nimbus, embed PDF Drive inline/modal, profil pimpinan, dan standar layanan"
```

---

### Task 5: Alur End-to-End Layanan Online (Timeline Status, Prefill Tiket, Form Feedback, & Laporan Audit ZI)

**Files:**
- Modify: `frontend/app.js`
- Test: `tests/app.test.mjs`
- Test: `tests/pages-redesign.test.mjs`

**Interfaces:**
- Consumes: `PPIDUtils.parseHashRoute`, `PPIDUtils.validateFeedbackForm`, `PPIDApp.postApiJson`, kontrak `action=status` & `action=submitFeedback` dari Task 2.
- Produces (tambahan pada `PPIDApp`):
  - `renderTicketTimeline(ticket, config) -> string` (merender progress timeline terstruktur untuk status Permohonan termasuk `Perlu Perbaikan` / `Perlu Perpanjangan` / `Ditolak` dan status Keberatan).
  - Sub-tab ke-4 pada `#permohonan`: `#permohonan/feedback` (`renderFeedbackForm(state, config)`), plus navigasi keyboard `tablist` (`ArrowLeft`/`ArrowRight`/`Home`/`End`).
  - `getPageTitle` mencakup tab `feedback` (`"Feedback Layanan | PPID Pelaksana BDK Bandung"`).
  - `#laporan` menampilkan rincian rata-rata Feedback (`Skor Keseluruhan`, `Kecepatan`, `Kemudahan`, `% Informasi Sesuai Penuh (Ya)`, `Jumlah Responden`) atau status kosong jujur saat responden 0.

- [ ] **Step 1: Tulis unit test yang gagal pada `tests/app.test.mjs` dan `tests/pages-redesign.test.mjs`**

Di `tests/app.test.mjs`:
```js
test("renderTicketTimeline dan Cek Status menampilkan progres end-to-end serta tombol kontekstual Feedback dan Keberatan", () => {
  const statusState = {
    ...previewState,
    previewMode: false,
    statusTicketQuery: "PPID-2026-0001",
    statusResult: {
      found: true,
      ticket: {
        ticketNumber: "PPID-2026-0001",
        type: "Permohonan Informasi",
        submittedAt: "2026-12-28 09:00:00",
        status: "Selesai",
        statusNote: "Jawaban resmi telah dikirim melalui email.",
        updatedAt: "2026-12-29 10:00:00",
        canSubmitFeedback: true,
        feedbackSubmitted: false,
        canFileObjection: true
      }
    }
  };
  const html = app.renderAppPage({ page: "permohonan", tab: "status", params: {} }, statusState, config);
  assert.ok(html.includes("ticket-timeline"));
  assert.ok(html.includes("#permohonan/feedback?tiket=PPID-2026-0001"));
  assert.ok(html.includes("#permohonan/keberatan?tiket=PPID-2026-0001"));
});

test("Tab Feedback Layanan merender form terverifikasi tiket+email dengan prefill dari hash params", () => {
  const html = app.renderAppPage(
    { page: "permohonan", tab: "feedback", params: { tiket: "PPID-2026-0007" } },
    previewState,
    config
  );
  assert.ok(html.includes('id="form-feedback"'));
  assert.ok(html.includes('value="PPID-2026-0007"'));
  assert.ok(html.includes('name="skor_keseluruhan"') && html.includes('name="skor_kecepatan"') && html.includes('name="skor_kemudahan"'));
  assert.ok(html.includes('name="informasi_sesuai"'));
});

test("Halaman Laporan menampilkan status jujur saat responden 0 dan rincian dimensi saat data nyata tersedia", () => {
  const emptyHtml = app.renderAppPage({ page: "laporan", tab: null, params: {} }, previewState, config);
  assert.ok(emptyHtml.includes("Belum ada penilaian"));

  const populatedState = {
    ...previewState,
    stats: {
      totalPermohonan: 4,
      prosesPermohonan: 1,
      selesaiPermohonan: 3,
      totalKeberatan: 1,
      feedbackCount: 2,
      feedbackAvgScore: 4.5,
      feedbackAvgSpeed: 4.0,
      feedbackAvgEase: 5.0,
      feedbackMatchPct: 100
    }
  };
  const popHtml = app.renderAppPage({ page: "laporan", tab: null, params: {} }, populatedState, config);
  assert.ok(popHtml.includes("4.5") && popHtml.includes("100%") && popHtml.includes("Informasi Sesuai Penuh"));
});
```

Di `tests/pages-redesign.test.mjs`, tambahkan assertion `app.getPageTitle({ page: "permohonan", tab: "feedback", params: {} }, config).includes("Feedback Layanan")`.

- [ ] **Step 2: Jalankan test untuk memastikan gagal sebelum implementasi**

Run: `node --test tests/app.test.mjs tests/pages-redesign.test.mjs`
Expected: FAIL pada test baru.

- [ ] **Step 3: Implementasi Timeline Status, Form Feedback, Prefill Hash Params, & Laporan Evaluasi ZI di `frontend/app.js`**

- Tambahkan `renderTicketTimeline(ticket, config)` dan ekspor pada `PPIDApp`.
- Tambahkan state `feedbackDraft`, `feedbackErrors`, `feedbackSubmitting`, `feedbackSuccess`.
- Pada `render()` / `hashchange`, baca `route.params.tiket` untuk otomatis mengisi `statusTicketQuery` (pada tab `status`), `keberatanDraft.nomor_tiket_permohonan` (pada tab `keberatan`), dan `feedbackDraft.nomor_tiket` (pada tab `feedback`) bila belum diisi manual.
- Tambahkan tab ke-4 `Feedback Layanan` pada `renderPermohonanSection`, implementasikan `renderFeedbackForm`, serta event handler submit `#form-feedback` yang memanggil `PPIDUtils.validateFeedbackForm` lalu `postApiJson(config.API_BASE_URL, { action: "submitFeedback", payload })` dan `loadBootstrap(true, true)` saat sukses.
- Tambahkan navigasi keyboard WAI-ARIA `tablist` (`ArrowLeft`/`ArrowRight`/`Home`/`End`) untuk `.tablist`.
- Perbarui `renderLaporan` menampilkan 4 kartu KPI tiket + seksi *Evaluasi Kepuasan Layanan (Feedback)* dengan angka nyata atau status kosong jujur.
- Perbarui `getPageTitle` untuk tab `feedback`.

- [ ] **Step 4: Verifikasi syntax & seluruh unit test lulus**

Run: `node --check frontend/app.js; node --test tests/*.test.mjs`
Expected: PASS seluruh suite test (0 fail).

- [ ] **Step 5: Commit**

```powershell
git add frontend/app.js tests/app.test.mjs tests/pages-redesign.test.mjs
git commit -m "feat: lengkapi alur end-to-end status timeline, form feedback, dan laporan evaluasi ZI"
```

---

### Task 6: Pembaruan Panduan Setup, Rebuild Bundler GAS, & Verifikasi Live Browser (`antislop` R-35)

**Files:**
- Modify: `docs/PANDUAN_SETUP_DAN_SERAH_TERIMA.md`
- Regenerate: `gas/Index.html` (via `node scripts/build-gas.mjs`)

**Interfaces:**
- Consumes: seluruh modul `frontend/*`, `gas/Code.gs`, dan `scripts/build-gas.mjs`.
- Produces: panduan operasional terbaru untuk root folder Drive `197if6zg0AQswY7bZEhXQVUgYtA94Vs5p`, `gas/Index.html` tersinkron, dan bukti verifikasi test + klik-uji browser desktop & mobile.

- [ ] **Step 1: Perbarui `docs/PANDUAN_SETUP_DAN_SERAH_TERIMA.md`**

Pastikan panduan mencakup:
- Tautan folder Drive sementara (`https://drive.google.com/drive/u/2/folders/197if6zg0AQswY7bZEhXQVUgYtA94Vs5p`) dan cara menjalankan helper opsional `setupWorkspaceFolders()` atau setup manual 2 jalur Drive termasuk `Jawaban_Permohonan_Private/`.
- SOP Upload PDF untuk SOP, Alur Layanan, Tata Cara Sengketa/Pengaduan Wewenang, dan Maklumat ke folder `06_Standar_Layanan_dan_SOP` agar otomatis tampil sebagai Embed PDF di website.
- SOP harian petugas memproses status `Verifikasi`, `Perlu Perbaikan`, mengisi `Link_Jawaban_Resmi` / `Link_Tanggapan_Resmi` (`<= 15 MB` untuk lampiran otomatis email), mencentang `Kirim_Email_Status`, dan memantau tab `Feedback`.
- Pengingat menghapus trigger `handleSheetEdit` akun lama saat transfer kepemilikan dari `bdkbdg82@gmail.com` ke akun resmi PPID.
- Nol em dash (R-02).

- [ ] **Step 2: Rebuild `gas/Index.html` dan jalankan seluruh syntax check + unit test**

Run:
```powershell
node --check frontend/config.js
node --check frontend/utils.js
node --check frontend/app.js
node --check scripts/build-gas.mjs
node scripts/build-gas.mjs
node --test tests/*.test.mjs
```
Expected: exit code `0`, `gas/Index.html` terbarui, 100% unit test lulus (0 fail, 0 skipped).

- [ ] **Step 3: Jalankan server statis lokal sementara dan verifikasi klik-uji di browser (Desktop 1280px & Mobile 360px, patuh `antislop` R-35)**

- Jalankan server statis lokal sementara pada `frontend/` (`npx`/`node` one-liner static server) dan buka via `browser` subagent.
- Verifikasi langsung:
  1. Console errors = `0`.
  2. Beranda desktop (`1280px`) & mobile (`360px`): Nimbus Hero tampil tajam, tidak ada horizontal overflow (`scrollWidth <= innerWidth`), tombol Pause/Play bekerja, kotak pencarian Liquid Glass & chips berfungsi memfilter dokumen/navigasi, 4 kartu aksi cepat berfungsi.
  3. Klik seluruh 6 menu navigasi utama, 5 sub-tab Informasi Publik, 4 sub-tab Layanan Online (termasuk prefill `#permohonan/feedback?tiket=PPID-2026-0001`), validasi error form kosong (Permohonan, Keberatan, Feedback), FAQ accordion di Standar Layanan, serta buka/tutup modal Embed PDF (termasuk tombol `Escape`).
  4. Matikan server lokal sementara setelah verifikasi selesai.

- [ ] **Step 4: Commit akhir**

```powershell
git add docs/PANDUAN_SETUP_DAN_SERAH_TERIMA.md gas/Index.html
git commit -m "docs: perbarui panduan setup PRD v2 dan sinkronkan gas/Index.html"
```
