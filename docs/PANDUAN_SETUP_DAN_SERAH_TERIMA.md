# Panduan Setup, GitHub Pages, & Serah Terima Portal PPID BDK Bandung (PRD v2.0)

Panduan ini disusun untuk arsitektur **Portal PPID Pelaksana BDK Bandung v2.0**:
- **Frontend Statis (Desain Hybrid Nimbus + Civic Light):** di-host di GitHub Pages (`https://bdkbandung.github.io/ppid-bdkbandung/`) pada repo organisasi BDK (`https://github.com/bdkbandung/ppid-bdkbandung.git`), dikelola lewat commit akun kontributor (Fauzan).
- **Backend JSON API:** Google Apps Script (`bdkbdg82@gmail.com`) yang terhubung ke Google Drive (konsep **Upload Drive -> Embed PDF**) dan Google Sheets Private (Permohonan, Keberatan, dan Feedback end-to-end).

---

## Bagian A: Setup Google Drive & Google Sheets (`bdkbdg82@gmail.com`)

Folder induk sementara proyek berada di:
`https://drive.google.com/drive/u/2/folders/197if6zg0AQswY7bZEhXQVUgYtA94Vs5p`
(Folder ID: `197if6zg0AQswY7bZEhXQVUgYtA94Vs5p`).

Kamu dapat memilih **Opsi 1 (Otomatis 1 Klik)** melalui Apps Script atau **Opsi 2 (Manual)**.

### Opsi 1: Inisialisasi Otomatis 1 Klik (`setupWorkspaceFolders`)
1. Buat project Google Apps Script baru di dalam folder induk di atas, beri nama **`PPID_BDK_Bandung_App`**.
2. Salin isi `gas/appsscript.json` dan `gas/Code.gs` ke editor Apps Script (pastikan `GAS_CONFIG.ROOT_FOLDER_ID` berisi `"197if6zg0AQswY7bZEhXQVUgYtA94Vs5p"`).
3. Pilih fungsi **`setupWorkspaceFolders`** pada dropdown toolbar editor Apps Script lalu klik **Jalankan (*Run*)**.
4. Fungsi ini secara idempoten membuat:
   - Jalur Publik **`PPID_BDK_Bandung_Publik`** (`Anyone with the link = Viewer`, disetel otomatis oleh script; cek kembali pengaturan berbagi folder tersebut jika kebijakan Google Workspace membatasi sharing otomatis) beserta folder aset gambar **`00_Aset_Gambar_Portal`** dan **7 subfolder publik**.
   - Jalur Internal **`PPID_BDK_Bandung_Internal_Tim`** (*Restricted*) beserta 3 folder privat (`Lampiran_Permohonan`, `Lampiran_Keberatan`, `Jawaban_Permohonan_Private`) dan Spreadsheet **`PPID_BDK_Bandung_Database`**.
5. Salin daftar ID JSON yang tampil pada **Execution Log** ke blok `GAS_CONFIG` di `Code.gs`.

### Opsi 2: Setup Manual Struktur 2 Jalur Drive

#### 1. Jalur Publik (`PPID_BDK_Bandung_Publik`)
1. Di dalam folder induk `197if6zg0AQswY7bZEhXQVUgYtA94Vs5p`, buat folder **`PPID_BDK_Bandung_Publik`**.
2. Klik kanan folder tersebut -> **Bagikan (*Share*)** -> ubah akses umum menjadi **"Siapa saja yang memiliki link (*Anyone with the link*) = Pelihat (*Viewer*)"**. *(Cukup diset sekali di folder induk ini agar seluruh PDF di bawahnya dapat ditampilkan melalui Embed PDF Viewer.)*
3. Buat tepat **7 subfolder** berikut dan catat masing-masing **Folder ID**-nya:
   - `01_Profil_dan_SK_PPID` (SK PPID, Struktur Organisasi, Profil Pimpinan & LHKPN)
   - `02_Daftar_Informasi_DIP_DIK` (DIP dan SK/Daftar Informasi Dikecualikan)
   - `03_Informasi_Berkala` (DIPA/RKA-KL, Renstra, LAKIP/LKJIP, Kalender Diklat)
   - `04_Informasi_Serta_Merta` (Pengumuman darurat atau perubahan mendadak)
   - `05_Informasi_Setiap_Saat` (Perjanjian kerja sama, SOP teknis, data umum)
   - `06_Standar_Layanan_dan_SOP` (SOP PPID, Alur Permohonan, Alur Keberatan, Tata Cara Sengketa Informasi, Tata Cara Pengaduan Wewenang, Maklumat, Regulasi)
   - `07_Laporan_Layanan_PPID` (Laporan Layanan PPID Tahunan & Rekapitulasi)

