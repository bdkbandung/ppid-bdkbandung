# Product Requirements Document (PRD): Portal Website PPID Pelaksana BDK Bandung

**Tanggal:** 29 Desember 2026
**Versi:** 2.0 (Redesign Visual Nimbus + Kelengkapan PPID Jabar + Alur End-to-End hingga Feedback)
**Status:** Menunggu Persetujuan Pemilik Proyek
**Lokasi Proyek:** `D:\Fauzan\Project PPID BDK Bandung`
**Repository & Hosting Frontend:** `https://github.com/bdkbandung/ppid-bdkbandung.git` (GitHub Pages: `https://bdkbandung.github.io/ppid-bdkbandung/`, commit oleh kontributor `fauzanahmadan`)
**Folder Google Drive Induk (Sementara):** `https://drive.google.com/drive/u/2/folders/197if6zg0AQswY7bZEhXQVUgYtA94Vs5p` (Folder ID: `197if6zg0AQswY7bZEhXQVUgYtA94Vs5p`)
**Backend & Penyimpanan:** Google Apps Script + Google Drive + Google Sheets Private (deployment awal pada `bdkbdg82@gmail.com`, siap transfer kepemilikan ke akun resmi PPID BDK Bandung)

---

## 1. Tujuan Produk & Latar Belakang

Portal Website **Pejabat Pengelola Informasi dan Dokumentasi (PPID) Pelaksana Balai Diklat Keagamaan (BDK) Bandung** dibangun sebagai kanal resmi keterbukaan informasi publik di bawah Kementerian Agama RI untuk:

1. Memenuhi amanat **UU Nomor 14 Tahun 2008** tentang Keterbukaan Informasi Publik (UU KIP), **PP Nomor 61 Tahun 2010**, **PERKI Nomor 1 Tahun 2021** tentang Standar Layanan Informasi Publik (SLIP), serta Keputusan Menteri Agama terkait PPID.
2. Menyediakan bukti dukung (*evidence*) yang terstruktur, mudah diverifikasi, dan siap audit bagi pembangunan **Zona Integritas (ZI)** menuju WBK/WBBM.
3. Menyediakan layanan permohonan informasi dan pengajuan keberatan secara **end-to-end**, mulai dari pengisian formulir online, pelacakan status tiket, penyampaian jawaban resmi, hingga pengisian **feedback kepuasan layanan** setelah informasi diterima.
4. Menjaga operasional harian tim pengelola BDK Bandung tetap sederhana: seluruh dokumen berbasis **PDF** (SK, DIP/DIK, Informasi Berkala/Serta-Merta/Setiap Saat, SOP, Alur Layanan, Tata Cara, Maklumat, Regulasi, dan Laporan) cukup diunggah sekali ke **Google Drive**, lalu otomatis tampil dan dapat dibaca langsung lewat **embed PDF** di website tanpa menyentuh kode.

### Pengguna Sasaran
1. **Masyarakat Umum & Pemohon Informasi** (peserta diklat, akademisi, media, organisasi/badan hukum): mencari dokumen publik, membaca PDF langsung di web, mengajukan permohonan atau keberatan, memantau progres tiket, dan memberi penilaian layanan.
2. **Tim Pengelola & Petugas PPID BDK Bandung**: mengunggah/memperbarui dokumen PDF di 7 folder Google Drive publik dan memproses tiket layanan di Google Sheets Private tanpa perlu mengedit kode HTML/JS.
3. **Tim Penilai Internal (TPI) & Tim Penilai Nasional (TPN) Zona Integritas**: memeriksa kelengkapan dokumen PPID, standar layanan, ketersediaan loket permohonan/keberatan, dan bukti evaluasi kepuasan masyarakat.

---

## 2. Goals, Non-Goals, dan Anti-Goals

### Goals
1. **Kelengkapan PPID Murni yang Diperkaya (Opsi A + Referensi PPID Jabar):** Menyediakan 6 menu utama yang mencakup seluruh elemen wajib PPID dan evidence ZI, termasuk slot Profil Pimpinan/LHKPN, Tata Cara Penyelesaian Sengketa Informasi, Tata Cara Pengaduan Penyalahgunaan Wewenang, serta FAQ spesifik PPID BDK Bandung.
2. **Konsep Upload Drive & Embed PDF Terpadu:** Seluruh dokumen berformat PDF (termasuk SOP, Alur Layanan, Tata Cara, dan Maklumat) dikelola tunggal di 7 folder Google Drive publik dan ditampilkan langsung lewat komponen **Embedded PDF Viewer** di website plus tombol buka tab baru dan unduh.
3. **Layanan End-to-End hingga Feedback (Cara 1):** Menjalankan siklus penuh Permohonan Informasi (3 kategori PERKI + unggah berkas maks. 2 MB) dan Pengajuan Keberatan (7 alasan UU KIP), termasuk status `Perlu Perbaikan`, penyampaian jawaban resmi melalui email, timeline progres publik tanpa PII, dan formulir **Feedback Layanan** terikat Nomor Tiket yang hasilnya terekap otomatis ke statistik Laporan.
4. **Identitas Visual Modern (Nimbus + Kemenag):** Mengadopsi daya tarik visual template **Nimbus** pada Hero Beranda (latar atmosferik deep emerald-navy bertekstur dither halus, tipografi `Schibsted Grotesk` + aksen mikro `Silkscreen`, dan kotak pencarian dokumen Liquid Glass `720px`) yang bertransisi ke kanvas baca terang yang bersih untuk keterbacaan optimal.
5. **Portabel & Siap Migrasi Server:** Frontend tetap 100% HTML/CSS/JS statis murni tanpa `google.script.run` atau template server Apps Script, berjalan ringan di GitHub Pages dan siap dipindahkan ke server BDK Bandung kapan saja.

### Non-Goals
- Tidak membangun direktori 42 OPD atau 27 Kabupaten/Kota seperti PPID Provinsi (tidak relevan untuk level satuan kerja BDK Bandung).
- Tidak membangun CMS berita, galeri foto kegiatan, atau kalender event (tetap menjadi peran situs utama `https://bdkbandung.kemenag.go.id/`).
- Tidak membangun portal Pengadaan Barang dan Jasa (LPSE/SiRUP/e-Katalog) terpisah; dokumen pengadaan satker bila ada cukup masuk folder `03_Informasi_Berkala`.
- Tidak membangun sistem akun/login pengguna untuk pemohon informasi.
- Tidak memasang widget overlay aksesibilitas pihak ketiga yang berat; aksesibilitas WCAG AA dibangun secara native di HTML/CSS/JS.

