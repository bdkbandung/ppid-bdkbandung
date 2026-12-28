# Panduan Setup, GitHub Pages, & Serah Terima Portal PPID BDK Bandung

Panduan ini disusun untuk arsitektur terbaru: **Frontend di-host di GitHub Pages** (repo milik **akun BDK**, di-push oleh **akun kontributor kamu**) dan **Backend JSON API di Google Apps Script (`bdkbdg82@gmail.com`)** yang membaca Google Drive serta mencatat tiket ke Google Sheets Private.

---

## Bagian A — Setup Google Drive & Google Sheets (`bdkbdg82@gmail.com`)

Masuk ke Google Drive dengan akun **`bdkbdg82@gmail.com`**, lalu buat dua folder induk terpisah:

### 1. Jalur Publik (`PPID_BDK_Bandung_Publik`)
1. Buat folder bernama **`PPID_BDK_Bandung_Publik`**.
2. Klik kanan folder tersebut → **Bagikan (*Share*)** → ubah akses umum menjadi **"Siapa saja yang memiliki link (*Anyone with the link*) = Pelihat (*Viewer*)"**. *(Cukup diset SEKALI di folder induk ini agar seluruh subfolder dan file PDF di dalamnya otomatis terbuka untuk publik & asesor ZI.)*
3. Di dalam `PPID_BDK_Bandung_Publik`, buat tepat **7 subfolder** berikut dan catat masing-masing **Folder ID**-nya (kode huruf/angka setelah `/folders/` di URL browser):
   - `01_Profil_dan_SK_PPID`
   - `02_Daftar_Informasi_DIP_DIK`
   - `03_Informasi_Berkala`
   - `04_Informasi_Serta_Merta`
   - `05_Informasi_Setiap_Saat`
   - `06_Standar_Layanan_dan_SOP`
   - `07_Laporan_Layanan_PPID`

### 2. Jalur Internal Rahasia (`PPID_BDK_Bandung_Internal_Tim`)
1. Buat folder bernama **`PPID_BDK_Bandung_Internal_Tim`** dan pastikan aksesnya tetap **Dibatasi (*Restricted*)** hanya untuk akun pengelola PPID.
2. Di dalamnya buat:
   - Folder **`Lampiran_Permohonan`** (catat ID foldernya).
   - Folder **`Lampiran_Keberatan`** (catat ID foldernya).
   - 1 file Google Sheets baru bernama **`PPID_BDK_Bandung_Database`** (catat **Spreadsheet ID**-nya dari URL di antara `/d/` dan `/edit`).

---

## Bagian B — Setup & Deploy Backend Google Apps Script

Karena frontend di-host di GitHub Pages, kamu **tidak perlu menyalin file HTML apa pun ke editor Apps Script**—cukup `Code.gs` dan `appsscript.json` saja.

1. Di dalam folder `PPID_BDK_Bandung_Internal_Tim`, buat project Google Apps Script baru (**Baru → Lainnya → Google Apps Script**) dan beri nama **`PPID_BDK_Bandung_App`**.
2. Pada menu kiri **Setelan Proyek (ikon roda gigi)**, centang **"Tampilkan file manifes `appsscript.json` di editor"**.
3. Buka `appsscript.json`, ganti isinya dengan `gas/appsscript.json` dari proyek ini.
4. Buka `Code.gs`, ganti isinya dengan `gas/Code.gs`, lalu isi bagian **`GAS_CONFIG`** di paling atas:
   - `SPREADSHEET_ID` → ID Google Sheets `PPID_BDK_Bandung_Database`
   - `ADMIN_EMAIL` → `"bdkbdg82@gmail.com"` (atau email resmi admin PPID)
   - `PORTAL_PUBLIC_URL` → alamat GitHub Pages repo BDK, misal `"https://<username-bdk>.github.io/ppid-bdk-bandung/"` *(diisi setelah Bagian C aktif, atau biarkan sementara lalu perbarui saat deploy versi 2)*
   - `PUBLIC_FOLDERS` (`profil`, `dip`, `berkala`, `sertaMerta`, `setiapSaat`, `standar`, `laporan`) → 7 Folder ID dari Bagian A.1
   - `PRIVATE_FOLDERS` (`lampiranPermohonan`, `lampiranKeberatan`) → 2 Folder ID dari Bagian A.2
5. **Jalankan Inisialisasi Database (1 Klik):**
   - Pilih fungsi **`setupDatabase`** pada dropdown toolbar atas editor Apps Script, lalu klik **Jalankan (*Run*)**.
   - Beri izin otorisasi saat diminta (*Review permissions* → pilih `bdkbdg82@gmail.com` → *Advanced* → *Go to PPID_BDK_Bandung_App* → *Allow*).
   - Pastikan muncul tab **`Permohonan`** (20 kolom) dan **`Keberatan`** (14 kolom) di Google Sheets beserta dropdown `Status`, checkbox `Kirim_Email_Status`, dan trigger `handleSheetEdit`.
6. **Deploy Web App (`/exec`) & Smoke Test Incognito:**
   - Klik **Deploy → Deployment baru (*New deployment*)** → pilih **Aplikasi web (*Web app*)**.
   - **Jalankan sebagai (*Execute as*):** `Saya (bdkbdg82@gmail.com)`
   - **Yang memiliki akses (*Who has access*):** `Siapa saja (*Anyone*)`
   - Klik **Deploy** lalu salin **URL Aplikasi Web** (akhiran `/exec`).
   - Buka tab **Incognito/Samaran**, buka `<URL_EXEC>?action=ping`. Pastikan tampil JSON `{"ok":true,...}` tanpa layar login.

