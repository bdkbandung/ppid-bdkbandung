# Portal Website PPID Pelaksana BDK Bandung Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun aplikasi portal **PPID Pelaksana BDK Bandung** yang portabel (HTML/CSS/JS standar), terhubung ke **7 folder Google Drive Publik** dan **Google Sheets + Drive Private** melalui **Google Apps Script JSON API**, siap dipasang di **Google Sites (*Full Page Embed*)** dengan akun awal `bdkbdg82@gmail.com` serta siap dimigrasi ke server sendiri kapan saja.

**Architecture:** Frontend dibangun sebagai aplikasi web statis tanpa dependensi npm (`frontend/index.html`, `styles.css`, `config.js`, `utils.js`, `app.js`) menggunakan sistem desain `ui-ux-pro-max` (*Accessible & Ethical + Minimalism & Swiss Style*), berkomunikasi dengan backend tunggal `gas/Code.gs` via kontrak JSON API (`GET ?action=bootstrap|status` dengan fallback JSONP, dan `POST` `Content-Type: text/plain;charset=utf-8`). Script bundler `scripts/build-gas.mjs` menyatukan aset `frontend/` menjadi `gas/Index.html` agar `Code.gs` dapat menayangkannya langsung melalui `HtmlService` di Google Sites tanpa `google.script.run` atau tag template server Apps Script.

**Tech Stack:** Vanilla HTML5, CSS3, Vanilla JS (ES2020+, UMD global pattern agar jalan di browser/`file://` maupun Node `node --test`), Google Apps Script (V8 runtime), Google Drive, Google Sheets, `MailApp`, `LockService`, `CacheService`, Node.js 26 (`node --test`).