### Anti-Goals (Kegagalan yang Wajib Dicegah)
- **Error *Request Access* saat dibuka asesor ZI:** Dicegah dengan mengunci izin publik (*Anyone with the link = Viewer*) satu kali pada folder induk `PPID_BDK_Bandung_Publik`.
- **Kebocoran data pribadi (PII) atau dokumen jawaban pemohon lain:** Karena nomor tiket berurutan (`PPID-YYYY-XXXX`), halaman Cek Status publik dilarang keras menampilkan nama, NIK, email, nomor HP, lampiran identitas, maupun link dokumen jawaban; link dokumen jawaban hanya dikirim ke email resmi pemohon (Cara 1).
- **Halaman terlihat kosong atau rusak saat PDF belum lengkap:** Setiap kategori dan bagian Standar Layanan memiliki teks pengantar ringkas dan kotak status resmi (empty state) jika folder Drive masih kosong.
- **Angka statistik atau testimoni fiktif:** Dilarang menampilkan angka dummy atau skor kepuasan palsu; seluruh angka wajib berasal dari Drive/Sheets nyata atau menampilkan keterangan jujur bila belum ada data.

---

## 3. Pendekatan yang Dipertimbangkan & Keputusan Utama

### A. Cakupan Fitur (Diadaptasi dari PPID Provinsi Jawa Barat)
| Opsi | Ringkasan | Trade-off | Keputusan |
|---|---|---|---|
| **Opsi A: Pengayaan Terarah di Atas Fondasi Sekarang** | Pertahankan arsitektur 7 folder Drive + Sheets Private, lalu lengkapi isi mengikuti kelengkapan PPID Jabar (Profil Pimpinan/LHKPN, Tata Cara Sengketa & Pengaduan Wewenang, status `Perlu Perbaikan`, FAQ PPID BDK) + siklus end-to-end hingga Feedback. | Fokus pada bukti dukung ZI dan kemudahan operasional tim non-teknis tanpa menambah beban CMS berita/galeri. | **Dipilih** |
| **Opsi B: Ekspansi Penuh ala Portal Provinsi** | Tambah katalog tabel DIP berbasis Sheets, halaman berita, galeri, grafik tahunan multi-dimensi. | Risiko halaman terbengkalai tinggi karena tim pengelola satker terbatas dan terjadi tumpang tindih dengan website utama. | Ditolak |

### B. Penyampaian Jawaban Resmi & Verifikasi Feedback
| Opsi | Ringkasan | Trade-off | Keputusan |
|---|---|---|---|
| **Cara 1: Jawaban via Email + Cek Status Tanpa Link File** | Link dokumen jawaban resmi dan tautan Feedback dikirim langsung ke email pemohon. Halaman Cek Status publik menampilkan timeline progres saja; form Feedback memverifikasi kecocokan Nomor Tiket + Email pemohon. | Paling aman terhadap penebakan nomor tiket berurutan dan paling ringan di Apps Script. | **Dipilih** |
| **Cara 2: Cek Status + Unduh Jawaban dengan PIN/Kode Akses** | Sistem menerbitkan Nomor Tiket + PIN unik untuk membuka dokumen jawaban langsung di web. | Memerlukan penyimpanan/pemulihan PIN dan meningkatkan risiko eksposur jika PIN tersebar. | Ditolak |

### C. Penggabungan Gaya Visual (Nimbus + PPID Jabar)
| Pendekatan | Ringkasan | Trade-off | Keputusan |
|---|---|---|---|
| **Pendekatan 1: Hero Atmosferik Nimbus + Kanvas Konten Terang** | Hero Beranda mengadopsi gaya visual Nimbus (atmosfer deep emerald-navy bertekstur dither, `Schibsted Grotesk` + `Silkscreen`, kotak pencarian Liquid Glass `720px` + chips + tombol Pause/Play), sedangkan area di bawah hero dan sub-halaman memakai kanvas terang bersih (`#F6F8FA` / `#FFFFFF`) dengan kartu solid. | Menggabungkan kesan modern Nimbus di pandangan pertama dengan keterbacaan maksimal untuk tabel dokumen, PDF embed, form PERKI panjang, dan screenshot evidence ZI. | **Dipilih** |
| **Pendekatan 2: Full Dark Nimbus Menyeluruh** | Seluruh 6 halaman memakai kanvas gelap `#0B1626`. | Kurang nyaman untuk form panjang dan dokumen formal bagi sebagian pengguna umum/asesor instansi. | Ditolak |
| **Pendekatan 3: Hybrid Nimbus + Toggle Mode Gelap Penuh** | Default terang di bawah hero ditambah toggle tema gelap penuh. | Menambah kompleksitas pengujian kontras dan perawatan dua tema CSS. | Ditolak |

### D. Penyesuaian Referensi Nimbus (Protokol Konflik `antislop` R-37, Disetujui)
1. **Penggantian video danau anime:** Latar hero diganti kanvas atmosferik deep emerald-navy bertekstur *ordered color-dither* halus (ringan di GitHub Pages, menghormati `prefers-reduced-motion`, memiliki tombol Pause/Play bila dianimasikan, dan mendukung pemasangan foto resmi Gedung BDK Bandung nantinya melalui `config.js`).
2. **Penghapusan pill `NOW IN BETA` + titik hijau berkedip:** Sesuai aturan `antislop`, titik indikator berkedip tanpa status live nyata dihapus dan diganti label teks resmi instansi yang tenang tanpa efek glow atau kedip dekoratif.

---

## 4. Arsitektur Sistem, Hosting, & Integrasi Data

```text
[Browser Pengguna / Asesor ZI]
   |
   | HTTPS (Static HTML / CSS / JS)
   v
[GitHub Pages: bdkbandung/ppid-bdkbandung (folder frontend/)]
   |
   | 1) GET ?action=bootstrap|status|ping  (fetch + fallback JSONP)
   | 2) POST text/plain JSON               (submitPermohonan | submitKeberatan | submitFeedback)
   | 3) Embedded PDF Preview               (<iframe src="https://drive.google.com/file/d/<ID>/preview">)
   v
[Google Apps Script Web App: gas/Code.gs (/exec)]
   |
   +---> [Google Drive Publik: PPID_BDK_Bandung_Publik (Anyone = Viewer)]
   |        ├── 01_Profil_dan_SK_PPID
   |        ├── 02_Daftar_Informasi_DIP_DIK
   |        ├── 03_Informasi_Berkala
   |        ├── 04_Informasi_Serta_Merta
   |        ├── 05_Informasi_Setiap_Saat
   |        ├── 06_Standar_Layanan_dan_SOP
   |        └── 07_Laporan_Layanan_PPID
   |
   +---> [Google Drive & Sheets Private: PPID_BDK_Bandung_Internal_Tim (Restricted)]
            ├── PPID_BDK_Bandung_Database (Sheets: Tab Permohonan, Tab Keberatan, Tab Feedback)
            ├── Lampiran_Permohonan/
            ├── Lampiran_Keberatan/
            └── Jawaban_Permohonan_Private/ (opsional untuk PDF jawaban yang dikirim via email)
```

