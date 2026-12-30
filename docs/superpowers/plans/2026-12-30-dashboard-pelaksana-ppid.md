# Dashboard Pelaksana PPID (`gas-admin/`) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (inline execution) or superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun dan men-deploy Dashboard Pelaksana PPID (`gas-admin/`) sebagai project Google Apps Script terpisah non-`Anyone` dengan 4 tab (Permohonan, Keberatan, Feedback & Rekap ZI, serta Pengaturan Portal/Pejabat/Media) yang terhubung ke Google Sheets & Drive BDK Bandung yang sudah aktif.

**Architecture:** `gas-admin/` berisi 3 file mandiri (`appsscript.json`, `Code.gs`, `Admin.html`) yang di-deploy di dalam folder `PPID_BDK_Bandung_Internal_Tim` dengan akses `MYSELF` (`bdkbdg82@gmail.com`) ditambah whitelist server-side `admin_emails` di tab `Pengaturan_Portal`. Seluruh mutasi menggunakan baca/tulis berbasis header kolom, validasi magic bytes untuk upload PDF/gambar, penyimpanan jawaban ke `Jawaban_Permohonan_Private` tanpa mengubah izin Drive, pengiriman email via `MailApp`, dan penyegaran cache API publik via `UrlFetchApp`.

**Tech Stack:** Google Apps Script V8 (`HtmlService`, `SpreadsheetApp`, `DriveApp`, `MailApp`, `UrlFetchApp`, `LockService`, `Session`), Vanilla HTML5/CSS3/ES5-compatible JS dalam `gas-admin/Admin.html`, Node.js built-in test runner (`node:test`, `node:assert/strict`).