#### 2. Jalur Internal Rahasia (`PPID_BDK_Bandung_Internal_Tim`)
1. Di dalam folder induk yang sama, buat folder **`PPID_BDK_Bandung_Internal_Tim`** dan pastikan aksesnya tetap **Dibatasi (*Restricted*)** hanya untuk pengelola PPID.
2. Di dalamnya buat:
   - Folder **`Lampiran_Permohonan`** (catat ID foldernya).
   - Folder **`Lampiran_Keberatan`** (catat ID foldernya).
   - Folder **`Jawaban_Permohonan_Private`** (catat ID foldernya; tetap **Restricted** untuk menyimpan PDF jawaban resmi sebelum dikirim lewat lampiran email).
   - 1 file Google Sheets baru bernama **`PPID_BDK_Bandung_Database`** (catat **Spreadsheet ID**-nya dari URL di antara `/d/` dan `/edit`).

---

## Bagian B: Setup & Deploy Backend Google Apps Script

Karena frontend di-host di GitHub Pages, kamu cukup menyalin `gas/Code.gs` dan `gas/appsscript.json` ke editor Apps Script. (File `gas/Index.html` tetap disediakan sebagai cadangan mandiri bila suatu saat diperlukan.)

1. Pada editor Apps Script **`PPID_BDK_Bandung_App`**, buka menu kiri **Setelan Proyek (ikon roda gigi)** dan centang **"Tampilkan file manifes `appsscript.json` di editor"**.
2. Ganti isi `appsscript.json` dengan `gas/appsscript.json`.
3. Ganti isi `Code.gs` dengan `gas/Code.gs`, lalu lengkapi **`GAS_CONFIG`** di bagian atas:
   - `ROOT_FOLDER_ID`: `"197if6zg0AQswY7bZEhXQVUgYtA94Vs5p"`
   - `SPREADSHEET_ID`: ID Google Sheets `PPID_BDK_Bandung_Database`
   - `ADMIN_EMAIL`: `"bdkbdg82@gmail.com"` (atau email resmi admin PPID)
   - `PORTAL_PUBLIC_URL`: `"https://bdkbandung.github.io/ppid-bdkbandung/"`
   - `PUBLIC_FOLDERS` (`profil`, `dip`, `berkala`, `sertaMerta`, `setiapSaat`, `standar`, `laporan`): 7 Folder ID Jalur Publik
   - `PRIVATE_FOLDERS` (`lampiranPermohonan`, `lampiranKeberatan`, `jawabanPrivate`): 3 Folder ID Jalur Internal
4. **Jalankan Inisialisasi / Upgrade Database (1 Klik):**
   - Pilih fungsi **`setupDatabase`** pada toolbar atas editor Apps Script, lalu klik **Jalankan (*Run*)**.
   - Beri izin otorisasi saat diminta (*Review permissions* -> pilih `bdkbdg82@gmail.com` -> *Advanced* -> *Go to PPID_BDK_Bandung_App* -> *Allow*).
   - `setupDatabase()` aman dijalankan berulang kali (idempoten): membentuk tab **`Permohonan`** (21 kolom), **`Keberatan`** (15 kolom), **`Feedback`** (10 kolom), serta 2 tab CMS bebas-hardcode (**`Pengaturan_Portal`** untuk foto hero/logo/kepala BDK/LHKPN/kontak/sumber berita dan **`Pejabat_PPID`** untuk daftar pejabat + link foto Google Drive). Mengubah sel pada kedua tab CMS tersebut otomatis membersihkan cache agar langsung tampil di website.
   - Trigger otomatis **`handleSheetEdit`** juga terpasang pada spreadsheet tersebut.
