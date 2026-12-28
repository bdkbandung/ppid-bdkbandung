# Desain Teknis Website Portal PPID Pelaksana BDK Bandung

**Tanggal:** 28 Desember 2026  
**Status:** Final — Menunggu Persetujuan Eksekusi  
**Ukuran Pekerjaan:** Proyek Penuh (Frontend Portabel + Backend Google Apps Script + Setup Ekosistem Drive/Sheets/Google Sites)
**Akun Deployment Awal:** `bdkbdg82@gmail.com` *(siap dipindah kepemilikan/serah terima ke akun resmi pengelola PPID BDK Bandung di kemudian hari)*

---

## 1. Tujuan & Latar Belakang

Membangun portal website resmi **Pejabat Pengelola Informasi dan Dokumentasi (PPID) Pelaksana Balai Diklat Keagamaan (BDK) Bandung** secara cepat (*proyek roro jonggrang*) untuk memenuhi bukti dukung (*evidence*) pembangunan **Zona Integritas (ZI)** serta menjalankan standar keterbukaan informasi publik sesuai **UU No. 14 Tahun 2008** dan **PERKI No. 1 Tahun 2021** tentang Standar Layanan Informasi Publik (SLIP).

Pembuat website bertugas membangun "rumah" (struktur aplikasi, tampilan, alur form, dan integrasi Google Drive/Sheets), sedangkan pengisian dokumen dan operasional harian dilakukan oleh **tim pengelola BDK Bandung** setelah serah terima—tanpa perlu menyentuh kode maupun editor website.

---

## 2. Goals, Non-Goals, dan Anti-Goals

### Goals
1. Menyediakan portal **PPID Murni** dengan **6 Rumah Utama** (Beranda, Profil PPID, Informasi Publik [DIP/DIK + 4 Kategori], Standar Layanan & Regulasi, Permohonan & Keberatan, dan Laporan Layanan).
2. **Sekali setup di Google Drive:** Tim pengelola cukup mengunggah/mengganti PDF di 7 folder Drive publik yang terstruktur; portal otomatis menampilkan daftar dokumen terbaru dan mendukung pencarian global lintas folder.
3. **Siap migrasi ke server sendiri:** Seluruh antarmuka dibangun dengan **HTML/CSS/JS standar murni** yang terpisah dari backend Apps Script (tanpa `google.script.run` atau template `<?!= ?>`), sehingga saat BDK Bandung pindah ke server/domain sendiri (`ppid.bdkbandung.kemenag.go.id` / VPS / cPanel), folder `frontend/` siap langsung diunggah tanpa membangun ulang UI.
4. **Layanan online sesuai PERKI SLIP No. 1/2021:** Form permohonan dinamis untuk 3 kategori pemohon (**Perorangan**, **Kelompok Orang Tak Berbadan Hukum**, **Badan Hukum**) lengkap dengan unggah berkas syarat ke Drive **Private**, pencatatan otomatis ke **Google Sheets Private**, penerbitan **Nomor Tiket**, **email konfirmasi otomatis**, dan tab **Cek Status Tiket** tanpa mengekspos data pribadi.
5. **Aksesibel & terpercaya (`ui-ux-pro-max`):** Tampilan profesional instansi publik berstandar kontras tinggi, navigasi keyboard lengkap, dan responsif untuk desktop maupun ponsel di dalam Google Sites *Full Page Embed*.

### Non-Goals
- Bukan CMS berita/artikel kegiatan diklat (peran situs utama `https://bdkbandung.kemenag.go.id/`).
- Bukan etalase dokumen 6 Area Perubahan Zona Integritas di luar konteks PPID.
- Tidak membangun sistem akun/login pengguna untuk pemohon informasi.
- Tidak menyediakan panel admin web custom untuk mengubah teks statis (teks/konfigurasi cukup diedit lewat satu file `config.js` atau di server saat migrasi).

### Anti-Goals (Hal yang Harus Dicegah)
- **Error *Request Access* saat dicek asesor ZI:** Dicegah dengan mengunci izin publik (*Anyone with the link = Viewer*) satu kali pada 1 folder induk publik Drive.
- **Kebocoran data pribadi (PII) pemohon:** Dicegah dengan menyimpan Spreadsheet respon dan folder lampiran (`KTP`, `Surat Kuasa`, `Akta`) di folder Drive **Private** terpisah, dan membatasi respons API Cek Status hanya pada status & tanggal.
- **Halaman terlihat kosong/terlantar:** Dicegah dengan kotak status resmi otomatis pada kategori *Informasi Serta-Merta* dan penjelasan hukum pada *Informasi Dikecualikan* bila folder belum berisi file.
- **Terkunci di ekosistem Google (`vendor lock-in`):** Dicegah dengan memisahkan total UI HTML/CSS/JS dari `Code.gs` via kontrak JSON API.