### Konsep Wajib: Upload Drive & Embed PDF di Website
Seluruh dokumen berbau PDF (SK PPID, Struktur, Profil Pimpinan/LHKPN, DIP & DIK, Informasi Berkala, Serta-Merta, Setiap Saat, **SOP PPID, Alur Layanan, Tata Cara Permohonan, Tata Cara Keberatan, Tata Cara Sengketa Informasi, Tata Cara Pengaduan Penyalahgunaan Wewenang, Maklumat Pelayanan bertanda tangan, Regulasi**, dan **Laporan**) dikelola dengan satu mekanisme tunggal:

1. **Alur Tim Pengelola (Sekali Setup):** Tim cukup mengunggah file `.pdf` dengan nama deskriptif (misal `01_Alur_Layanan_Informasi_Publik.pdf`, `02_SOP_Pelayanan_PPID.pdf`, `03_Tata_Cara_Sengketa_Informasi.pdf`) ke subfolder yang sesuai di `PPID_BDK_Bandung_Publik`.
2. **Kontrak Data Backend (`action=bootstrap`):** Untuk setiap file di 7 folder publik, `Code.gs` menyertakan:
   - `id`: ID file Google Drive
   - `name`: nama file
   - `mimeType`: tipe MIME (mis. `application/pdf`)
   - `sizeBytes`: ukuran file dalam byte
   - `updatedAt`: timestamp pembaruan terakhir (ISO 8601)
   - `viewUrl`: `https://drive.google.com/file/d/<id>/view`
   - `previewUrl`: `https://drive.google.com/file/d/<id>/preview`
   - `downloadUrl`: `https://drive.google.com/uc?export=download&id=<id>`
   - Untuk file native Google Docs/Sheets/Slides yang tidak sengaja ditaruh di folder publik, backend tetap menyediakan URL preview (`/preview`) dan export PDF (`export?format=pdf`) agar pratinjau tidak rusak.
3. **Komponen Embedded PDF Viewer di Frontend:**
   - **Mode Pratinjau Inline (Khusus Standar Layanan & Dokumen Utama):** Pada halaman *Standar Layanan*, daftar dokumen dari folder `06_Standar_Layanan_dan_SOP` tampil berdampingan (desktop) atau bertumpuk (mobile) dengan **panel Embed PDF aktif** (`<iframe>` memuat `previewUrl` dokumen pertama/terpilih secara otomatis) sehingga pengunjung bisa langsung membaca SOP, Alur, dan Tata Cara tanpa pindah tab.
   - **Mode Modal / Drawer Pratinjau (Lintas Semua Halaman):** Setiap baris dokumen di *Beranda* (hasil pencarian), *Profil*, *Informasi Publik*, dan *Laporan* menyediakan tombol **Baca (Embed)**, **Tab Baru**, dan **Unduh**. Klik **Baca (Embed)** membuka modal aksesibel berisi `<iframe>` `previewUrl` dengan ukuran eksplisit (`width: 100%`, `height: min(75vh, 720px)`), tombol tutup `Escape` + fokus kembali ke tombol pemicu, dan tautan fallback *"Tidak tampil? Buka PDF di tab baru"* untuk browser yang memblokir cookie pihak ketiga.
   - **Lazy Loading & Stabilitas Layout:** `<iframe>` embed di modal baru diisi atribut `src` saat modal dibuka, sedangkan panel inline memakai dimensi tetap agar bebas pergeseran tata letak (CLS).

---

## 5. Arsitektur Informasi & Spesifikasi 6 Menu Utama

Navigasi utama memakai *hash routing* (`#...`) agar seluruh tautan bekerja stabil di GitHub Pages tanpa error 404. Setiap item navigasi mengarah ke halaman nyata yang lengkap.

### 1. Beranda (`#beranda`)
- **Hero Atmosferik Nimbus (Full-Viewport, `min-height: 560px`):**
  - **Navbar Transparan Mengambang** di atas hero (transisi menjadi solid terang berborder halus saat di-scroll ke area konten): Logo Kementerian Agama RI (`./assets/logo-kemenag.png`) + wordmark `PPID BDK Bandung` + tag mikro `[PPID]` (`Silkscreen`), 6 menu navigasi utama, dan 1 tombol pill kaca `Ajukan Permohonan` (`#permohonan`).
  - **Panggung Tengah Hero:** Label instansi polos (`Kementerian Agama RI • Balai Diklat Keagamaan Bandung`), judul utama `<h1>` (*Layanan Keterbukaan Informasi Publik BDK Bandung*), subjudul ringkas (maks. 44ch), dan **Kotak Pencarian Global Liquid Glass (`min(720px, 100%)`, radius `28px`)** yang mencari nama dokumen lintas seluruh 7 folder Drive secara real-time.
  - **Suggestion Chips di dalam Composer:** Tombol pintas klik cepat yang langsung mengisi kata kunci atau menavigasi kategori (`SK PPID`, `DIP`, `DIPA`, `SOP & Alur`, `LKJiP`), tombol reset, dan tombol kirim bulat putih (`#FFFFFF`).
  - **Kontrol Utilitas Hero:** Tombol Pause/Play kecil (`36x36` dengan area sentuh aman `44x44`) di pojok kanan bawah hero bila kanvas latar beranimasi (tersembunyi/statis otomatis bila `prefers-reduced-motion: reduce`).
- **Strip 4 Kartu Aksi Cepat Layanan (Adaptasi PPID Jabar):** Tepat di bawah hero pada kanvas terang:
  1. **Ajukan Permohonan Informasi** (`#permohonan/permohonan`)
  2. **Ajukan Keberatan Informasi** (`#permohonan/keberatan`)
  3. **Cek Status Tiket** (`#permohonan/status`)
  4. **Isi Feedback Layanan** (`#permohonan/feedback`)