**Spec:** [2026-12-28-ppid-bdk-bandung-design.md](file:///C:/Users/Fauzan/.gemini/antigravity/scratch/ppid-bdk-bandung/docs/superpowers/specs/2026-12-28-ppid-bdk-bandung-design.md)

## Global Constraints

- Tanpa dependensi npm eksternal dan tanpa build framework berat; semua berjalan dengan HTML/CSS/JS standar dan Node.js bawaan.
- Tidak boleh memakai `google.script.run` atau template server `<?!= ?>` di frontend agar folder `frontend/` 100% portabel ke Apache/Nginx/cPanel.
- Seluruh aset visual mengikuti `ui-ux-pro-max` (*Government/Public Service*): palet emerald-teal `#0D5C56` + slate kontras tinggi + gold `#B45309`, tipografi `Lexend` + `Source Sans 3` + `JetBrains Mono`, focus ring `3px`, skip link, tanpa emoji sebagai ikon UI (pakai inline SVG seragam), dan target sentuh mobile `>= 44px`.
- Privasi & keamanan: Spreadsheet respon & lampiran identitas (KTP/Surat Kuasa/Akta) wajib berada di folder Drive Private; endpoint `action=status` tidak boleh mengembalikan PII; batas unggah `<= 2 MB` per file (`PDF`, `JPG`, `JPEG`, `PNG`).
- Apps Script traps wajib dihindari: gunakan `SpreadsheetApp.openById()`, `LockService.getScriptLock()`, `Utilities.formatDate(..., tz, ...)`, cek `MailApp.getRemainingDailyQuota()`, batas ukuran entri `CacheService` (`< 95000` chars), serta **installable `onEdit` trigger** (`handleSheetEdit`) dengan checkbox `Kirim_Email_Status`.

## Review Focus

1. **Injeksi HTML / XSS dari nama file Google Drive atau catatan Sheets** — `escapeHtml()` harus menetralkan `<`, `>`, `&`, `"`, `'` pada daftar dokumen, pencarian global, dan kartu status tiket (Task 2 & Task 4).
2. **Injeksi script via parameter JSONP `callback`** — `Code.gs` harus memvalidasi pola `callback` (`^[A-Za-z_$][A-Za-z0-9_$.]*$`) atau menolak callback tidak valid ke respons JSON biasa (Task 5).
3. **Pengunggahan file tidak valid atau slot dokumen PERKI SLIP tidak lengkap (`kelompok` / `badan_hukum`)** — validasi di `utils.js` (Task 2) dan `Code.gs` (Task 5) harus menolak MIME di luar PDF/JPG/PNG, ukuran `> 2 MB`, atau slot wajib yang kosong dengan pesan error bahasa Indonesia yang jelas.
4. **Balapan tiket bersamaan (`doPost`) dan email tak sengaja terkirim saat edit Sheet** — `Code.gs` harus mengunci penomoran tiket dengan `LockService`, dan `handleSheetEdit` tidak boleh mengirim email saat `Status`/`Keterangan_Status` diubah sebelum checkbox `Kirim_Email_Status` dicentang `true` (Task 5).
5. **Kuota `MailApp` habis, payload `CacheService > 95 KB`, atau urutan `</script>` di bundle GAS** — `Code.gs` harus tetap menyimpan tiket dan menyentuh `Notifikasi_Terakhir` dengan aman saat `getRemainingDailyQuota() <= 0`, melewati cache jika ukuran JSON `>= 95000`, dan `build-gas.mjs` harus meng-escape `</script` di inline JS (Task 5 & Task 6).

---

### Task 1: Project Scaffolding, `package.json`, dan `frontend/config.js`

**Files:**
- Create: `package.json`
- Create: `frontend/config.js`
- Test: `tests/config.test.mjs`

**Interfaces:**
- Consumes: —
- Produces: `window.PPID_CONFIG` / `module.exports` dari `frontend/config.js` berisi `INSTITUTION`, `LINKS`, `SERVICE_INFO`, `MAKLUMAT`, `OFFICIALS`, `FOLDERS` (7 entri dengan `key`, `title`, `shortTitle`, `description`, `emptyMessage`), `PERKI_CATEGORIES`, `KEBERATAN_REASONS`, `LIMITS` (`maxFileSizeBytes: 2097152`, `allowedMimeTypes`, `allowedExtensions`), dan `API_BASE_URL`.

- [ ] **Step 1: Write the failing test**

Buat `tests/config.test.mjs` yang mengimpor `frontend/config.js` via `createRequire`:
```js
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const config = require("../frontend/config.js");

test("PPID_CONFIG memiliki 7 folder publik dan konfigurasi PERKI lengkap", () => {
  assert.equal(config.FOLDERS.length, 7);
  assert.deepEqual(
    config.FOLDERS.map((f) => f.key),
    ["profil", "dip", "berkala", "sertaMerta", "setiapSaat", "standar", "laporan"]
  );
  assert.equal(config.LIMITS.maxFileSizeBytes, 2 * 1024 * 1024);
  assert.deepEqual(Object.keys(config.PERKI_CATEGORIES), ["perorangan", "kelompok", "badan_hukum"]);
  assert.ok(config.ADMIN_EMAIL_PLACEHOLDER.includes("bdkbdg82@gmail.com"));
  assert.equal(config.LINKS.mainSite, "https://bdkbandung.kemenag.go.id/");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/config.test.mjs`
Expected: FAIL with `Cannot find module '../frontend/config.js'`

- [ ] **Step 3: Implement `package.json` and `frontend/config.js`**

Buat `package.json` dengan `"type": "module"` dan script `"test": "node --test tests/*.test.mjs"` serta `"build:gas": "node scripts/build-gas.mjs"`.
Buat `frontend/config.js` memakai pola UMD `(function (root) { ... })` yang mendefinisikan seluruh metadata resmi PPID Pelaksana BDK Bandung (placeholder kontak, jam layanan `Senin–Jumat, 08.00–16.00 WIB` berpenanda `[Sesuaikan jika berbeda]`, susunan pejabat `OFFICIALS`, teks `MAKLUMAT`, 7 definisi `FOLDERS` termasuk pesan status resmi untuk `sertaMerta`, skema `PERKI_CATEGORIES` dengan daftar slot file wajib/opsional, 7 alasan keberatan UU KIP Pasal 35, `API_BASE_URL: ""`, dan `ADMIN_EMAIL_PLACEHOLDER: "bdkbdg82@gmail.com"`).

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/config.test.mjs`
Expected: PASS (1/1 passed)

---

### Task 2: Pure Utilities, Pencarian, & Validasi Form PERKI (`frontend/utils.js`)

**Files:**
- Create: `frontend/utils.js`
- Test: `tests/utils.test.mjs`

**Interfaces:**
- Consumes: `PPID_CONFIG` (`LIMITS`, `PERKI_CATEGORIES`)
- Produces (`window.PPIDUtils` / `module.exports`):
  - `escapeHtml(value: unknown) -> string`
  - `formatFileSize(bytes: number) -> string`
  - `formatDateId(dateInput: string) -> string`
  - `parseHashRoute(hash: string) -> { page: string, tab: string | null }`
  - `filterDocuments(foldersObj: Record<string, Array>, query: string, folderKey?: string) -> Array`
  - `isTicketFormatValid(ticketNumber: string) -> boolean`
  - `validatePermohonanForm(fields: object, filesBySlot: Record<string, object|null>, config: object) -> { valid: boolean, errors: Record<string, string> }`
  - `validateKeberatanForm(fields: object, fileObj: object|null, config: object) -> { valid: boolean, errors: Record<string, string> }`

- [ ] **Step 1: Write the failing tests**

Buat `tests/utils.test.mjs` dengan unit test untuk:
- `escapeHtml` menetralkan `<script>alert("x")</script>&'` (Review Focus #1).
- `parseHashRoute` memetakan `#informasi/berkala` -> `{ page: "informasi", tab: "berkala" }`, `#permohonan/status` -> `{ page: "permohonan", tab: "status" }`, string kosong/tak dikenal -> `{ page: "beranda", tab: null }`.
- `filterDocuments` mencari lintas 7 folder (case-insensitive) dan menyertakan `folderKey` asal.
- `validatePermohonanForm` menolak: email invalid, honeypot terisi, ukuran file `> 2 * 1024 * 1024`, tipe file `.docx`, serta slot wajib hilang pada `perorangan` (`ktp`), `kelompok` (`surat_kuasa`, `ktp_penerima_kuasa`, `ktp_pemberi_kuasa`), dan `badan_hukum` (`akta_kemenkumham`, `ktp_pengurus`, sedangkan `surat_kuasa` opsional) — dan menerima kiriman valid untuk ketiganya (Review Focus #3).
- `validateKeberatanForm` memvalidasi field wajib dan menolak lampiran > 2 MB.
- `isTicketFormatValid` menerima `PPID-2026-0001` dan `KEB-2026-0012`, menolak input acak.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/utils.test.mjs`
Expected: FAIL with `Cannot find module '../frontend/utils.js'`

- [ ] **Step 3: Implement `frontend/utils.js`**

Implementasikan fungsi murni di `frontend/utils.js` dengan UMD export (`root.PPIDUtils` & `module.exports`). Pastikan pesan error eksplisit dalam bahasa Indonesia dan validasi ekstensi menerima `.pdf`, `.jpg`, `.jpeg`, `.png` (baik cek MIME maupun ekstensi saat MIME browser kosong).

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/utils.test.mjs`
Expected: PASS (all tests passed)

---

### Task 3: Semantic HTML Shell & `ui-ux-pro-max` Accessible Design System (`frontend/index.html`, `frontend/styles.css`)

**Files:**
- Create: `frontend/index.html`
- Create: `frontend/styles.css`
- Test: `tests/ui-contract.test.mjs`

**Interfaces:**
- Consumes: `frontend/config.js`, `frontend/utils.js`, `frontend/app.js`
- Produces: Struktur DOM aksesibel (`#skip-link`, `<header>`, `<nav id="main-nav">`, `<main id="main-content" tabindex="-1">`, `<footer>`), Google Fonts (`Lexend`, `Source Sans 3`, `JetBrains Mono`), CSS tokens & responsive layout Google Sites *Full Page Embed*.

- [ ] **Step 1: Write the failing test**

Buat `tests/ui-contract.test.mjs` yang membaca `frontend/index.html` dan `frontend/styles.css` untuk memverifikasi kontrak desain `ui-ux-pro-max` & spec:
- `index.html` memuat skip link, `<main`, `<nav`, `<footer`, Google Fonts `Lexend` + `Source+Sans+3`, tidak memuat `google.script.run` atau `<?`, tidak memakai emoji struktural pada navigasi, dan menautkan `config.js`, `utils.js`, `app.js`.
- `styles.css` mendefinisikan token `--color-primary: #0D5C56`, `:focus-visible`, `@media (prefers-reduced-motion: reduce)`, aturan `min-height: 44px` untuk target sentuh tombol/navigasi, dan `overflow-wrap: anywhere` untuk nama file panjang.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/ui-contract.test.mjs`
Expected: FAIL with `ENOENT: no such file or directory`

- [ ] **Step 3: Implement `frontend/index.html` and `frontend/styles.css`**

Susun `frontend/index.html` dengan kerangka bersih dan loading awal yang ramah, serta `frontend/styles.css` mengikuti sistem desain `ui-ux-pro-max` (komponen kartu, tab aksesibel, tabel/daftar dokumen responsif, form dinamis 3 kategori PERKI, error summary box, badge status, stepper 4 langkah, dan drawer navigasi mobile).

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/ui-contract.test.mjs`
Expected: PASS

---

### Task 4: Frontend Application Controller, Router, API Client, & 6 Rumah UI (`frontend/app.js`)

**Files:**
- Create: `frontend/app.js`
- Modify: `tests/ui-contract.test.mjs` (tambah verifikasi sintaks `node --check` + perilaku DOM rendering dasar atau JSDOM-free state checks jika relevan)
- Test: `tests/app.test.mjs`

**Interfaces:**
- Consumes: `window.PPID_CONFIG`, `window.PPIDUtils`
- Produces: Kontroler SPA (`window.PPIDApp`) yang meng-export fungsi pembuat HTML/payload murni untuk diuji (`renderDocumentsList`, `buildSubmissionPayload`, `fetchApiGetWithFallback`) dan menginisialisasi event router, pencarian global, 6 halaman, 5 sub-tab Informasi Publik, 3 sub-tab Permohonan/Keberatan/Cek Status, konversi `FileReader` ke base64, serta state error/loading aksesibel (`role="alert" tabindex="-1"`, `aria-busy`).

- [ ] **Step 1: Write the failing test**

Buat `tests/app.test.mjs` yang mengimpor `frontend/app.js` (dengan `globalThis.PPID_CONFIG` dan `globalThis.PPIDUtils` terpasang) untuk memverifikasi:
- `renderDocumentsList([], config.FOLDERS[3])` untuk `sertaMerta` menghasilkan kotak status resmi (`emptyMessage`) dan bukan state rusak.
- `renderDocumentsList([{ id: "1", name: "<img src=x onerror=alert(1)>.pdf", sizeBytes: 1024, updatedAt: "2026-12-28", viewUrl: "https://drive.google.com/file/d/1/view", downloadUrl: "https://drive.google.com/uc?export=download&id=1" }], config.FOLDERS[0])` meng-escape nama file (Review Focus #1).
- `buildSubmissionPayload` menyertakan `action`, `payload`, `files` (dengan konten base64 bersih tanpa prefix `data:...;base64,`).
- `fetchApiGetWithFallback` otomatis memanggil fallback JSONP saat `fetch` melempar TypeError (simulasi CORS/origin ketat).
- Apabila `API_BASE_URL` belum diisi (`""`), aplikasi menampilkan mode pratinjau yang jelas tanpa crash saat render 6 Rumah.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/app.test.mjs`
Expected: FAIL with `Cannot find module '../frontend/app.js'`

- [ ] **Step 3: Implement `frontend/app.js`**

Tulis `frontend/app.js` dengan seluruh renderer untuk 6 Rumah Utama (`Beranda`, `Profil PPID`, `Informasi Publik` [5 sub-tab], `Standar Layanan`, `Permohonan & Keberatan` [3 sub-tab dengan upload PERKI dinamis + Cek Status Tiket], `Laporan Layanan`), delegasi event, manajemen fokus aksesibel setelah berpindah tab/submit gagal, serta fallback mode pratinjau ketika `API_BASE_URL` masih kosong.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/app.test.mjs`
Expected: PASS

---

### Task 5: Google Apps Script Backend (`gas/Code.gs`, `gas/appsscript.json`)

**Files:**
- Create: `gas/appsscript.json`
- Create: `gas/Code.gs`
- Test: `tests/gas.test.mjs`

**Interfaces:**
- Consumes: Drive folders (`01`..`07` IDs di `GAS_CONFIG`), Private Spreadsheet ID, Private `Lampiran_Permohonan` & `Lampiran_Keberatan` Folder IDs.
- Produces:
  - `doGet(e)` (`HtmlService` atau JSON/JSONP `action=ping`, `action=bootstrap`, & `action=status`; bila folder ID masih placeholder/kosong saat smoke test awal, kembalikan array kosong `[]` tanpa crash)
  - `doPost(e)` (`action=submitPermohonan` & `action=submitKeberatan`)
  - `setupDatabase()` (inisialisasi 2 tab, 20 & 14 kolom header, validasi dropdown `Status`, checkbox `Kirim_Email_Status`, & installable `onEdit` trigger `handleSheetEdit`)
  - `handleSheetEdit(e)` (auto-fill `Updated_At`, clear cache statistik `#laporan`, dan kirim email pembaruan status ke pemohon hanya saat `Kirim_Email_Status === true`, lalu reset checkbox ke `false` & catat `Notifikasi_Terakhir`)

- [ ] **Step 1: Write the failing test**

Buat `tests/gas.test.mjs` yang memuat `gas/Code.gs` ke dalam `vm.createContext` dengan mock GAS globals (`DriveApp`, `SpreadsheetApp`, `LockService`, `CacheService`, `MailApp`, `ScriptApp`, `Utilities`, `HtmlService`, `ContentService`, `Session`) untuk memverifikasi:
- `doGet({})` mengembalikan `HtmlService` dengan `XFrameOptionsMode.ALLOWALL`.
- `doGet({ parameter: { action: "bootstrap" } })` membaca 7 folder Drive, menyaring file non-trashed, menghitung statistik dari Sheet, dan menyimpan ke `CacheService` hanya bila ukuran `< 95000` (Review Focus #5).
- `doGet({ parameter: { action: "bootstrap", callback: "alert(1)//" } })` menolak callback berbahaya dan mengembalikan JSON biasa, sedangkan `callback: "__ppidCb_1"` mengembalikan JSONP valid (Review Focus #2).
- `doGet({ parameter: { action: "status", ticket: "PPID-2026-0001" } })` mengembalikan status sanitasi tanpa `Nama_Lengkap`, `Email`, `No_HP`, `No_Identitas`, atau `Link_Folder_Lampiran`.
- `doPost` `submitPermohonan` menolak honeypot terisi, menolak file `> 2 MB`, menolak rate-limit `> 5` kiriman/jam, membuat nomor tiket unik dengan `LockService`, menyimpan file ke subfolder Private baru, tidak crash bila `MailApp.getRemainingDailyQuota() === 0` (Review Focus #3, #4, #5).
- `handleSheetEdit` saat `Status` atau `Keterangan_Status` diedit: mengisi `Updated_At` dan menghapus cache, tetapi **tidak** memanggil `MailApp.sendEmail`; saat `Kirim_Email_Status` dicentang `true`: memanggil `MailApp.sendEmail`, mereset checkbox ke `false`, dan mengisi `Notifikasi_Terakhir` (Review Focus #4).
- `setupDatabase()` idempoten membuat header, dropdown, checkbox, dan mendaftarkan trigger `handleSheetEdit` tanpa duplikasi.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/gas.test.mjs`
Expected: FAIL with `ENOENT: no such file or directory, open '.../gas/Code.gs'`

- [ ] **Step 3: Implement `gas/appsscript.json` and `gas/Code.gs`**

Tulis `gas/appsscript.json` (runtime `"V8"`, timeZone `"Asia/Jakarta"`, `webapp`: `ANYONE_ANONYMOUS` + `USER_DEPLOYING`, scopes `drive`, `spreadsheets`, `script.send_mail`, `script.scriptapp`).
Tulis `gas/Code.gs` dengan pemisahan helper internal bersuffix `_` (`fixing-apps-script`), `LockService`, `Utilities.formatDate`, `CacheService` TTL 120s, guard ukuran cache `< 95000`, `MailApp.getRemainingDailyQuota()`, template email profesional PPID BDK Bandung (tanda terima awal + notifikasi admin + update status), dan fungsi `setupDatabase()` / `handleSheetEdit(e)` yang idempoten.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --check gas/Code.gs && node --test tests/gas.test.mjs`
Expected: PASS

---

### Task 6: GAS Bundler (`scripts/build-gas.mjs`) & Integrasi `gas/Index.html`

**Files:**
- Create: `scripts/build-gas.mjs`
- Create: `gas/Index.html` (generated)
- Test: `tests/build-gas.test.mjs`

**Interfaces:**
- Consumes: `frontend/index.html`, `frontend/styles.css`, `frontend/config.js`, `frontend/utils.js`, `frontend/app.js`
- Produces: `bundleForGas(frontendDir) -> string` dan file `gas/Index.html` tunggal yang siap di-copy-paste ke editor Apps Script.

- [ ] **Step 1: Write the failing test**

Buat `tests/build-gas.test.mjs` yang menguji:
- `build-gas.mjs` menghasilkan `gas/Index.html` yang berisi inline `<style>` dan inline `<script>` (tidak ada referensi file lokal `./styles.css` atau `./app.js`).
- Output tetap mempertahankan tag Google Fonts (`Lexend` + `Source Sans 3`), tidak mengandung `google.script.run` maupun `<?`, serta lolos uji `escapeScriptCloseTags` bila string input mengandung `</script>` (Review Focus #5).

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/build-gas.test.mjs`
Expected: FAIL with `Cannot find module '../scripts/build-gas.mjs'`

- [ ] **Step 3: Implement `scripts/build-gas.mjs` and generate `gas/Index.html`**

Tulis `scripts/build-gas.mjs` yang membaca file di `frontend/`, mengganti tag `<link rel="stylesheet" href="./styles.css"...>` dengan `<style>...</style>`, mengganti tag `<script defer src="..."></script>` dengan `<script>...</script>` (mengganti `</script` di dalam kode dengan `<\/script` agar parser HTML tidak terpotong), lalu menulis `gas/Index.html`. Jalankan `node scripts/build-gas.mjs`.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/build-gas.test.mjs`
Expected: PASS

---

### Task 7: Panduan Setup & Serah Terima (`docs/PANDUAN_SETUP_DAN_SERAH_TERIMA.md`) & Full Verification

**Files:**
- Create: `docs/PANDUAN_SETUP_DAN_SERAH_TERIMA.md`

**Interfaces:**
- Consumes: Seluruh arsitektur `frontend/`, `gas/`, dan `scripts/build-gas.mjs` yang sudah teruji.
- Produces: Panduan operasional bahasa Indonesia siap pakai untuk:
  1. Setup struktur Google Drive (7 folder publik dengan 1x izin di folder induk + folder Private) dengan `bdkbdg82@gmail.com`.
  2. Setup Google Spreadsheet (`PPID_BDK_Bandung_Database`), deploy Apps Script (`Code.gs`, `Index.html`, `appsscript.json`), jalankan `setupDatabase()`, tes Incognito URL `/exec`, dan isi `API_BASE_URL`.
  3. Pemasangan di Google Sites (*Pages -> New full page embed*) dan penautan dari `https://bdkbandung.kemenag.go.id/`.
  4. SOP singkat Tim Pengelola (upload PDF tanpa sentuh web, ubah `Status` + centang `Kirim_Email_Status`, transfer ownership akun nanti, dan langkah migrasi folder `frontend/` ke server sendiri).

- [ ] **Step 1: Write `docs/PANDUAN_SETUP_DAN_SERAH_TERIMA.md`**

Tulis panduan langkah demi langkah yang jelas, praktis, tanpa istilah membingungkan untuk admin non-teknis, dengan referensi tepat ke nama folder, nama fungsi (`setupDatabase`), nama kolom Sheets (`Kirim_Email_Status`), dan perintah build (`npm run build:gas` / `node scripts/build-gas.mjs`).

- [ ] **Step 2: Run full project verification suite**

Run: `node --check frontend/config.js; node --check frontend/utils.js; node --check frontend/app.js; node --check gas/Code.gs; node --check scripts/build-gas.mjs; node scripts/build-gas.mjs; node --test tests/*.test.mjs`
Expected: Exit code 0, semua file lolos syntax check, `gas/Index.html` terbarui, dan seluruh unit tests pada `tests/*.test.mjs` PASS tanpa error atau skip.