---

## 3. Pendekatan yang Dipertimbangkan & Keputusan Arsitektur

| Opsi | Gambaran | Kelebihan | Kekurangan / Alasan Keputusan |
|---|---|---|---|
| **Opsi 1: Google Sites No-Code + Embed Folder Drive** | Halaman Google Sites standar menempel tampilan *List View* folder Drive + Google Forms. | Paling cepat jadi tanpa kode. | Tampilan daftar Drive polos, form 3 klasifikasi PERKI kaku, dan tidak ada kode web portabel bila suatu saat harus pindah ke server sendiri. |
| **Opsi 2: Hybrid Google Sites + Indeks Google Sheets** | Sama seperti Opsi 1 ditambah tabel indeks Google Sheets untuk DIP. | Tabel DIP lebih rapi. | Menimbulkan *double setup* bagi tim pengelola (upload ke Drive sekaligus isi baris Sheet), tetap tidak portabel ke server. |
| **Opsi 3: Pola A — Google Sites *Full Page Embed* + Frontend HTML/CSS/JS Standar + Apps Script JSON API *(Dipilih)*** | Google Sites memakai 1 halaman *Full Page Embed* yang memuat Web App `/exec`. Frontend murni HTML/CSS/JS berkomunikasi ke `Code.gs` lewat JSON API (`fetch`). | **Sekali setup di Drive** (API membaca 7 folder otomatis), **siap migrasi ke server sendiri** (UI portabel 100%), mendukung **form dinamis 3 klasifikasi PERKI**, serta desain UI/UX penuh via `ui-ux-pro-max`. | Membutuhkan validasi awal agar akun Google penyebar `/exec` mengizinkan akses publik (*Anyone*), serta pembatasan ukuran upload lampiran (maks. 2 MB/file). |

---

## 4. Kendala Teknis & Mitigasi Khusus

1. **Kompatibilitas Google Sites *Full Page Embed*:**
   - Google Sites membungkus URL `/exec` dalam iframe penuh di bawah area situs (`Pages -> New full page embed`).
   - `Code.gs` `doGet()` wajib mengatur `.setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)` dan meta viewport responsif.
   - Navigasi internal memakai **hash routing** (`#beranda`, `#profil`, `#informasi`, `#standar-layanan`, `#permohonan`, `#laporan`) agar tidak memicu reload iframe saat berpindah halaman.
   - Jangan gunakan `window.location.href` untuk menentukan URL API saat berjalan di Apps Script karena frame `HtmlService` berjalan di origin `script.googleusercontent.com`. URL API `/exec` harus dibaca dari `CONFIG.API_BASE_URL` (atau parameter konfigurasi tunggal).
2. **CORS & Redirect Apps Script (`script.google.com` -> `script.googleusercontent.com`):**
   - Request `GET` (`fetch(url, { redirect: "follow" })`) tanpa header custom berhasil melewati redirect Apps Script. Sebagai jaring pengaman pada browser ketat, klien mendukung **fallback JSONP** (`?action=bootstrap&callback=...`) otomatis bila `fetch` `GET` gagal karena pembatasan origin iframe.
   - Request `POST` (`doPost`) **wajib** memakai header `Content-Type: text/plain;charset=utf-8` (JSON diserialisasi sebagai string di `body`) agar tidak memicu `OPTIONS` CORS preflight yang ditolak Apps Script.
3. **Akun Deployment (`bdkbdg82@gmail.com`) & Batas Kuota Email:**
   - Deployment awal menggunakan akun **`bdkbdg82@gmail.com`** (akun Google reguler, sehingga deployment Web App `Anyone` dan berbagi Drive publik didukung penuh tanpa pembatasan organisasi Workspace). Tetap dilakukan **smoke test 1 URL `/exec` di mode Incognito** saat aktivasi awal untuk verifikasi.
   - Karena memakai akun `@gmail.com` reguler, kuota `MailApp` adalah **100 penerima email/hari**. Oleh karena itu:
     - `Code.gs` wajib mengecek `MailApp.getRemainingDailyQuota()` sebelum mengirim email agar transaksi form/tiket tidak pernah gagal hanya karena kuota email habis.
     - Proteksi anti-spam `doPost` menggunakan **honeypot field tersembunyi** + **rate-limit berbasis `CacheService`** (maks. 5 kiriman per email per jam) agar kuota email 100/hari tidak terkuras oleh bot tanpa perlu bergantung pada CAPTCHA pihak ketiga *(keputusan teknis pembuat — lihat Bagian 9)*.
   - Seluruh aset Drive, Sheets, Apps Script, dan Google Sites disimpan dalam struktur folder yang terorganisasi rapi di `bdkbdg82@gmail.com` agar mudah ditransfer kepemilikannya (*transfer ownership*) ketika akun resmi pengelola/PPID BDK Bandung sudah tersedia.