**Spec:** [2026-12-30-dashboard-pelaksana-ppid-design.md](file:///D:/Fauzan/Project%20PPID%20BDK%20Bandung/docs/superpowers/specs/2026-12-30-dashboard-pelaksana-ppid-design.md)

## Global Constraints

- Lokasi repo: `D:\Fauzan\Project PPID BDK Bandung`, dikerjakan di branch `feat/dashboard-pelaksana-ppid`.
- Resource Google eksisting yang dipakai ulang:
  - `SPREADSHEET_ID`: `1R0FKFfhnBGtZoN6kJCnagqRfJ_nGAoVgOTPsuFvRRD8`
  - `INTERNAL_ROOT_ID`: `1ffIXYY0OVyj2luf0-XbzVOb5s1sRKme9`
  - `JAWABAN_PRIVATE_FOLDER_ID`: `1i6-ErFb7L4OCeFr9pcvbuExqjl7bhaQL`
  - `PUBLIC_ASSETS_FOLDER_ID`: `111vEn4_dBUtEk00oTYTFtw0OYQfERhTs`
  - `PUBLIC_API_URL`: `https://script.google.com/macros/s/AKfycbzz0Q_R597V7TYgEOqh9smKfrHGu1qzw2aF6oqvnuoNJhRe6hT-1VDVk3oT6zRS8SH3/exec`
  - `PORTAL_PUBLIC_URL`: `https://bdkbandung.github.io/ppid-bdkbandung/`
- `gas-admin/appsscript.json` WAJIB memakai `access: "MYSELF"` (BUKAN `ANYONE_ANONYMOUS`) dan menyertakan scope `userinfo.email`.
- Aturan `antislop` (Mode DURING aktif): nol em dash (R-02), target sentuh minimal `44px` & nol horizontal overflow di `360px` (R-03), WCAG AA contrast (R-25), `cursor: pointer` & fokus keyboard jelas (R-32/R-39), nol data fiktif (R-17/R-38), dan verifikasi langsung di browser (R-35).

## Review Focus

1. **Akun non-admin / sesi anonim memanggil `doGet` atau fungsi server `google.script.run`:** `assertAdminAuthorized_` wajib menolak sebelum menyentuh Spreadsheet/Drive dan tidak membocorkan data tiket apa pun.
2. **Upload PDF palsu (misal HTML disamarkan `.pdf`), PDF > 15 MB, atau URL folder Drive pada jawaban tiket:** `updateTicketResponse` wajib memvalidasi magic bytes `%PDF-`, menolak > 15 MB, menolak URL folder Drive, dan tidak mengubah izin folder `Jawaban_Permohonan_Private`.
3. **Pengiriman email ketika kuota harian Gmail = 0 atau `MailApp.sendEmail` melempar error:** `updateTicketResponse` tetap menyimpan status/link jawaban ke Sheets, mencatat pesan error akurat pada `Notifikasi_Terakhir`, dan mengembalikan status jelas ke UI tanpa kehilangan perubahan.
4. **Formula injection pada catatan/nama pejabat/ekspor CSV Feedback:** nilai yang diawali `=`, `+`, `-`, `@` wajib dinetralkan saat ditulis ke Sheets maupun saat diunduh sebagai CSV oleh admin.
5. **Upload gambar aset (`00_Aset_Gambar_Portal`) atau PDF publik (`01`-`07`) ke target folder tidak dikenal:** `uploadDriveAsset` wajib menolak `targetKey` di luar whitelist folder yang diizinkan dan memvalidasi magic bytes gambar (`JPG`/`PNG`/`WEBP`) atau PDF (`%PDF-`).

---

### Task 1: Manifest & Backend `gas-admin/Code.gs` (TDD)

**Files:**
- Create: `gas-admin/appsscript.json`
- Create: `gas-admin/Code.gs`
- Test: `tests/gas-admin.test.mjs`

**Interfaces:**
- Produces server functions callable via `google.script.run`:
  - `doGet()` -> `HtmlOutput` (Admin UI jika authorized, halaman 403 Akses Dibatasi jika tidak).
  - `getAdminBootstrap()` -> `{ ok, userEmail, adminEmails, remainingMailQuota, portalUrl, spreadsheetUrl, publicDriveUrl, permohonan, keberatan, feedback, feedbackSummary, settings, officials, news, publicFolders }`.
  - `updateTicketResponse(input)` -> `{ ok, ticketNumber, status, answerLink, emailSent, notifText, updatedAt, cacheRefreshed }`.
  - `savePortalSettings(updates)` -> `{ ok, updatedCount, cacheRefreshed }`.
  - `saveOfficialRecord(record)` -> `{ ok, rowNumber, cacheRefreshed }`.
  - `saveBeritaRecord(record)` -> `{ ok, rowNumber, cacheRefreshed }`.
  - `uploadDriveAsset(input)` -> `{ ok, fileId, fileName, viewUrl, previewUrl, imageUrl, targetKey, cacheRefreshed }`.
  - `refreshPublicPortalCache()` -> `{ ok, refreshed, detail }`.

- [ ] **Step 1:** Tulis unit test RED pada `tests/gas-admin.test.mjs` mencakup manifest non-`Anyone`, otorisasi whitelist + blokir non-admin, `getAdminBootstrap`, `updateTicketResponse` (upload PDF ke `Jawaban_Permohonan_Private` + lampiran email + tolak > 15 MB + tolak fake PDF + tolak URL folder + update Keberatan), `savePortalSettings`/`saveOfficialRecord`/`saveBeritaRecord` (termasuk netralisasi formula injection), dan `uploadDriveAsset` (`00_Aset_Gambar_Portal` + `01`-`07` PDF + tolak folder liar).
- [ ] **Step 2:** Jalankan `node --test tests/gas-admin.test.mjs` -> konfirmasi FAIL.
- [ ] **Step 3:** Implementasikan `gas-admin/appsscript.json` dan `gas-admin/Code.gs`.
- [ ] **Step 4:** Jalankan `node --test tests/*.test.mjs` -> konfirmasi seluruh suite PASS (0 fail).
- [ ] **Step 5:** Commit Task 1.

---

### Task 2: Antarmuka 4 Tab `gas-admin/Admin.html` (TDD + Kontrak `antislop`)

**Files:**
- Create: `gas-admin/Admin.html`
- Test: `tests/gas-admin.test.mjs` (tambah kontrak HTML/CSS/JS & fungsi pembantu CSV/escape)

**Interfaces:**
- Consumes: seluruh fungsi server `gas-admin/Code.gs` via `google.script.run` (dengan guard ramah jika dibuka lokal untuk preview).
- Produces: antarmuka 4 tab responsif (`Permohonan`, `Keberatan`, `Feedback & Rekap ZI`, `Pengaturan Portal & Media`) dengan modal/panel detail tiket, upload file base64 (PDF jawaban / foto aset / PDF publik), ekspor CSV aman terhadap formula injection, dan nol em dash.

- [ ] **Step 1:** Tambah test kontrak UI pada `tests/gas-admin.test.mjs` (semantik landmark, 4 tab, kontrol upload PDF jawaban & link, ekspor CSV aman formula, `44px` tap target, `:focus-visible`, `cursor: pointer`, nol em dash, dan validasi syntax JS inline di `Admin.html`).
- [ ] **Step 2:** Jalankan `node --test tests/gas-admin.test.mjs` -> konfirmasi FAIL.
- [ ] **Step 3:** Implementasikan `gas-admin/Admin.html`.
- [ ] **Step 4:** Jalankan `node --test tests/*.test.mjs` -> konfirmasi PASS.
- [ ] **Step 5:** Commit Task 2.

---

### Task 3: Deploy Project `PPID_BDK_Bandung_Admin` via Remote Chrome, Verifikasi Live Browser (R-35), & Update Dokumentasi

**Files:**
- Modify: `docs/USER_GUIDE_PPID_BDK_BANDUNG.md` (tambahkan URL bookmark Dashboard Pelaksana & panduan penggunaan 4 tab)
- Modify: `docs/PANDUAN_SETUP_DAN_SERAH_TERIMA.md` (tambahkan Bagian E: Deploy & Transfer Kepemilikan `PPID_BDK_Bandung_Admin`)

- [ ] **Step 1:** Buat project Apps Script **`PPID_BDK_Bandung_Admin`** di dalam folder `PPID_BDK_Bandung_Internal_Tim` (`1ffIXYY0OVyj2luf0-XbzVOb5s1sRKme9`), salin `gas-admin/appsscript.json`, `gas-admin/Code.gs`, dan `gas-admin/Admin.html`, lalu deploy sebagai Web App (`Execute as: Me (bdkbdg82@gmail.com)`, `Who has access: Only myself`).
- [ ] **Step 2:** Verifikasi live di Chrome (desktop `1280px` & mobile `360px`, patuh `antislop` R-35): buka Dashboard Pelaksana live sebagai `bdkbdg82@gmail.com`, pastikan 0 console error, 0 overflow, keempat tab memuat data nyata (`PPID-2026-0001`, Feedback 1 responden, Pengaturan Portal & 3 Pejabat), serta verifikasi akun non-admin / jendela Incognito ditolak Google (tidak bisa membuka dashboard).
- [ ] **Step 3:** Perbarui `docs/USER_GUIDE_PPID_BDK_BANDUNG.md` dan `docs/PANDUAN_SETUP_DAN_SERAH_TERIMA.md` dengan tautan resmi Dashboard Pelaksana & panduan operasionalnya.
- [ ] **Step 4:** Jalankan `node --test tests/*.test.mjs` + commit akhir + whole-branch code review.