---

## Bagian C — Setup Repo GitHub (Milik BDK) & Push Pakai Akun Kamu

### 1. Di GitHub (Akun BDK Bandung)
1. Login ke https://github.com dengan **akun GitHub BDK**, buat repository **Public** baru bernama **`ppid-bdk-bandung`** (tanpa mencentang *Add a README*).
2. Masuk ke **Settings → Collaborators → Add people**, lalu undang **username / email GitHub kamu**.
3. Login ke email/GitHub kamu, lalu klik **Accept invitation**.

### 2. Lengkapi `frontend/config.js` di Laptop Ini
Sebelum push, buka `frontend/config.js` dan isi:
- `API_BASE_URL`: tempel URL `/exec` dari Bagian B.6.
- `SERVICE_INFO`: lengkapi `address`, `serviceHours`, `whatsapp`, `email`.
- `OFFICIALS`: lengkapi nama Atasan PPID, PPID Pelaksana, dan Petugas Layanan.

### 3. Push dari Terminal (Identitas Email Kamu)
Di folder proyek `ppid-bdk-bandung`, jalankan perintah berikut satu per satu:
```powershell
# 1. Login GitHub CLI (1 kali saja, pakai akun GitHub pribadi kamu)
gh auth login

# 2. Inisialisasi Git & pastikan nama/email commit milik kamu
git init -b main
git config user.name "Nama Kamu"
git config user.email "emailkamu@example.com"

# 3. Cek tes sebelum push
node --test tests/*.test.mjs

# 4. Bungkus & kirim ke repo milik BDK
git add .
git commit -m "feat: rilis awal portal PPID Pelaksana BDK Bandung"
git remote add origin https://github.com/<username-bdk>/ppid-bdk-bandung.git
git push -u origin main
```

### 4. Aktifkan GitHub Pages (1 Kali di Repo Akun BDK)
1. Di repo GitHub BDK, buka **Settings → Pages**.
2. Pada bagian **Build and deployment → Source**, pilih **GitHub Actions**.
3. Buka tab **Actions** di repo tersebut — workflow **Deploy Portal PPID ke GitHub Pages** akan otomatis berjalan dan menampilkan link publik website (`https://<username-bdk>.github.io/ppid-bdk-bandung/`).
4. Setelah URL GitHub Pages muncul, salin ke `GAS_CONFIG.PORTAL_PUBLIC_URL` di editor Apps Script (`Code.gs`), lalu klik **Deploy → Manage deployments → Edit → New version → Deploy** agar email tanda terima pemohon langsung menyertakan tautan Cek Status Tiket yang benar.
5. Koordinasikan dengan admin `https://bdkbandung.kemenag.go.id/` untuk menautkan menu **PPID** ke URL GitHub Pages tersebut (atau pasang custom domain *CNAME* `ppid.bdkbandung.kemenag.go.id` di **Settings → Pages → Custom domain**).

---

## Bagian D — SOP Harian Tim Pengelola & Transfer Kepemilikan

1. **Menambah / Memperbarui Dokumen Publik (Tanpa Sentuh GitHub/Coding):**
   - Unggah file PDF ke subfolder yang sesuai di `PPID_BDK_Bandung_Publik` (`01` s.d. `07`) dengan penamaan file yang rapi.
   - Portal otomatis menampilkan dokumen baru maksimal dalam 2 menit (atau langsung saat menekan tombol **Segarkan Data Drive** di Beranda).
2. **Memproses Permohonan / Keberatan di Google Sheets:**
   - Ubah dropdown **`Status`** (`Diproses`, `Perlu Perpanjangan`, `Selesai`, `Ditolak`) dan isi **`Keterangan_Status`** (`Updated_At` otomatis terisi oleh trigger).
   - Setelah catatan lengkap, centang kotak **`Kirim_Email_Status`** pada baris tersebut — sistem langsung mengirim email resmi ke pemohon lalu otomatis mengosongkan centang dan mencatat waktu kirim di `Notifikasi_Terakhir`. *(Batas pengiriman akun Gmail reguler: 100 email/hari.)*
3. **Transfer Kepemilikan Akun Google (`bdkbdg82@gmail.com` → Akun Resmi PPID):**
   - Pindahkan kepemilikan (*Transfer ownership*) folder Drive, Spreadsheet, dan project Apps Script ke akun baru tersebut.
   - **Penting:** Login sebagai akun pemilik baru di editor Apps Script, **hapus trigger `handleSheetEdit` milik akun lama (`bdkbdg82@gmail.com`)** di menu *Triggers* agar email tidak terkirim ganda, jalankan ulang `setupDatabase()`, perbarui `GAS_CONFIG.ADMIN_EMAIL`, dan buat deployment Web App baru di akun pemilik baru lalu perbarui `API_BASE_URL` di `frontend/config.js` + `git push`.
4. **Migrasi ke Server BDK Sendiri (Bila Diperlukan Nanti):**
   - Unggah langsung seluruh isi folder `frontend/` ke direktori web server (`public_html` cPanel / Nginx / Apache). Selama `API_BASE_URL` tetap menunjuk URL `/exec` Apps Script, portal langsung aktif di server baru tanpa ubah kode UI.