4. **Kinerja, Trigger Sheets, & Kuota Apps Script:**
   - Membaca 7 folder Drive sekaligus bisa lambat (3–6 detik) dan boros kuota bila dilakukan pada setiap request. `Code.gs` menyimpan hasil indeks 7 folder + statistik ringkas di `CacheService.getScriptCache()` selama **120 detik** (dengan batas aman `< 95.000` karakter agar tidak melewati limit 100 KB per entri cache), serta mendukung `?refresh=1` untuk menyegarkan cache secara manual.
   - Di `doPost`, selalu gunakan `LockService.getScriptLock()` (`tryLock(15000)`), `SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID)` (bukan `getActiveSpreadsheet()`), dan `MailApp.getRemainingDailyQuota()` sebelum mengirim email.
   - Karena `PPID_BDK_Bandung_App` berupa standalone script, fungsi `setupDatabase()` otomatis mendaftarkan **installable `onEdit` trigger** (membutuhkan scope `script.scriptapp` di `appsscript.json`) agar kolom `Updated_At` dan cache statistik `#laporan` terbarui otomatis setiap petugas mengedit `Status` atau `Keterangan_Status` di Sheets, serta mendukung pengiriman email pembaruan status ke pemohon.
5. **Batas Ukuran Upload File:**
   - Payload base64 via `doPost` dibatasi oleh JavaScript di sisi klien: hanya menerima format `PDF`, `JPG`, `JPEG`, `PNG`, maksimal **2 MB per berkas** (total kiriman tetap aman di bawah batas payload & timeout GAS).

---

## 5. Sistem Desain Visual (`ui-ux-pro-max`)

Berdasarkan profil `Government/Public Service` dan `Government Portal / Civic Services` pada dataset `ui-ux-pro-max`:

- **Gaya Utama:** *Accessible & Ethical* + *Minimalism & Swiss Style* (bersih, grid terstruktur, tata letak lega, tanpa efek dekoratif berlebihan, tanpa animasi mencolok, tanpa gradien AI ungu/pink).
- **Palet Warna (Selaras Identitas Kemenag & Kontras Tinggi WCAG):**
  - `--color-bg`: `#F8FAFC` (latar utama bersih)
  - `--color-surface`: `#FFFFFF` (kartu & panel form)
  - `--color-surface-alt`: `#F1F5F9` (section pemisah & tabel baris selang-seling)
  - `--color-primary`: `#0D5C56` (hijau emerald tua khas Kemenag; kontras teks putih > 7.5:1 AAA)
  - `--color-primary-hover`: `#0A4641`
  - `--color-primary-soft`: `#F0FDFA` (latar highlight & badge aktif)
  - `--color-accent`: `#B45309` (emas/amber hangat; badge aksen `#FEF3C7` dengan teks `#78350F`)
  - `--color-text`: `#0F172A` (slate-900; kontras > 15:1)
  - `--color-text-secondary`: `#334155` (slate-700)
  - `--color-text-muted`: `#475569` (slate-600; kontras > 7:1)
  - `--color-border`: `#CBD5E1`
  - `--color-danger`: `#B91C1C` (latar error `#FEF2F2`)
  - `--color-focus`: `#0369A1` (focus ring `3px solid`, `outline-offset: 2px`)
- **Tipografi (`Corporate Trust`):**
  - Heading: **`Lexend`** (`600`, `700`) — keterbacaan tinggi.
  - Body & UI: **`Source Sans 3`** (`400`, `500`, `600`) — ukuran minimum `16px` pada mobile, `line-height: 1.6`, lebar paragraf `max-width: 68ch`.
  - Kode/Tiket/Metadata: **`JetBrains Mono`** (`font-variant-numeric: tabular-nums`).
  - Dimuat via Google Fonts dengan `display=swap` dan fallback sistem `ui-sans-serif, system-ui, sans-serif`.
- **Ikon & Aksesibilitas:**
  - **Tanpa emoji** sebagai ikon navigasi/kontrol; seluruh ikon menggunakan inline vector SVG bergaya seragam (`stroke-width: 1.75`, `width="20" height="20"`, `aria-hidden="true"` bila mendampingi teks).
  - *Skip link* *"Langsung ke konten utama"* di paling atas halaman.
  - Landmark semantik (`<header>`, `<nav>`, `<main>`, `<footer>`).
  - Komponen tab (`Informasi Publik` & `Permohonan & Keberatan`) memakai atribut ARIA lengkap (`role="tablist"`, `role="tab"`, `aria-selected`, `aria-controls`, `role="tabpanel"`).
  - Form menyediakan `<label for="...">`, tanda wajib `*`, pesan error inline (`aria-describedby`), ringkasan error yang bisa difokuskan (`role="alert" tabindex="-1"`), dan tombol submit dengan status `disabled` + `aria-busy="true"` selama pengiriman.
  - Target sentuh mobile minimal `44px` tinggi dengan jarak antar kontrol `>= 8px`, tanpa overflow horizontal (`min-width: 0; overflow-wrap: anywhere` untuk nama file Drive yang panjang), dan menghormati `@media (prefers-reduced-motion: reduce)`.