- **Ringkasan Statistik Layanan Nyata (Adaptasi PPID Jabar):** Dua kolom asimetris (kiri: narasi transparansi + tautan ke `#laporan`; kanan: metrik nyata dari Drive & Sheets: **Total Dokumen Publik**, **Total Permohonan Masuk**, **Permohonan Selesai**, dan **Rata-Rata Kepuasan** yang menampilkan `"Belum ada penilaian"` bila jumlah responden = 0).
- **Pintasan Kategori Informasi Publik:** Daftar terstruktur dengan jumlah file nyata per kategori menuju `#informasi/{tab}` dan `#standar-layanan`, lengkap dengan tombol *Segarkan Data Drive*.
- **Indikator Mode Pratinjau Non-Intrusif:** Bila `API_BASE_URL` belum diisi, tampilkan catatan status tenang di bagian bawah Beranda (tidak mengganggu Hero).

### 2. Profil (`#profil`)
Menggabungkan **Profil PPID** dan **Profil Instansi/Pimpinan** ala PPID Jabar dalam satu halaman terstruktur:
- **Sub-bagian 1: Profil PPID Pelaksana BDK Bandung:** Kedudukan sebagai PPID Pelaksana di bawah Kemenag RI, Visi & Misi layanan informasi, Tugas & Fungsi, serta Struktur Organisasi Pengelola PPID (Atasan PPID, PPID Pelaksana, Petugas Layanan dari `config.js`).
- **Sub-bagian 2: Profil Instansi, Pimpinan, & Slot LHKPN:** Ringkasan tugas BDK Bandung, budaya kerja **JUARA** (*Jujur, Unggul, Akuntabel, Responsif, Amanah*), serta slot profil Kepala BDK Bandung dan tautan/dokumen LHKPN (memakai placeholder berlabel jujur `[Belum diisi di config.js]` hingga data resmi dimasukkan, atau ditarik langsung dari PDF di folder `01`).
- **Dokumen Resmi & SK PPID (Upload Drive + Embed PDF):** Daftar file dari folder `01_Profil_dan_SK_PPID` (SK Penetapan PPID, Profil Pimpinan/LHKPN PDF, Struktur Organisasi PDF) lengkap dengan tombol **Baca (Embed)**, **Tab Baru**, dan **Unduh**.

### 3. Informasi Publik (`#informasi`)
Memakai 5 sub-tab aksesibel (`role="tablist"`, navigasi panah kiri/kanan + `Home`/`End`):
1. **DIP & DIK (`#informasi/dip`):** Membaca folder `02_Daftar_Informasi_DIP_DIK`.
2. **Informasi Berkala (`#informasi/berkala`):** Membaca folder `03_Informasi_Berkala` (profil satker, program kerja, DIPA/realisasi anggaran, LKJiP/LAKIP, SKM/SPAK).
3. **Informasi Serta-Merta (`#informasi/serta-merta`):** Membaca folder `04_Informasi_Serta_Merta`. Jika kosong, otomatis menampilkan kotak keterangan resmi: *"Saat ini belum terdapat pengumuman informasi serta-merta yang perlu disampaikan."*
4. **Informasi Setiap Saat (`#informasi/setiap-saat`):** Membaca folder `05_Informasi_Setiap_Saat` (SOP satker, statistik diklat, MoU/kerja sama, regulasi internal).
5. **Informasi Dikecualikan (`#informasi/dikecualikan`):** Kotak penjelasan hukum Pasal 17 UU KIP (yang dipublikasikan adalah SK & daftar jenis informasi yang dikecualikan, bukan isi dokumen rahasia) + dokumen SK DIK dari folder `02_Daftar_Informasi_DIP_DIK`.

Setiap sub-tab menyediakan kotak saring cepat (*filter*) nama file dalam kategori dan tombol **Baca (Embed)**, **Tab Baru**, serta **Unduh**.

### 4. Standar Layanan (`#standar-layanan`)
Dirancang mengikuti kelengkapan **PPID Jabar** dengan pendekatan **Upload Drive -> Embed PDF**:
- **Maklumat Pelayanan & Ringkasan Waktu/Biaya:** Kutipan resmi Maklumat Pelayanan BDK Bandung, informasi biaya (**Gratis** untuk layanan informasi; biaya penggandaan/pengiriman ditanggung pemohon sesuai ketentuan), jangka waktu (**10 hari kerja + perpanjangan 1 x 7 hari kerja** untuk permohonan; **30 hari kerja** pengajuan dan tanggapan keberatan; **14 hari kerja** pengajuan sengketa ke Komisi Informasi), alamat meja layanan, dan jam operasional.
- **Cakupan 4 Prosedur Standar (Ringkasan Singkat + Acuan PDF):**
  1. Alur & Tata Cara Permohonan Informasi Publik
  2. Tata Cara Pengajuan Keberatan
  3. Tata Cara Penyelesaian Sengketa Informasi (Komisi Informasi)
  4. Tata Cara Pengaduan Penyalahgunaan Wewenang / Pelaporan Pejabat Badan Publik (termasuk tautan kanal SP4N-LAPOR!)
- **Panel Embed PDF Standar Layanan (`06_Standar_Layanan_dan_SOP`):** Daftar seluruh PDF yang diunggah tim ke folder `06` (SOP PPID, PDF Alur Layanan, PDF Tata Cara Sengketa & Pengaduan Wewenang, Maklumat bertanda tangan, Regulasi UU KIP/PP/PERKI/KMA) terhubung langsung ke **Embedded PDF Viewer inline** sehingga pengunjung cukup klik nama dokumen di daftar untuk langsung membacanya di halaman. Bila folder `06` masih kosong, tampilkan empty state resmi yang rapi.
- **FAQ Spesifik PPID BDK Bandung:** Daftar pertanyaan nyata seputar layanan PPID BDK Bandung (menggunakan komponen accordion aksesibel):
  - Siapa yang dapat mengajukan permohonan informasi dan apa syarat berkasnya (Perorangan, Kelompok, Badan Hukum)?
  - Berapa lama waktu tunggu jawaban permohonan dan apakah ada biayanya?
  - Bagaimana cara memantau status tiket dan apa yang harus dilakukan jika status `Perlu Perbaikan`?
  - Kapan dan bagaimana cara mengajukan keberatan jika permohonan ditolak atau tidak ditanggapi?
  - Bagaimana cara memberikan feedback setelah menerima informasi?

### 5. Layanan Online End-to-End (`#permohonan`)
Terdiri dari 4 sub-tab terintegrasi (`role="tablist"`):
1. **Form Permohonan Informasi (`#permohonan/permohonan`)**
2. **Form Pengajuan Keberatan (`#permohonan/keberatan`)**
3. **Cek Status Tiket (`#permohonan/status`)**
4. **Feedback Layanan (`#permohonan/feedback`)**

Rincian penuh alur kerja, validasi, status, dan kontrak data dijabarkan di **Bagian 6**.