5. **Deploy Web App (`/exec`) & Smoke Test Incognito:**
   - Klik **Deploy -> Deployment baru (*New deployment*)** -> pilih **Aplikasi web (*Web app*)**.
   - **Jalankan sebagai (*Execute as*):** `Saya (bdkbdg82@gmail.com)`
   - **Yang memiliki akses (*Who has access*):** `Siapa saja (*Anyone*)`
   - Klik **Deploy** lalu salin **URL Aplikasi Web** berakhiran `/exec`.
   - Buka jendela **Incognito/Samaran**, kunjungi `<URL_EXEC>?action=ping`. Pastikan tampil JSON `{"ok":true,...}` tanpa layar login.

---

## Bagian C: Konfigurasi Frontend & Deploy GitHub Pages

### 1. Lengkapi `frontend/config.js`
Sebelum push rilis produksi ke `main`, kamu cukup mengisi **1 hal wajib** pada `frontend/config.js`:
- `API_BASE_URL`: tempel URL `/exec` dari Bagian B.5.

Seluruh data kondisional yang sewaktu-waktu berubah (nama & foto Kepala BDK, LHKPN, daftar pejabat & foto PPID, foto latar Hero, logo, alamat, jam layanan, kontak, maklumat, hingga URL sumber berita) **tidak perlu diubah di coding**, cukup ubah langsung melalui tab **`Pengaturan_Portal`** dan **`Pejabat_PPID`** di Google Sheets `PPID_BDK_Bandung_Database`. Untuk gambar, unggah ke folder publik **`00_Aset_Gambar_Portal`** lalu tempel link Google Drive file-nya di Sheets (Apps Script otomatis mengonversi ke URL gambar thumbnail publik siap tampil).

Berita terbaru BDK Bandung juga ditarik otomatis oleh backend Apps Script dari `https://bdkbandung.kemenag.go.id/berita` lengkap dengan gambar thumbnail (di-cache 15 menit) dan tampil pada Beranda portal PPID.

### 2. Verifikasi & Push ke Repo BDK (`bdkbandung/ppid-bdkbandung`)
Pastikan identitas Git lokal memakai akun kontributor Fauzan, jalankan test, lalu push ke branch `main`:
```powershell
git config user.name "fauzanahmadan"
git config user.email "<email-github-fauzan>"

node --test tests/*.test.mjs
git push origin main
```

### 3. Verifikasi GitHub Pages
1. Di repo `https://github.com/bdkbandung/ppid-bdkbandung`, buka **Settings -> Pages** dan pastikan **Source = GitHub Actions**.
2. Pantau tab **Actions** hingga workflow **Deploy Portal PPID ke GitHub Pages** berstatus hijau.
3. Portal aktif di `https://bdkbandung.github.io/ppid-bdkbandung/`.
4. Pastikan `GAS_CONFIG.PORTAL_PUBLIC_URL` di `Code.gs` sudah menunjuk URL tersebut agar tautan Cek Status & Feedback di email pemohon mengarah tepat ke portal.

---

## Bagian D: SOP Operasional Harian & Transfer Kepemilikan

### 1. SOP Upload PDF (Konsep Upload Drive -> Embed PDF)
- **Dokumen SOP, Alur Layanan, Tata Cara, & Regulasi:** Unggah file PDF ke folder **`06_Standar_Layanan_dan_SOP`** dengan prefiks angka agar urutan rapi, contoh:
  - `01_SOP_Pelayanan_Informasi_Publik.pdf`
  - `02_Alur_Permohonan_Informasi.pdf`
  - `03_Alur_Pengajuan_Keberatan.pdf`
  - `04_Tata_Cara_Sengketa_Informasi_dan_Pengaduan_Wewenang.pdf`
  - `05_Maklumat_Pelayanan_PPID.pdf`
  Seluruh PDF di folder `06` langsung tampil pada **Embedded PDF Viewer** di halaman `#standar-layanan` lengkap dengan daftar dokumen di sisi kiri, fallback **Buka di Tab Baru**, dan tombol **Unduh**.