---

## 6. Arsitektur Informasi ("6 Rumah Utama")

### Navigasi Utama (Header Tunggal di Dalam UI)
Menu atas responsif (baris horizontal di desktop, menu drawer/hamburger aksesibel di mobile):
1. `Beranda` (`#beranda`)
2. `Profil PPID` (`#profil`)
3. `Informasi Publik` (`#informasi`)
4. `Standar Layanan` (`#standar-layanan`)
5. `Permohonan & Keberatan` (`#permohonan`)
6. `Laporan` (`#laporan`)

### Rincian Isi Tiap Rumah

#### Rumah 1: Beranda (`#beranda`)
- **Hero Ringkas:** Badge *PPID Pelaksana • Kementerian Agama RI*, judul utama **Pejabat Pengelola Informasi dan Dokumentasi (PPID) Balai Diklat Keagamaan Bandung**, deskripsi komitmen keterbukaan informasi publik, serta dua CTA utama: **Ajukan Permohonan Informasi** (`#permohonan`) dan **Jelajahi Informasi Publik** (`#informasi`).
- **Pencarian Dokumen Global:** Kotak pencarian instan yang menyaring nama dokumen dari seluruh 7 folder Drive sekaligus (menampilkan nama file, kategori folder asal, tanggal pembaruan, ukuran file, dan tombol **Lihat PDF** / **Unduh**).
- **Pintasan 4 Kategori Informasi Publik:** Kartu klik ke DIP/DIK, Informasi Berkala, Informasi Serta-Merta, Informasi Setiap Saat, dan Informasi Dikecualikan (menampilkan jumlah file terindeks per kategori).
- **Ringkasan Standar & Kontak:** Kartu ringkas biaya layanan (*Gratis / Rp 0*), jangka waktu layanan (*10 + 7 hari kerja*), jam operasional, alamat meja layanan PPID, email/WhatsApp resmi (dari `CONFIG`), serta tautan eksternal ke website utama BDK Bandung (`https://bdkbandung.kemenag.go.id/`) dan PPID Utama Kemenag (`https://ppid.kemenag.go.id/`).

#### Rumah 2: Profil PPID (`#profil`)
- **Konten UI Tetap:** Tentang PPID Pelaksana BDK Bandung, Visi & Misi Pelayanan Informasi Publik, Tugas & Fungsi PPID Pelaksana, serta daftar/kartu **Struktur Organisasi** (Atasan PPID, PPID Pelaksana, Bidang Pelayanan & Dokumentasi — dibaca dari `CONFIG.OFFICIALS` agar mudah diperbarui tanpa ubah HTML).
- **Dokumen Otomatis (`01_Profil_dan_SK_PPID`):** Menampilkan **SK Penetapan PPID BDK Bandung** dan dokumen profil resmi lainnya langsung dari Google Drive.

#### Rumah 3: Informasi Publik (`#informasi`)
Menyediakan **5 sub-tab** dengan kotak filter pencarian lokal dan daftar dokumen terurut dari terbaru:
1. **DIP & DIK (`02_Daftar_Informasi_DIP_DIK`):** Penjelasan Daftar Informasi Publik (DIP) & Daftar Informasi yang Dikecualikan (DIK) + file SK/PDF resmi dari Drive.
2. **Informasi Berkala (`03_Informasi_Berkala`):** Penjelasan cakupan wajib berkala (profil satker, rencana kerja, ringkasan DIPA/realisasi anggaran, LKJiP/LAKIP, hasil SKM/SPAK) + file dari Drive.
3. **Informasi Serta-Merta (`04_Informasi_Serta_Merta`):** Penjelasan informasi darurat/mendesak. **Penjaga anti-kosong:** bila array file Drive `04` kosong, menampilkan kotak status resmi *"Saat ini belum terdapat pengumuman informasi serta-merta yang perlu disampaikan."* (tidak tampil error/kosong).
4. **Informasi Setiap Saat (`05_Informasi_Setiap_Saat`):** Penjelasan cakupan (SOP layanan satker, data statistik diklat, perjanjian kerja sama/MoU, regulasi internal) + file dari Drive.
5. **Informasi Dikecualikan:** Penjelasan Pasal 17 UU No. 14/2008 & prinsip uji konsekuensi, menegaskan bahwa yang dipublikasikan adalah **daftar/SK jenis informasi yang dikecualikan** (*bukan* isi dokumen rahasia), serta menampilkan SK/DIK dari folder `02_Daftar_Informasi_DIP_DIK` (atau filter nama `DIK`/`Dikecualikan` bila digabung di folder `02`, dengan catatan panduan ke tim). *Keputusan desain: tetap memakai 7 folder publik sesuai rancangan agar tim tidak bingung—halaman Informasi Dikecualikan menampilkan penjelasan regulasi plus dokumen dari folder `02_Daftar_Informasi_DIP_DIK`.*