### 6. Laporan (`#laporan`)
Mengadopsi pemisahan transparansi **PPID Jabar**:
- **Statistik Layanan Real-Time (Dari Google Sheets):**
  - Total Permohonan Masuk, Sedang Diproses/Verifikasi, Permohonan Selesai, Total Keberatan.
  - **Ringkasan Evaluasi Kepuasan Layanan (Feedback):** Rata-rata skor keseluruhan (`X.X / 5.0`), rincian rata-rata **Kecepatan** & **Kemudahan**, persentase **Informasi Sesuai Penuh (`Ya`)**, serta total responden nyata dari tab `Feedback`. Jika responden = 0, tampilkan label jujur *"Belum ada penilaian layanan"* tanpa angka fiktif.
- **Arsip Laporan PPID & Kinerja (`07_Laporan_Layanan_PPID`):** Daftar & **Embed PDF** untuk Laporan Layanan Informasi Publik (bulanan/triwulanan/tahunan) serta arsip laporan kinerja/akuntabilitas terkait yang diunggah ke folder `07`.

### Footer Resmi Instansi (Tampil di Seluruh Halaman)
- Identitas & Logo Kementerian Agama RI + PPID Pelaksana BDK Bandung.
- Alamat Meja Layanan, Jam Operasional, Email, dan Kontak WhatsApp/Telepon (dari `config.js`).
- Tautan Instansi Terkait: Website Utama BDK Bandung (`https://bdkbandung.kemenag.go.id/`), PPID Utama Kemenag (`https://ppid.kemenag.go.id/`), Portal SP4N-LAPOR! (`https://www.lapor.go.id/`), dan Komisi Informasi Pusat (`https://komisiinformasi.go.id/`).
- Pintasan langsung ke **Cek Status Tiket** dan **Isi Feedback Layanan**.

---

## 6. Spesifikasi Alur End-to-End (Permohonan, Keberatan, hingga Feedback)

### A. Siklus Status (State Machine)

#### 1. Permohonan Informasi (`PPID-YYYY-XXXX`)
```text
Diterima -> Verifikasi -> Diproses -> Selesai
                |            |
                v            +-> Perlu Perpanjangan (1x7 HK) -> Selesai / Ditolak
         Perlu Perbaikan
         (kembali ke Verifikasi setelah pemohon melengkapi berkas)
                |
                +-> Ditolak (disertai alasan tertulis Pasal 17 / syarat tidak terpenuhi)
```
Daftar nilai dropdown resmi kolom `Status` pada tab `Permohonan`:
`["Diterima", "Verifikasi", "Perlu Perbaikan", "Diproses", "Perlu Perpanjangan", "Selesai", "Ditolak"]`

#### 2. Pengajuan Keberatan (`KEB-YYYY-XXXX`)
```text
Diterima -> Diteruskan ke Atasan PPID -> Diproses -> Selesai / Ditolak
```
Daftar nilai dropdown resmi kolom `Status` pada tab `Keberatan`:
`["Diterima", "Diteruskan ke Atasan PPID", "Diproses", "Selesai", "Ditolak"]`

### B. Formulir & Validasi

#### 1. Form Permohonan Informasi (PERKI No. 1 Tahun 2021)
- **3 Kategori Pemohon Dinamis:**
  - **Perorangan:** wajib unggah `ktp` (Salinan KTP/SIM/Paspor/KTM).
  - **Kelompok Orang (Tak Berbadan Hukum):** wajib isi `nama_organisasi`, wajib unggah `surat_kuasa`, `ktp_penerima_kuasa`, `ktp_pemberi_kuasa`.
  - **Badan Hukum:** wajib isi `nama_organisasi`, wajib unggah `akta_kemenkumham`, `ktp_pengurus`; opsional `surat_kuasa`.
- **Isian Wajib Lainnya:** `nama_lengkap`, `pekerjaan`, `no_identitas` (alfanumerik, tanpa `inputmode="numeric"` agar mendukung paspor), `alamat`, `email` (validasi email tunggal ketat anti koma/relay), `no_hp`, `rincian_informasi`, `tujuan_penggunaan`, `cara_memperoleh`, `cara_salinan`.
- **Aturan Berkas:** Format `PDF`, `JPG`, `JPEG`, `PNG` (verifikasi ekstensi + MIME termasuk fallback `application/octet-stream` di klien + verifikasi *magic bytes* di server), maksimal **2 MB per berkas**, dilengkapi tombol **Hapus berkas** per slot.
- **Anti-Spam:** Honeypot field tersembunyi + rate-limit `CacheService` (maks. 5 kiriman/email/jam, hanya dihitung bila kiriman berhasil).

#### 2. Form Pengajuan Keberatan (Pasal 35 UU KIP)
- **Prefill Otomatis:** Mendukung parameter query hash `#permohonan/keberatan?tiket=PPID-2026-0001` agar pemohon yang datang dari Cek Status atau Email Jawaban tidak perlu mengetik ulang nomor tiket permohonannya.
- **Isian:** `nomor_tiket_permohonan` (opsional jika permohonan awal dilakukan offline, validasi format `PPID-YYYY-XXXX` jika diisi), `nama_pemohon`, `email`, `no_hp`, `alasan_keberatan` (7 alasan Pasal 35 UU KIP), `uraian_keberatan`, dan `lampiran` (opsional, PDF/JPG/PNG maks. 2 MB).

#### 3. Cek Status Tiket (`#permohonan/status`)
- Mendukung prefill via `#permohonan/status?tiket=PPID-2026-0001`.
- Menampilkan:
  - Nomor Tiket (`JetBrains Mono`), Jenis Layanan, Tanggal Masuk, Terakhir Diperbarui, dan **Visual Progress Timeline** yang menyorot tahap saat ini (misal: *Diterima -> Verifikasi -> Diproses -> Selesai*, atau cabang *Perlu Perbaikan* / *Perlu Perpanjangan* / *Ditolak*).
  - Catatan resmi dari petugas (`Keterangan_Status`).
  - **Aksi Kontekstual Pasca-Cek:**
    - Jika `canSubmitFeedback === true` (status `Selesai` atau `Ditolak` dan belum pernah mengisi feedback): tampilkan kotak ajakan + tombol **Isi Feedback Layanan** mengarah ke `#permohonan/feedback?tiket=<NOMOR_TIKET>`.
    - Jika `feedbackSubmitted === true`: tampilkan badge informasi *"Terima kasih, feedback untuk tiket ini sudah tercatat."*
    - Jika tiket bertipe `PPID-*`: tampilkan tautan sekunder **Ajukan Keberatan atas Permohonan Ini** mengarah ke `#permohonan/keberatan?tiket=<NOMOR_TIKET>`.
