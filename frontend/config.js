(function (root) {
  "use strict";

  var PPID_CONFIG = {
    // Ganti dengan URL Deployment Web App Apps Script (/exec) setelah deploy pertama selesai.
    API_BASE_URL: "",
    ADMIN_EMAIL_PLACEHOLDER: "bdkbdg82@gmail.com",

    INSTITUTION: {
      ministry: "Kementerian Agama Republik Indonesia",
      unitName: "Balai Diklat Keagamaan (BDK) Bandung",
      ppidTitle: "PPID Pelaksana BDK Bandung",
      tagline: "Layanan Informasi Publik yang Transparan, Akuntabel, dan Responsif",
      workCulture: "JUARA (Jujur, Unggul, Akuntabel, Responsif, Amanah)"
    },

    LINKS: {
      mainSite: "https://bdkbandung.kemenag.go.id/",
      ppidKemenag: "https://ppid.kemenag.go.id/",
      kemenagPortal: "https://kemenag.go.id/"
    },

    SERVICE_INFO: {
      address: "[Isi alamat resmi Meja Layanan PPID BDK Bandung]",
      serviceHours: "Senin - Kamis: 08.00 - 16.00 WIB | Jumat: 08.00 - 16.30 WIB [Sesuaikan]",
      email: "bdkbdg82@gmail.com",
      whatsapp: "[Isi nomor WhatsApp/telepon resmi PPID BDK Bandung]",
      cost: "Gratis (Tidak dipungut biaya; biaya penggandaan/pengiriman hardcopy ditanggung pemohon sesuai ketentuan)",
      responseSla: "Maksimal 10 hari kerja (dapat diperpanjang 1 x 7 hari kerja)",
      objectionSla: "Pengajuan maksimal 30 hari kerja; tanggapan Atasan PPID maksimal 30 hari kerja"
    },

    MAKLUMAT:
      "Dengan ini, Pejabat Pengelola Informasi dan Dokumentasi (PPID) Pelaksana Balai Diklat Keagamaan (BDK) Bandung menyatakan sanggup menyelenggarakan pelayanan informasi publik sesuai standar layanan yang telah ditetapkan, memberikan informasi secara cepat, tepat, dan sederhana sesuai ketentuan peraturan perundang-undangan, serta siap menerima sanksi apabila tidak menepati janji pelayanan ini.",

    OFFICIALS: [
      {
        role: "Atasan PPID Pelaksana",
        position: "Kepala Balai Diklat Keagamaan Bandung",
        name: "[Isi Nama Kepala BDK Bandung]"
      },
      {
        role: "PPID Pelaksana",
        position: "Pejabat Pengelola Informasi dan Dokumentasi BDK Bandung",
        name: "[Isi Nama Pejabat PPID Pelaksana]"
      },
      {
        role: "Bidang Pelayanan & Dokumentasi Informasi",
        position: "Petugas Meja Layanan / Pengelola Arsip & Pengaduan",
        name: "[Isi Nama Koordinator / Petugas Layanan]"
      }
    ],

    FOLDERS: [
      {
        key: "profil",
        code: "01",
        title: "Profil & SK PPID",
        shortTitle: "Profil & SK",
        description: "SK Penetapan PPID Pelaksana, struktur pengelola informasi, dan dokumen profil kelembagaan PPID BDK Bandung.",
        emptyMessage: "Dokumen SK dan profil PPID sedang disiapkan oleh tim pengelola."
      },
      {
        key: "dip",
        code: "02",
        title: "Daftar Informasi Publik (DIP & DIK)",
        shortTitle: "DIP & DIK",
        description: "SK Penetapan Daftar Informasi Publik (DIP) serta Daftar Informasi yang Dikecualikan (DIK) di lingkungan BDK Bandung.",
        emptyMessage: "Dokumen Daftar Informasi Publik (DIP/DIK) sedang diperbarui oleh tim pengelola."
      },
      {
        key: "berkala",
        code: "03",
        title: "Informasi Berkala",
        shortTitle: "Berkala",
        description: "Informasi yang wajib disediakan dan diumumkan secara rutin: profil satker, rencana/program kerja, ringkasan DIPA/realisasi anggaran, LKJiP/LAKIP, dan hasil survei SKM/SPAK.",
        emptyMessage: "Dokumen informasi berkala sedang diunggah oleh tim pengelola."
      },
      {
        key: "sertaMerta",
        code: "04",
        title: "Informasi Serta-Merta",
        shortTitle: "Serta-Merta",
        description: "Informasi darurat atau mendesak yang dapat mengancam hajat hidup orang banyak dan ketertiban umum di lingkungan layanan kediklatan.",
        emptyMessage: "Saat ini belum terdapat pengumuman informasi serta-merta yang perlu disampaikan."
      },
      {
        key: "setiapSaat",
        code: "05",
        title: "Informasi Setiap Saat",
        shortTitle: "Setiap Saat",
        description: "Informasi yang wajib tersedia setiap saat: SOP layanan satker, data statistik kediklatan, perjanjian kerja sama/MoU, serta regulasi internal.",
        emptyMessage: "Dokumen informasi setiap saat sedang dilengkapi oleh tim pengelola."
      },
      {
        key: "standar",
        code: "06",
        title: "Standar Layanan & Regulasi",
        shortTitle: "Standar & SOP",
        description: "Maklumat Pelayanan Informasi Publik, SOP Pelayanan Informasi, SOP Penanganan Keberatan, serta regulasi keterbukaan informasi.",
        emptyMessage: "Dokumen SOP dan standar layanan sedang disiapkan oleh tim pengelola."
      },
      {
        key: "laporan",
        code: "07",
        title: "Laporan Layanan PPID",
        shortTitle: "Laporan",
        description: "Rekapitulasi laporan pelaksanaan layanan informasi publik BDK Bandung secara berkala (bulanan, triwulanan, atau tahunan).",
        emptyMessage: "Dokumen laporan layanan PPID belum tersedia atau sedang disusun untuk periode berjalan."
      }
    ],

    LIMITS: {
      maxFileSizeBytes: 2 * 1024 * 1024,
      maxFileSizeLabel: "2 MB",
      allowedMimeTypes: ["application/pdf", "image/jpeg", "image/png"],
      allowedExtensions: [".pdf", ".jpg", ".jpeg", ".png"]
    },

    PERKI_CATEGORIES: {
      perorangan: {
        label: "Perorangan",
        description: "Warga negara / individu yang mengajukan permohonan informasi atas nama pribadi.",
        orgFieldLabel: "",
        requiresOrgName: false,
        fileSlots: [
          {
            slot: "ktp",
            label: "Salinan KTP / Identitas Diri (KTP/SIM/Paspor/KTM)",
            required: true,
            hint: "Format PDF, JPG, atau PNG. Maksimal 2 MB."
          }
        ]
      },
      kelompok: {
        label: "Kelompok Orang (Tak Berbadan Hukum)",
        description: "Kelompok masyarakat, komunitas, atau organisasi yang belum berbadan hukum.",
        orgFieldLabel: "Nama Kelompok / Komunitas",
        requiresOrgName: true,
        fileSlots: [
          {
            slot: "surat_kuasa",
            label: "Surat Kuasa Khusus dari Kelompok",
            required: true,
            hint: "Format PDF, JPG, atau PNG. Maksimal 2 MB."
          },
          {
            slot: "ktp_penerima_kuasa",
            label: "Salinan KTP Penerima Kuasa (Perwakilan)",
            required: true,
            hint: "Format PDF, JPG, atau PNG. Maksimal 2 MB."
          },
          {
            slot: "ktp_pemberi_kuasa",
            label: "Salinan KTP Pemberi Kuasa (Gabungkan 1 file jika lebih dari 1 orang)",
            required: true,
            hint: "Format PDF, JPG, atau PNG. Maksimal 2 MB."
          }
        ]
      },
      badan_hukum: {
        label: "Badan Hukum",
        description: "Yayasan, perusahaan, lembaga pendidikan, atau organisasi resmi berbadan hukum.",
        orgFieldLabel: "Nama Badan Hukum / Instansi",
        requiresOrgName: true,
        fileSlots: [
          {
            slot: "akta_kemenkumham",
            label: "Salinan Akta Pendirian & Pengesahan Kemenkumham",
            required: true,
            hint: "Format PDF, JPG, atau PNG. Maksimal 2 MB."
          },
          {
            slot: "ktp_pengurus",
            label: "Salinan KTP Pengurus / Penanggung Jawab",
            required: true,
            hint: "Format PDF, JPG, atau PNG. Maksimal 2 MB."
          },
          {
            slot: "surat_kuasa",
            label: "Surat Kuasa (Opsional, wajib bila dikuasakan ke pihak lain)",
            required: false,
            hint: "Format PDF, JPG, atau PNG. Maksimal 2 MB."
          }
        ]
      }
    },

    CARA_MEMPEROLEH_OPTIONS: [
      "Melihat / Membaca / Mendengarkan / Mencatat",
      "Mendapatkan Salinan Informasi (Softcopy / Hardcopy)"
    ],

    CARA_SALINAN_OPTIONS: [
      "Email / Unduhan Digital (Softcopy)",
      "Mengambil Langsung di Meja Layanan PPID BDK Bandung",
      "Pengiriman POS / Kurir (Biaya ditanggung pemohon)"
    ],

    KEBERATAN_REASONS: [
      "Penolakan atas permohonan informasi berdasarkan alasan pengecualian (Pasal 17 UU KIP)",
      "Tidak disediakannya informasi berkala sebagaimana wajib diumumkan",
      "Tidak ditanggapinya permohonan informasi dalam jangka waktu yang ditentukan",
      "Permohonan informasi ditanggapi tidak sebagaimana yang diminta",
      "Tidak dipenuhinya permohonan informasi",
      "Pengenaan biaya yang tidak wajar",
      "Penyampaian informasi yang melebihi jangka waktu yang diatur dalam UU KIP"
    ]
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = PPID_CONFIG;
  }
  root.PPID_CONFIG = PPID_CONFIG;
})(typeof globalThis !== "undefined" ? globalThis : this);