#### Rumah 4: Standar Layanan & Regulasi (`#standar-layanan`)
- **Maklumat Pelayanan:** Ditampilkan menonjol dalam kotak kutipan resmi (teks dari `CONFIG.MAKLUMAT`, mendukung tampilan salinan bertanda tangan dari Drive).
- **Alur Layanan 4 Langkah (UU No. 14/2008):**
  1. Pengajuan Permohonan (online/meja layanan)
  2. Verifikasi & Jawaban Tertulis (**maks. 10 hari kerja**, dapat diperpanjang **1x7 hari kerja**)
  3. Penyerahan Informasi (**Gratis**; biaya penggandaan/kirim jika hardcopy sesuai aturan)
  4. Pengajuan Keberatan ke Atasan PPID (**maks. 30 hari kerja**, ditanggapi maks. **30 hari kerja**)
- **Jadwal, Lokasi, & Dasar Hukum:** Ringkasan UU No. 14/2008, PP No. 61/2010, PERKI No. 1/2021, dan aturan PPID Kemenag.
- **Dokumen Otomatis (`06_Standar_Layanan_dan_SOP`):** Daftar PDF **SOP Pelayanan Informasi**, **SOP Keberatan**, PDF Maklumat, dan salinan regulasi.

#### Rumah 5: Permohonan & Keberatan (`#permohonan`)
Menyediakan **3 sub-tab**:
1. **Tab A — Form Permohonan Informasi Publik (Dinamis 3 Klasifikasi PERKI SLIP):**
   - **Kategori Pemohon (Radio/Segmented Control):**
     - `Perorangan`: Wajib unggah **KTP / Identitas Diri** (`ktp`).
     - `Kelompok Orang (Tak Berbadan Hukum)`: Wajib unggah **Surat Kuasa Khusus** (`surat_kuasa`), **KTP Penerima Kuasa** (`ktp_penerima_kuasa`), dan **KTP Pemberi Kuasa** (`ktp_pemberi_kuasa`, bisa 1 file gabungan PDF/gambar).
     - `Badan Hukum`: Wajib unggah **Akta Pendirian & Pengesahan Kemenkumham** (`akta_kemenkumham`) + **KTP Pengurus/Kuasa** (`ktp_pengurus`), serta **Surat Kuasa** (`surat_kuasa`, opsional bila dikuasakan).
   - **Field Identitas & Kontak:** Nama Lengkap/Penanggung Jawab, Nama Kelompok/Badan Hukum (muncul untuk kategori 2 & 3), Pekerjaan/Instansi, Nomor Identitas (KTP/SIM/Paspor/KTM), Alamat Lengkap, Email Aktif, No. HP/WhatsApp.
   - **Field Permohonan:** Rincian Informasi yang Dibutuhkan, Tujuan Penggunaan Informasi, Cara Memperoleh Informasi (*Melihat/Membaca/Mendengarkan/Mencatat* atau *Mendapatkan Salinan Informasi*), Cara Mendapatkan Salinan (*Email/Softcopy*, *Mengambil Langsung*, *Pos/Kurir*).
   - **Konfirmasi Pasca-Kirim:** Menampilkan **Nomor Tiket** (contoh `PPID-2026-0001`), ringkasan waktu proses, dan info pengiriman tanda terima ke email pemohon.
2. **Tab B — Form Pengajuan Keberatan:**
   - Field: **Nomor Tiket Permohonan Sebelumnya** (opsional/disarankan), Nama Pemohon/Kuasa, Email, No. HP/WA, **Alasan Keberatan** (pilihan sesuai Pasal 35 UU KIP: penolakan informasi, tidak disediakannya informasi berkala, tidak ditanggapinya permintaan, permintaan ditanggapi tidak sesuai, biaya tidak wajar, atau penyampaian melebihi jangka waktu), **Kasus Posisi / Uraian Keberatan**, dan unggah **Lampiran Pendukung** (opsional, maks. 2 MB).
   - **Konfirmasi Pasca-Kirim:** Menampilkan **Nomor Tiket Keberatan** (contoh `KEB-2026-0001`) + email notifikasi.