- **Privasi Mutlak (Cara 1):** Tidak pernah menampilkan nama pemohon, NIK, email, nomor HP, lampiran identitas, maupun `Link_Jawaban_Resmi`.

#### 4. Form Feedback Pasca-Layanan (`#permohonan/feedback`)
- **Prefill Otomatis:** Mendukung `#permohonan/feedback?tiket=PPID-2026-0001` (dari tautan di Email Jawaban maupun dari halaman Cek Status).
- **Isian Wajib:**
  - `nomor_tiket` (format `PPID-YYYY-XXXX` atau `KEB-YYYY-XXXX`)
  - `email` (harus cocok dengan email pemohon yang terdaftar pada tiket tersebut sebagai verifikasi ringan kepemilikan tiket)
  - `skor_keseluruhan` (1 sampai 5: Sangat Tidak Puas hingga Sangat Puas)
  - `skor_kecepatan` (1 sampai 5: ketepatan waktu respon)
  - `skor_kemudahan` (1 sampai 5: kemudahan prosedur dan portal)
  - `informasi_sesuai` (`Ya`, `Sebagian`, `Tidak`)
  - `saran_masukan` (opsional, maks. 1000 karakter)
- **Aturan Server (`action=submitFeedback`):**
  - Menggunakan `LockService.getScriptLock()` untuk mencegah kiriman ganda.
  - Memastikan tiket ada di tab `Permohonan` atau `Keberatan`.
  - Memastikan status tiket sudah `Selesai` atau `Ditolak` (jika belum, tolak dengan pesan jelas bahwa feedback baru dibuka setelah layanan selesai ditanggapi).
  - Memastikan `email` cocok (case-insensitive, trim) dengan kolom `Email` di baris tiket tersebut (jika tidak cocok, kembalikan pesan generik *"Nomor tiket atau alamat email tidak sesuai dengan data pendaftaran"* agar tidak membocorkan informasi).
  - Memastikan nomor tiket belum pernah tercatat pada tab `Feedback` (1 tiket = 1 feedback valid).
  - Menyimpan baris baru ke tab `Feedback`, membersihkan cache bootstrap agar angka statistik di Beranda & Laporan langsung diperbarui, dan menampilkan konfirmasi sukses.

### C. Skema Google Sheets Private (`PPID_BDK_Bandung_Database`)

1. **Tab `Permohonan` (21 Kolom):**
   `Timestamp`, `Nomor_Tiket`, `Kategori_Pemohon`, `Nama_Lengkap`, `Nama_Organisasi`, `Pekerjaan`, `No_Identitas`, `Alamat`, `Email`, `No_HP`, `Rincian_Informasi`, `Tujuan_Penggunaan`, `Cara_Memperoleh`, `Cara_Salinan`, `Link_Folder_Lampiran`, `Status`, `Keterangan_Status`, **`Link_Jawaban_Resmi`**, `Updated_At`, `Kirim_Email_Status`, `Notifikasi_Terakhir`.
   *(Catatan migrasi aman: `setupDatabase()` mendukung penyesuaian header secara idempoten tanpa menghapus data baris yang sudah ada; pembacaan/penulisan kolom pada `Code.gs` dilakukan berdasarkan indeks nama header agar tidak rusak jika urutan kolom bergeser.)*
2. **Tab `Keberatan` (15 Kolom):**
   `Timestamp`, `Nomor_Tiket_Keberatan`, `Nomor_Tiket_Permohonan`, `Nama_Pemohon`, `Email`, `No_HP`, `Alasan_Keberatan`, `Uraian_Keberatan`, `Link_Lampiran`, `Status`, `Keterangan_Status`, **`Link_Tanggapan_Resmi`**, `Updated_At`, `Kirim_Email_Status`, `Notifikasi_Terakhir`.
3. **Tab `Feedback` (10 Kolom, Baru):**
   `Timestamp`, `Nomor_Tiket`, `Jenis_Layanan`, `Email_Verifikasi`, `Skor_Keseluruhan`, `Skor_Kecepatan`, `Skor_Kemudahan`, `Informasi_Sesuai`, `Saran_Masukan`, `Status_Tiket_Saat_Feedback`.

### D. Kontrak Notifikasi Email Otomatis (`Code.gs` + Trigger `handleSheetEdit`)
Seluruh pengiriman email memeriksa `MailApp.getRemainingDailyQuota()` (kuota akun Gmail reguler: 100/hari) agar kegagalan kuota tidak pernah menggagalkan penyimpanan data.
- **Email 1 (Registrasi Baru):** Dikirim saat `submitPermohonan` atau `submitKeberatan` sukses. Memuat Nomor Tiket, ringkasan layanan, standar waktu UU KIP, dan tautan Cek Status (`<PORTAL_PUBLIC_URL>#permohonan/status?tiket=...`). Notifikasi internal juga dikirim ke `ADMIN_EMAIL`.
- **Email 2 (Pembaruan Status via Checkbox `Kirim_Email_Status`):**
  - Jika `Status = "Perlu Perbaikan"`: Memuat `Keterangan_Status` dari petugas dan instruksi melengkapi berkas dengan membalas email ke `ADMIN_EMAIL` sambil mencantumkan Nomor Tiket di subjek.
  - Jika `Status = "Selesai"` atau `"Ditolak"`: Memuat `Keterangan_Status`, penyampaian jawaban dari kolom **`Link_Jawaban_Resmi` / `Link_Tanggapan_Resmi`** (khusus di email sesuai Cara 1), tautan langsung **Isi Feedback Layanan** (`<PORTAL_PUBLIC_URL>#permohonan/feedback?tiket=...`), plus tautan **Ajukan Keberatan** (untuk tiket `PPID-*`) atau informasi hak penyelesaian sengketa ke Komisi Informasi dalam 14 hari kerja (untuk tiket `KEB-*`).
  - **Mekanisme Pengiriman File Jawaban Private *(Keputusan Teknis)*:** Jika kolom `Link_Jawaban_Resmi` / `Link_Tanggapan_Resmi` berisi URL file Google Drive (termasuk file di folder `Jawaban_Permohonan_Private/` yang berstatus *Restricted*), `Code.gs` mengekstrak File ID, membaca blob via `DriveApp.getFileById(id)`, lalu **melampirkan PDF langsung sebagai attachment email `MailApp` (batas aman `<= 15 MB`)**. Dengan cara ini folder Drive tetap 100% private dan pemohon beremail non-Google (Kemenag, Yahoo, Outlook) tidak akan mentok layar *Request Access*. Jika ukuran file Drive melebihi `15 MB`, `Code.gs` tidak mengubah izin Drive secara otomatis, membatalkan kirim email, dan menulis peringatan jelas di `Notifikasi_Terakhir` agar petugas mengompres PDF di bawah 15 MB. Jika isi kolom berupa tautan non-Drive (URL situs publik) atau catatan pengambilan fisik, `Code.gs` menuliskannya langsung di badan email.
  - Status lain (`Verifikasi`, `Diproses`, `Perlu Perpanjangan`): Memuat progres terbaru, catatan petugas, dan tautan Cek Status.

