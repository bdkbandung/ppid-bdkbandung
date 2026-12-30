# Design Spec: Dashboard Pelaksana PPID BDK Bandung (`gas-admin/`)

**Tanggal:** 30 Desember 2026
**Status:** Disetujui untuk implementasi (4 tab, project Apps Script terpisah non-`Anyone`)

## 1. Tujuan & Masalah yang Diselesaikan
Saat ini petugas PPID masih mengelola tiket `Permohonan` dan `Keberatan`, mengunggah PDF jawaban ke Drive Private, serta mengedit CMS `Pengaturan_Portal` / `Pejabat_PPID` langsung melalui Google Sheets. Dashboard Pelaksana PPID menyediakan antarmuka web internal yang sederhana, aman, dan terpusat agar petugas dapat:
1. Memeriksa permohonan & keberatan masuk beserta tautan berkas syarat KTP di Drive Private.
2. Mengubah status, menulis catatan, dan **mengunggah file PDF jawaban langsung dari dashboard** (otomatis tersimpan ke folder Restricted `Jawaban_Permohonan_Private` dan tercatat di Sheets) atau menempel tautan, lalu langsung mengirim email resmi + lampiran PDF ke pemohon.
3. Memantau rekap **Feedback Pemohon** dan mengunduh CSV untuk bukti dukung Audit Zona Integritas (ZI).
4. Mengelola **Pengaturan Portal, Pejabat PPID, Berita Portal, unggah foto aset (`00_Aset_Gambar_Portal`), dan unggah PDF publik (`01`-`07`)** tanpa membuka Google Sheets/Drive secara manual.

## 2. Arsitektur & Pendekatan Keamanan (Disetujui)
- **Pendekatan A (Dipilih): Project Apps Script Terpisah (`gas-admin/`) di dalam folder Internal (`PPID_BDK_Bandung_Internal_Tim`).**
  - *Mengapa dipilih:* Memisahkan total antarmuka admin dari Web App API publik (`Anyone`), tanpa biaya server dan tanpa setup Google Cloud OAuth Client ID.
  - *Alternatif yang ditolak:* (B) `#admin` di GitHub Pages + Google Sign-In OAuth Client ID (butuh konfigurasi Google Cloud Console manual); (C) `#admin` di GitHub Pages + Email OTP (memakan kuota email harian Gmail untuk login dan menambah gesekan OTP tiap sesi).
- **Proteksi Akses 2 Lapis:**
  1. **Lapis Google Deployment:** Untuk tahap sekarang diset **`Execute as: USER_DEPLOYING`** dan **`Access: MYSELF`** (hanya `bdkbdg82@gmail.com`). Saat akun resmi PPID BDK Bandung tersedia, cukup ubah ke `Execute as: USER_ACCESSING` + `Access: ANYONE` (Anyone with a Google account), bagikan folder `PPID_BDK_Bandung_Internal_Tim` ke akun tersebut, dan tambahkan emailnya ke kunci `admin_emails`.
  2. **Lapis Whitelist Server-Side (`assertAdminAuthorized_`):** Setiap endpoint (`doGet`, `getAdminBootstrap`, `updateTicketResponse`, `savePortalSettings`, `saveOfficialRecord`, `saveBeritaRecord`, `uploadDriveAsset`, `refreshPublicPortalCache`) memverifikasi `Session.getActiveUser().getEmail()` terhadap daftar `admin_emails` di tab `Pengaturan_Portal` (default `bdkbdg82@gmail.com`).
- **Sinkronisasi Cache ke Portal Publik:** Karena `gas-admin/` adalah project Apps Script terpisah (memiliki `CacheService` terpisah dari `gas/`), setiap mutasi data dari dashboard memanggil `<PUBLIC_API_URL>?action=bootstrap&refresh=1` via `UrlFetchApp` (non-blocking / best-effort) agar portal publik segera menampilkan data terbaru.

## 3. Cakupan 4 Tab Dashboard (`gas-admin/Admin.html`)
1. **Tab 1: Permohonan Informasi**
   - Filter status (`Semua`, `Diterima`, `Verifikasi`, `Perlu Perbaikan`, `Diproses`, `Perlu Perpanjangan`, `Selesai`, `Ditolak`) + pencarian tiket/nama.
   - Panel detail tiket: data pemohon, rincian informasi, tombol buka folder lampiran KTP, form ubah status, catatan petugas, unggah PDF jawaban (`<= 15 MB`, magic bytes `%PDF-`, simpan ke `Jawaban_Permohonan_Private` sebagai `<NOMOR_TIKET>_<nama>.pdf`) atau tempel link, checkbox kirim email sekarang, dan info sisa kuota email harian.
2. **Tab 2: Pengajuan Keberatan**
   - Filter status (`Semua`, `Diterima`, `Diteruskan ke Atasan PPID`, `Diproses`, `Selesai`, `Ditolak`) + pencarian tiket/nama.
   - Panel detail keberatan + tombol buka lampiran keberatan + form tindak lanjut status, unggah PDF tanggapan resmi ke `Jawaban_Permohonan_Private` atau tempel link (`Link_Tanggapan_Resmi`), dan kirim email otomatis ke pemohon.
3. **Tab 3: Feedback & Rekap ZI**
   - 4 metrik audit ZI nyata (Jumlah Responden, Skor Keseluruhan, Kecepatan, Kemudahan, % Informasi Sesuai Penuh), daftar komentar/saran pemohon, dan tombol ekspor **Unduh CSV** lokal di browser (dengan sanitasi formula CSV!).
4. **Tab 4: Pengaturan Portal, Pejabat, & Media**
   - **Unggah PDF Publik (`01`-`07`):** pilih folder publik (`01` s.d. `07`), unggah PDF (`<= 15 MB`), otomatis masuk Google Drive Publik dan tampil di portal.
   - **Pengaturan Portal & Aset Gambar:** ubah teks `Pengaturan_Portal` (termasuk daftar `admin_emails`) dan unggah langsung foto Hero / logo / foto Kepala BDK (`JPG`/`PNG`/`WEBP`, `<= 5 MB`) ke folder `00_Aset_Gambar_Portal`.
   - **Pejabat PPID & Berita Portal:** tambah/ubah/aktif-nonaktif baris `Pejabat_PPID` (plus unggah foto pejabat ke `00_Aset_Gambar_Portal`) dan `Berita_Portal`, serta tombol **Segarkan Cache Portal Publik**.

## 4. Anti-Goals & Batasan
- **Dilarang** mengubah izin folder/file `Jawaban_Permohonan_Private` atau `Lampiran_Permohonan` menjadi publik.
- **Dilarang** menampilkan data tiket kepada akun yang tidak lolos `assertAdminAuthorized_()`.
- **Nol em dash (`U+2014`)** di seluruh teks UI, kode, dan dokumentasi (`antislop` R-02).
- Memenuhi standar `antislop`: target sentuh `>= 44px`, kontras WCAG AA, `cursor: pointer`, nol overflow di `360px` & `1280px`, fokus keyboard jelas, dan nol data fiktif.