3. **Tab C — Cek Status Tiket:**
   - Input: Nomor Tiket (`PPID-YYYY-XXXX` atau `KEB-YYYY-XXXX`).
   - Output: Kartu status menampilkan **Nomor Tiket**, **Jenis Layanan**, **Tanggal Masuk**, **Status Terkini** (`Diterima`, `Diproses`, `Perlu Perpanjangan`, `Selesai`, `Ditolak`), **Catatan Petugas**, dan **Terakhir Diperbarui**. Tanpa menampilkan nama, kontak, rincian permohonan, atau file lampiran apa pun.

#### Rumah 6: Laporan Layanan (`#laporan`)
- **Ringkasan Statistik Layanan:** 4 kartu angka otomatis dari Sheet `Permohonan` + `Keberatan` (*Total Permohonan Masuk, Dalam Proses, Selesai, Total Keberatan*) dengan label konteks jelas.
- **Dokumen Otomatis (`07_Laporan_Layanan_PPID`):** Daftar PDF **Laporan Layanan Informasi Publik** (bulanan/triwulanan/tahunan) langsung dari Google Drive.

---

## 7. Arsitektur Backend (`Code.gs`), Kontrak API, & Struktur Drive/Sheets

### A. Struktur Folder Google Drive
1. **`PPID_BDK_Bandung_Publik`** *(Set izin 1x pada folder induk: `Anyone with the link = Viewer`)*:
   - `01_Profil_dan_SK_PPID`
   - `02_Daftar_Informasi_DIP_DIK`
   - `03_Informasi_Berkala`
   - `04_Informasi_Serta_Merta`
   - `05_Informasi_Setiap_Saat`
   - `06_Standar_Layanan_dan_SOP`
   - `07_Laporan_Layanan_PPID`
2. **`PPID_BDK_Bandung_Internal_Tim`** *(Set `Restricted` — hanya akun pengelola PPID BDK Bandung)*:
   - Spreadsheet **`PPID_BDK_Bandung_Database`** (tab `Permohonan` dan tab `Keberatan`)
   - Subfolder **`Lampiran_Permohonan`** (berisi subfolder otomatis per tiket `PPID-2026-XXXX/`)
   - Subfolder **`Lampiran_Keberatan`** (berisi subfolder otomatis per tiket `KEB-2026-XXXX/`)
   - Project Google Apps Script **`PPID_BDK_Bandung_App`**

### B. Skema Kolom Google Sheets (`PPID_BDK_Bandung_Database`)
- **Tab `Permohonan` (20 kolom):**
  `Timestamp | Nomor_Tiket | Kategori_Pemohon | Nama_Lengkap | Nama_Organisasi | Pekerjaan | No_Identitas | Alamat | Email | No_HP | Rincian_Informasi | Tujuan_Penggunaan | Cara_Memperoleh | Cara_Salinan | Link_Folder_Lampiran | Status | Keterangan_Status | Updated_At | Kirim_Email_Status | Notifikasi_Terakhir`
- **Tab `Keberatan` (14 kolom):**
  `Timestamp | Nomor_Tiket_Keberatan | Nomor_Tiket_Permohonan | Nama_Pemohon | Email | No_HP | Alasan_Keberatan | Uraian_Keberatan | Link_Lampiran | Status | Keterangan_Status | Updated_At | Kirim_Email_Status | Notifikasi_Terakhir`
- **Validasi Data & Otomatisasi Update Status:**
  - Fungsi sekali jalan `setupDatabase()` di `Code.gs` otomatis membuat header kolom, dropdown validasi pada kolom `Status` (`Diterima`, `Diproses`, `Perlu Perpanjangan`, `Selesai`, `Ditolak`), checkbox pada kolom `Kirim_Email_Status`, serta mendaftarkan **installable `onEdit` trigger** (`handleSheetEdit`).
  - Setiap petugas mengedit `Status` atau `Keterangan_Status`: `Updated_At` otomatis diisi waktu terkini (`yyyy-MM-dd HH:mm:ss`) dan cache statistik `#laporan` dibersihkan otomatis—**email belum terkirim** agar petugas bisa melengkapi catatan dengan tenang.
  - Setelah catatan siap, petugas mencentang kotak **`Kirim_Email_Status`** (di baris `Permohonan` maupun `Keberatan`). Trigger `handleSheetEdit` mengirim email pemberitahuan resmi berisi Nomor Tiket, Status terbaru, Catatan Petugas (`Keterangan_Status`), dan tautan Cek Status ke email pemohon, lalu otomatis mengembalikan checkbox ke `false` dan mencatat waktu/hasil di `Notifikasi_Terakhir`.
  - *(Pendukung tambahan: fungsi `sendPendingStatusEmail(sheetName, rowIndex)` juga bisa dipanggil lewat menu helper bila memakai container-bound, atau cukup via checkbox `Kirim_Email_Status` untuk standalone script.)*

### C. Kontrak JSON API (`Code.gs`)