- **Dokumen Publik Lainnya (Folder `01` s.d. `05` dan `07`):** Cukup unggah PDF (atau Google Docs native) ke subfolder yang sesuai. Setiap dokumen di portal otomatis memiliki tombol **Baca (Embed)** untuk membuka pratinjau modal, **Buka Drive**, dan **Unduh**. Perubahan muncul maksimal dalam 2 menit (atau langsung melalui tombol **Segarkan Data Drive**).

### 2. SOP Memproses Permohonan & Keberatan End-to-End di Google Sheets
1. **Verifikasi & Tindak Lanjut:**
   - Petugas mengubah kolom **`Status`** pada tab `Permohonan` (`Diterima`, `Verifikasi`, `Perlu Perbaikan`, `Diproses`, `Perlu Perpanjangan`, `Selesai`, `Ditolak`) atau tab `Keberatan` (`Diterima`, `Diteruskan ke Atasan PPID`, `Diproses`, `Selesai`, `Ditolak`) serta mengisi **`Keterangan_Status`**.
   - Kolom `Updated_At` terisi otomatis oleh trigger.
2. **Mengirim Jawaban Resmi (Auto-Attach PDF `<= 15 MB`):**
   - Simpan PDF surat jawaban resmi di folder privat **`Jawaban_Permohonan_Private`** (JANGAN ubah izin folder/file menjadi publik).
   - Salin link Google Drive file jawaban tersebut dan tempel ke kolom **`Link_Jawaban_Resmi`** (tab `Permohonan`) atau **`Link_Tanggapan_Resmi`** (tab `Keberatan`).
   - Pastikan `Status` dan `Keterangan_Status` sudah lengkap, lalu centang **`Kirim_Email_Status`**.
   - Jika ukuran PDF `<= 15 MB`: Apps Script otomatis mengambil blob file dari Drive Private dan melampirkannya pada email resmi ke pemohon, menyertakan tautan **Cek Status** serta tautan **Feedback Layanan** (`#permohonan/feedback?tiket=<NOMOR_TIKET>`), lalu menghapus centang dan mencatat waktu kirim di `Notifikasi_Terakhir`.
   - Jika ukuran PDF `> 15 MB`: Apps Script otomatis membatalkan pengiriman email dan menuliskan peringatan di `Notifikasi_Terakhir` tanpa mengubah izin Drive. Kompres file PDF hingga `<= 15 MB`, perbarui file di Drive, lalu centang ulang `Kirim_Email_Status`.
3. **Alur Feedback & Audit Zona Integritas (ZI):**
   - Pemohon dengan status tiket **`Selesai`** atau **`Ditolak`** dapat mengisi form `#permohonan/feedback` (diverifikasi kecocokan Nomor Tiket + Email terdaftar, dibatasi 1 penilaian per tiket).
   - Data masuk otomatis ke tab **`Feedback`** (10 kolom) dan langsung teragregasi di halaman **`#laporan`** (Skor Keseluruhan, Kecepatan Tanggapan, Kemudahan Prosedur, Persentase Informasi Sesuai Penuh, serta Jumlah Responden).
   - *(Catatan kuota Gmail reguler: batas pengiriman 100 email/hari.)*

### 3. Transfer Kepemilikan Akun Google (`bdkbdg82@gmail.com` -> Akun Resmi PPID)
1. Pindahkan kepemilikan (*Transfer ownership*) folder induk Drive, seluruh subfolder, Spreadsheet, dan project Apps Script ke akun resmi PPID BDK Bandung.
2. **Penting:** Login dengan akun pemilik baru pada editor Apps Script, buka menu **Pemicu (*Triggers*)**, dan **hapus trigger `handleSheetEdit` milik akun lama (`bdkbdg82@gmail.com`)** agar notifikasi email tidak terkirim ganda.
3. Perbarui `GAS_CONFIG.ADMIN_EMAIL` ke alamat email resmi baru, jalankan ulang `setupDatabase()` untuk memasang trigger di bawah akun baru, lalu buat deployment Web App baru.
4. Perbarui `API_BASE_URL` pada `frontend/config.js` sesuai URL `/exec` baru dan push ke repo GitHub.