### E. Kontrak API JSON (`gas/Code.gs`) & Rumus Statistik Feedback
- `GET ?action=ping` -> `{ ok: true, service, timestamp, portalUrl }`
- `GET ?action=bootstrap[&refresh=1]` -> `{ ok: true, generatedAt, cached, folders: { profil, dip, berkala, sertaMerta, setiapSaat, standar, laporan }, stats: { totalDocuments, totalPermohonan, prosesPermohonan, selesaiPermohonan, totalKeberatan, feedbackCount, feedbackAvgScore, feedbackAvgSpeed, feedbackAvgEase, feedbackMatchPct } }`
  - **Rumus Agregasi Audit ZI *(Keputusan Teknis)*:**
    - `feedbackAvgScore`: rata-rata aritmetika `Skor_Keseluruhan` (`1..5`, dibulatkan 1 desimal; `null` jika `feedbackCount === 0`).
    - `feedbackAvgSpeed` & `feedbackAvgEase`: rata-rata aritmetika `Skor_Kecepatan` & `Skor_Kemudahan` (`1..5`, dibulatkan 1 desimal; `null` jika `feedbackCount === 0`), ditampilkan di `#laporan` agar auditor ZI melihat rincian tiap dimensi.
    - `feedbackMatchPct`: persentase ketat responden yang memilih `Ya` pada `Informasi_Sesuai`, yaitu `(jumlah_Ya / feedbackCount) * 100` (dibulatkan 1 desimal; `null` jika `feedbackCount === 0`), diberi label eksplisit *"Informasi Sesuai Penuh (Ya)"*.
- `GET ?action=status&ticket=<NOMOR_TIKET>` -> `{ ok: true, found, ticket: { ticketNumber, type, submittedAt, status, statusNote, updatedAt, canSubmitFeedback, feedbackSubmitted, canFileObjection } }`
- `POST` (`Content-Type: text/plain;charset=utf-8`):
  - `{ action: "submitPermohonan", payload, files }`
  - `{ action: "submitKeberatan", payload, files }`
  - `{ action: "submitFeedback", payload }`

---

## 7. Sistem Desain Visual (`Nimbus` + `PPID Jabar` + Filter `antislop`)

### Design Read & Three Dials (`antislop`)
> Reading this as: portal layanan informasi publik resmi instansi pemerintah for masyarakat umum, peserta diklat, dan asesor Zona Integritas, in a Hybrid Nimbus Atmospheric Hero + Clean Civic Content style, dial `ENERGY 2 / RHYTHM 2 / MOTION 1`.

- **ENERGY 2 (Balanced):** Hero Beranda berkarakter kuat dan tenang ala Nimbus, sementara area konten tampil teratur dan berwibawa.
- **RHYTHM 2 (Consistent with deliberate breaks):** Variasi komposisi antar seksi di Beranda (Full-bleed Atmospheric Hero -> 4 Kartu Aksi Cepat -> Split 2-Kolom Statistik -> Daftar Kategori Informasi Publik -> Footer Resmi 3-Zona), tidak mengulang grid kartu identik di setiap seksi (R-05, R-14).
- **MOTION 1 (Calm & purposeful):** Hover dan transisi fokus halus (`180ms cubic-bezier(0.22, 1, 0.36, 1)`), kanvas dither hero tenang dengan tombol Pause/Play, dan seluruh gerak non-esensial berhenti total saat `prefers-reduced-motion: reduce` (R-19, R-39).

### Palet Warna (2 Inti + 1 Aksen + Netral, patuh R-29 & R-25 WCAG AA)
| Peran | Token | Nilai | Alasan (R-31) |
|---|---|---|---|
| **Hero Canvas (Nimbus x Kemenag)** | `--color-hero-bg` | `#071A1C` ke `#0B1626` | Memadukan deep nocturnal navy Nimbus (`#0B1626`) dengan hijau tua khas Kementerian Agama RI untuk wibawa instansi dan kontras teks putih > 13:1. |
| **Content Canvas (Terang)** | `--color-bg` / `--color-surface` | `#F6F8FA` / `#FFFFFF` | Menjamin kenyamanan membaca dokumen publik, formulir PERKI panjang, dan embed PDF bagi masyarakat serta asesor ZI. |
| **Primary Brand** | `--color-primary` / Hover | `#0D5C56` / `#0A4641` | Warna resmi emerald tua Kemenag dengan kontras teks putih > 7.5:1 (AAA). |
| **Single Accent** | `--color-accent` | `#B45309` (soft `#FEF3C7`, teks `#78350F`) | Aksen amber/emas tunggal untuk penanda peringatan penting, Informasi Dikecualikan, dan rating feedback. |
| **Ink & Border** | `--color-text` / `--color-muted` / `--color-border` | `#0B1626` / `#475569` / `#CBD5E1` | Menjaga keselarasan warna gelap Nimbus sebagai tinta teks utama pada kanvas terang (kontras > 15:1). |
| **Liquid Glass (Hero Saja)** | `--glass-bg` / `--glass-border` | `rgba(9, 18, 32, 0.36)` / `rgba(255, 255, 255, 0.30)` | Dibatasi maksimal 2 elemen di Hero (kotak pencarian utama & tombol pill navbar) sesuai batas dosis R-10 agar fokus mata langsung ke pencarian dokumen. |

### Tipografi (Adaptasi Langsung dari Nimbus, patuh R-06)
- **Heading & Body (`Schibsted Grotesk`, 400 hingga 700):** Font utama dari referensi Nimbus yang bersih, modern, dan tajam di layar; heading memakai tracking rapat (`-0.025em` sampai `-0.03em`), ukuran body minimal `16px` (`line-height: 1.6`), lebar paragraf bacaan `max-width: 68ch`.
- **Micro Technical Tag (`Silkscreen`, 400, 10px sampai 11px):** Dipakai secara hemat dan disengaja hanya pada tag identitas kecil (`[PPID]`), kode indeks folder (`01`..`07`), dan label fase teknis kecil sesuai ciri khas Nimbus (tidak dipakai pada heading besar atau paragraf).
- **Kode Tiket & Angka Tabular (`JetBrains Mono`, `font-variant-numeric: tabular-nums`):** Menjamin kejelasan baca nomor tiket (`PPID-2026-0001`), ukuran file, dan angka statistik.