1. **`GET ?action=bootstrap` (& optional `&callback=...` untuk JSONP, `&refresh=1` untuk bypass cache)**
   Mengembalikan:
   ```json
   {
     "ok": true,
     "generatedAt": "2026-12-28T09:50:00+07:00",
     "folders": {
       "profil": [ { "id": "...", "name": "...", "mimeType": "...", "sizeBytes": 123456, "updatedAt": "...", "viewUrl": "...", "downloadUrl": "..." } ],
       "dip": [],
       "berkala": [],
       "sertaMerta": [],
       "setiapSaat": [],
       "standar": [],
       "laporan": []
     },
     "stats": {
       "totalPermohonan": 0,
       "prosesPermohonan": 0,
       "selesaiPermohonan": 0,
       "totalKeberatan": 0
     }
   }
   ```
   *Catatan link Drive:* `viewUrl = https://drive.google.com/file/d/<id>/view`, `downloadUrl = https://drive.google.com/uc?export=download&id=<id>`. Hanya menyertakan file aktif (bukan folder/trashed).

2. **`GET ?action=status&ticket=PPID-2026-0001` (& optional `&callback=...`)**
   Mengembalikan status publik sanitasi (tanpa PII):
   ```json
   {
     "ok": true,
     "found": true,
     "ticket": {
       "ticketNumber": "PPID-2026-0001",
       "type": "Permohonan Informasi",
       "submittedAt": "2026-12-28 09:55:12",
       "status": "Diterima",
       "statusNote": "Menunggu verifikasi petugas PPID",
       "updatedAt": "2026-12-28 09:55:12"
     }
   }
   ```

3. **`POST` (`Content-Type: text/plain;charset=utf-8`, body JSON `{ action: "submitPermohonan" | "submitKeberatan", payload: {...}, files: [...] }`)**
   - Validasi server-side untuk wajib isi, honeypot anti-spam kosong (`website_url == ""`), rate-limit `CacheService` (maks. 5 kiriman/email/jam), kategori pemohon (`perorangan | kelompok | badan_hukum`), kelengkapan file per kategori, format (`PDF/JPG/PNG`), dan ukuran (`<= 2 MB` per file).
   - `LockService.getScriptLock()` (`tryLock(15000)`) menjamin penomoran tiket unik (`PPID-YYYY-0001` / `KEB-YYYY-0001`) dengan memindai baris kolom nomor tiket yang ada + counter aman.
   - Menyimpan file ke subfolder Drive Private baru per tiket, menulis baris ke Google Sheets dengan `Utilities.formatDate(..., tz, "yyyy-MM-dd HH:mm:ss")`, menghapus cache statistik, lalu mengirim email tanda terima awal ke pemohon + notifikasi ke `CONFIG.ADMIN_EMAIL` (default `bdkbdg82@gmail.com`), dengan cek kuota `MailApp.getRemainingDailyQuota() > 1` di dalam `try/catch`.
   - Mengembalikan `{ ok: true, ticketNumber: "PPID-2026-0001", submittedAt: "...", emailSent: true|false }`.

---

## 8. Struktur Proyek, Build, & Strategi Migrasi Server

```text
ppid-bdk-bandung/
├── frontend/                  # 100% Web Standar Portabel (siap upload ke server apa pun)
│   ├── index.html
│   ├── styles.css
│   ├── config.js              # Pusat konfigurasi instansi, pejabat, kontak, & API_BASE_URL
│   ├── utils.js               # Helper murni (filter pencarian, validasi form/file, format ukuran/tanggal)
│   └── app.js                 # Router hash, rendering 6 Rumah, fetch/JSONP, & form handler
├── gas/                       # Target Google Apps Script
│   ├── Code.gs                # Backend JSON API + doGet(HtmlService) + setupDatabase() + handleSheetEdit()
│   ├── appsscript.json        # V8 runtime, Asia/Jakarta, scopes Drive/Sheets/Mail/ScriptApp (trigger)
│   └── Index.html             # Hasil build otomatis (CSS/JS di-inline ke 1 file untuk editor GAS)
├── scripts/
│   └── build-gas.mjs          # Bundler Node.js tanpa dependensi eksternal -> menghasilkan gas/Index.html
├── tests/
│   └── unit.test.mjs          # Pengujian unit Node (node --test) untuk utils.js, validasi PERKI, & bundler
└── docs/
    ├── Usulan_Portal_PPID_BDK_Bandung.pdf
    ├── Usulan_Portal_PPID_BDK_Bandung.docx
    ├── PANDUAN_SETUP_DAN_SERAH_TERIMA.md  # Disiapkan saat tahap implementasi
    └── superpowers/specs/
        └── 2026-12-28-ppid-bdk-bandung-design.md
```