### 4. Migrasi ke Server BDK Sendiri (Opsional di Masa Depan)
Seluruh isi folder `frontend/` adalah HTML/CSS/JS statis murni tanpa proses build maupun runtime server. Cukup unggah isi `frontend/` ke direktori web server (`public_html` cPanel / Nginx / Apache) dan portal langsung berjalan penuh.

---

## Bagian E: Setup & Transfer Dashboard Pelaksana PPID (`gas-admin/`)

Dashboard Pelaksana PPID ditempatkan pada project Apps Script terpisah agar endpoint publik (`gas/Code.gs`) tetap minimal dan bebas dari fungsi administratif:

- **Nama Project Apps Script:** `PPID_BDK_Bandung_Admin` (berada di folder Restricted `PPID_BDK_Bandung_Internal_Tim`)
- **Script ID:** `1-0y-JmmSFGdhRaoKLSR3KgAJ9hrVFcJzBX0O3c5HLHyjdWsRedDsFE10`
- **File Sumber di Repo:** `gas-admin/appsscript.json`, `gas-admin/Code.gs`, `gas-admin/Admin.html`
- **Deployment Aktif (v1.0):**
  - **URL Web App (`/exec`):** `https://script.google.com/macros/s/AKfycbwYqsiXxESocUbBRw3SDMwgcphdn-PFrYcJDe2aNx24xou1yRawY7vT-oHGs5-U5Yc9/exec`
  - **Execute as:** `Me (bdkbdg82@gmail.com)` (`USER_DEPLOYING`)
  - **Who has access:** `Only myself` (`MYSELF`, bukan `Anyone`)

### 1. Catatan Akses Multi-Login Google Chrome
Karena `Who has access` disetel `Only myself`, akun pemilik (`bdkbdg82@gmail.com`) wajib menjadi akun tunggal atau akun pertama (`/u/0/`) di Profil Chrome / jendela Incognito saat membuka URL Dashboard (menghindari bug multi-login Google Apps Script yang mengembalikan 404 pada `/u/1/`).

### 2. Menambah Akun PPID Resmi di Masa Depan
1. **Opsi 1 (Transfer penuh ke 1 akun resmi PPID, paling ketat):** pindahkan kepemilikan `PPID_BDK_Bandung_Admin` ke akun resmi PPID, perbarui `ADMIN_CONFIG.ADMIN_EMAIL` dan `ADMIN_CONFIG.DEFAULT_ADMIN_EMAILS` di `gas-admin/Code.gs`, jalankan ulang otorisasi OAuth, dan deploy ulang tetap dengan `Only myself`.
2. **Opsi 2 (Mendukung beberapa akun petugas PPID sekaligus):**
   - Bagikan akses **Editor** pada folder `PPID_BDK_Bandung_Internal_Tim` (termasuk `PPID_BDK_Bandung_Database` dan `Jawaban_Permohonan_Private`) serta folder `PPID_BDK_Bandung_Publik` ke akun petugas PPID resmi tersebut.
   - Tambahkan daftar alamat email petugas (dipisah koma) pada tab `Pengaturan_Portal` kunci **`admin_emails`**.
   - Pada `gas-admin/appsscript.json` dan dialog Deploy Web App, ubah **`Execute as`** menjadi **User accessing the web app (`USER_ACCESSING`)** dan **`Who has access`** menjadi **Anyone with a Google account (`ANYONE`)**, sehingga `Session.getActiveUser().getEmail()` terbaca untuk setiap akun petugas yang berwenang, sementara `assertAdminAuthorized_()` di `gas-admin/Code.gs` tetap memblokir setiap email di luar daftar `admin_emails` dengan halaman `403 Akses Dibatasi`.