### Kepatuhan Wajib `antislop` (Hard Gate & Purpose-Gate)
- **R-02 (Copywriting):** Dilarang menggunakan karakter em dash (`—`) pada seluruh teks UI dan salinan dokumen; gunakan koma, titik, titik dua, atau tanda kurung.
- **R-03 (Mobile First):** Zero horizontal overflow pada viewport 360px, semua tombol/link/tab memiliki tinggi sentuh minimal `44px`, nama file PDF panjang memakai `overflow-wrap: anywhere`.
- **R-04 (Ikon):** Tanpa emoji dekoratif dan tanpa ikon AI generik (sparkle/magic/robot); seluruh ikon memakai inline SVG fungsional yang relevan dengan aksi.
- **R-07 (Latar Dither):** Tekstur dither halus hanya dipakai di Hero Beranda sebagai identitas visual dari referensi Nimbus, dilengkapi scrim keterbacaan agar teks memenuhi kontras WCAG AA di setiap titik.
- **R-10 & R-12 (Glass & Shadow):** Glassmorphism hanya pada 2 elemen di Hero; seluruh kartu konten di bawah hero memakai permukaan solid dengan border halus dan elevasi selektif hanya saat hover/fokus atau pada modal.
- **R-17 & R-38 (Data Nyata):** Semua jumlah dokumen, jumlah tiket, dan skor feedback ditarik dari Drive/Sheets nyata; data instansi yang belum diisi (alamat, WhatsApp, nama pejabat, LHKPN) ditandai eksplisit sebagai placeholder agar tidak menyamar sebagai data final.
- **R-24, R-26, R-27 (Fungsi & State):** Tidak ada link mati atau kontrol plasebo; setiap komponen data memiliki *loading state* (skeleton), *empty state* (pesan resmi), dan *error state* (dengan tombol *Coba Muat Ulang*).
- **R-32, R-39, R-40 (Aksesibilitas & Performa):** Skip-link ke `#main-content`, landmark semantik (`header`, `nav`, `main`, `footer`), focus ring jelas `:focus-visible`, modal Embed PDF mendukung `Escape` dan pemulihan fokus, `cursor: pointer` pada seluruh kontrol aktif, serta dimensi eksplisit pada semua `<img>` dan `<iframe>`.

---

## 8. Keamanan, Kinerja, & Kriteria Keberhasilan (Acceptance Criteria)

### Keamanan & Integritas Data
1. Seluruh teks dinamis (nama file Drive, kueri pencarian, catatan status, teks saran) wajib di-escape terhadap XSS (`escapeHtml`) dan URL eksternal divalidasi protokol `https://`/`http://`.
2. Seluruh input teks ke Google Sheets dinetralkan dari *formula injection* (`=`, `+`, `-`, `@`, `\t`, `\r`), serta `No_Identitas` dan `No_HP` disimpan sebagai string literal agar digit NIK 16 angka dan awalan `0` tidak rusak.
3. Validasi *magic bytes* server (`%PDF-`, JPEG `FF D8 FF`, PNG `89 50 4E 47`) dan batas ukuran `<= 2 MB` dijalankan sebelum `LockService` agar gagal unggah tidak menghabiskan kuota rate-limit.
4. `action=status` tidak pernah mengembalikan data PII maupun `Link_Jawaban_Resmi`.

### Kriteria Keberhasilan (Definition of Done)
- [ ] Seluruh 6 menu utama + seluruh sub-tab (5 tab Informasi Publik, 4 tab Layanan Online) merender tanpa error di desktop (1280px+) dan mobile (360px) tanpa horizontal overflow.
- [ ] Hero Beranda menerapkan bahasa visual **Nimbus** (`Schibsted Grotesk` + `Silkscreen`, latar deep emerald-navy bertekstur dither + tombol Pause/Play, kotak pencarian global Liquid Glass `720px` + chips) tanpa pill beta berkedip dan tanpa video anime.
- [ ] Seluruh dokumen PDF dari 7 folder Drive dapat dicari, dilihat daftarnya, dan dibuka langsung lewat **Embedded PDF Viewer** (`https://drive.google.com/file/d/<id>/preview`) baik di panel inline (Standar Layanan) maupun modal pratinjau (lintas halaman) lengkap dengan tombol fallback *Tab Baru* & *Unduh*.
- [ ] Alur end-to-end Permohonan (`Diterima -> Verifikasi -> Perlu Perbaikan / Diproses / Perlu Perpanjangan -> Selesai / Ditolak`) dan Keberatan (`Diterima -> Diteruskan ke Atasan PPID -> Diproses -> Selesai / Ditolak`) berjalan penuh dari form -> Sheets -> email notifikasi + link jawaban (Cara 1) -> Cek Status timeline -> **Feedback Layanan** (verifikasi tiket + email, 1 tiket = 1 feedback) -> agregat skor nyata di Laporan.
- [ ] Seluruh unit test (frontend, UI contract, bundler GAS, dan mock backend `Code.gs` termasuk `submitFeedback`, `Perlu Perbaikan`, dan `previewUrl`) lulus 100%, serta lolos klik-uji langsung (*live browser verification*) sesuai `antislop` R-35 sebelum di-push ke `main` repo `bdkbandung/ppid-bdkbandung`.

---

## 9. Hal yang Diserahkan ke Tahap Perencanaan & Implementasi (Builder Discretion)

Hal berikut dibebaskan untuk ditetapkan oleh implementer pada tahap rencana teknis tanpa mengubah kebutuhan produk di atas:
- Detail implementasi algoritma tekstur *ordered color-dither* ringan pada `<canvas>` atau CSS/SVG (selama ringan, tidak menghambat LCP, dan menghormati `prefers-reduced-motion` + tombol Pause/Play).
- Penamaan internal kelas CSS, pemecahan modul utilitas, dan struktur file test tambahan di folder `tests/`.
- Detail tata letak mikro responsif antar breakpoint (`360px`, `768px`, `1024px`, `1280px`) selama mematuhi target sentuh `>= 44px`, kontras WCAG AA, dan batas dosis glassmorphism (maks. 2 elemen di Hero).
- Pembaruan [PANDUAN_SETUP_DAN_SERAH_TERIMA.md](file:///D:/Fauzan/Project%20PPID%20BDK%20Bandung/docs/PANDUAN_SETUP_DAN_SERAH_TERIMA.md) agar mencakup SOP kolom `Link_Jawaban_Resmi`, status `Perlu Perbaikan`, tab `Feedback`, dan pengunggahan PDF Standar Layanan ke folder `06`.