### Jalur Migrasi ke Server Sendiri (Masa Depan)
1. Unggah seluruh isi folder `frontend/` (`index.html`, `styles.css`, `config.js`, `utils.js`, `app.js`) ke direktori web server (`public_html` cPanel / Nginx / Apache di subdomain resmi).
2. **Tahap Transisi Nol-Downtime:** Cukup arahkan `CONFIG.API_BASE_URL` tetap ke URL `/exec` Apps Script—website sudah tampil di server/domain resmi sambil tetap membaca folder Google Drive & Sheets.
3. **Migrasi Penuh (Opsional):** Bila suatu saat backend & penyimpanan dokumen juga dipindahkan ke PHP/Laravel/Node/database internal, cukup sediakan 3 endpoint JSON yang sama (`GET ?action=bootstrap`, `GET ?action=status`, `POST submitPermohonan/submitKeberatan`) dan ubah `CONFIG.API_BASE_URL` di `config.js` tanpa mengubah satu baris pun kode UI.

---

## 9. Keputusan Default yang Diambil dalam Desain Ini
*(Bagian ini merangkum keputusan teknis ringan agar pembangunan berjalan cepat dan konsisten — silakan koreksi jika ada kebijakan khusus BDK Bandung)*

1. **Pengaman kirim email pembaruan status di Sheets (`Kirim_Email_Status`):** Email update status ke pemohon dipicu dengan mencentang kolom checkbox `Kirim_Email_Status` setelah petugas selesai mengedit `Status` dan `Keterangan_Status` (otomatis ter-uncheck setelah terkirim dan mencatat waktu di `Notifikasi_Terakhir`), sementara kolom `Updated_At` selalu terbarui otomatis via installable `onEdit` trigger. Ini mencegah email setengah jadi terkirim sebelum petugas selesai menulis keterangan.
2. **Proteksi anti-spam `doPost` tanpa CAPTCHA pihak ketiga:** Memakai field honeypot tersembunyi + *rate-limit* `CacheService` (maks. 5 kiriman per email per jam) + batas file 2 MB, sehingga tidak bergantung pada kunci layanan eksternal yang bermasalah di origin `*.googleusercontent.com` dan menjaga kuota 100 email/hari akun Gmail reguler.
3. **Halaman `Informasi Dikecualikan`** menggunakan folder Drive `02_Daftar_Informasi_DIP_DIK` bersama dokumen DIP agar struktur tetap tepat **7 folder publik** (menghindari folder berlebih bagi tim pengelola).
4. **Upload file per berkas dibatasi maks. 2 MB** (`PDF/JPG/PNG`) dengan opsi menggabungkan KTP pemberi kuasa kelompok ke 1 file agar tetap aman terhadap batas payload & durasi eksekusi `doPost` Apps Script.
5. **Data identitas & pejabat BDK Bandung** (`CONFIG.ADMIN_EMAIL` default `bdkbdg82@gmail.com`, alamat meja PPID, jam operasional, WhatsApp resmi, nama/jabatan Atasan PPID & PPID Pelaksana) dipusatkan di satu objek konfigurasi agar tim bisa langsung melengkapinya di satu tempat sebelum tayang.
6. **Menu atas situs** menggunakan **hash routing** di dalam HTML (`#beranda`..`#laporan`) di atas Google Sites *Full Page Embed* agar Google Sites tidak menampilkan menu ganda dan tidak me-reload iframe tiap pindah tab.
7. **Integrasi `setupDatabase()` otomatis di `Code.gs`:** Cukup dijalankan 1 kali dari editor Apps Script untuk otomatis membuat header kolom, validasi dropdown status, checkbox `Kirim_Email_Status`, dan mendaftarkan trigger `handleSheetEdit` pada Spreadsheet baru.

---

## 10. Revisi Hosting Frontend (GitHub Pages + Apps Script JSON API)
*Pembaruan disepakati setelah selesai pembangunan tahap 1:*
- **Hosting Frontend dipindahkan ke GitHub Pages** (repo publik di bawah kepemilikan akun GitHub BDK, dengan kontributor push memakai akun pribadi melalui `.github/workflows/pages.yml` yang otomatis menayangkan folder `frontend/`).
- **Backend tetap di Google Apps Script (`gas/Code.gs`)** sebagai JSON API murni (`?action=ping|bootstrap|status` dan `POST` `submitPermohonan|submitKeberatan`) + trigger Sheets, sehingga tidak lagi memerlukan penyalinan `gas/Index.html` maupun iframe Google Sites (*Full Page Embed*). Jika URL `/exec` dibuka langsung di browser tanpa `?action`, `doGet` menampilkan halaman ringan dengan tombol menuju `GAS_CONFIG.PORTAL_PUBLIC_URL`.
- **`frontend/index.html` & `frontend/app.js`** dilengkapi favicon SVG, meta tag Open Graph, judul tab dinamis (`getPageTitle`), serta pesan error respons non-JSON yang lebih informatif pada `postApiJson`.
