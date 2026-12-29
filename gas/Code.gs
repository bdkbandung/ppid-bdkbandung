/**
 * Backend JSON API untuk Portal PPID Pelaksana BDK Bandung (PRD v2.0).
 * Menjalankan kontrak API standar agar frontend HTML/CSS/JS portabel ke server lain.
 */
var GAS_CONFIG = {
  ROOT_FOLDER_ID: "197if6zg0AQswY7bZEhXQVUgYtA94Vs5p",
  SPREADSHEET_ID: "1R0FKFfhnBGtZoN6kJCnagqRfJ_nGAoVgOTPsuFvRRD8",
  ADMIN_EMAIL: "bdkbdg82@gmail.com",
  PORTAL_PUBLIC_URL: "https://bdkbandung.github.io/ppid-bdkbandung/",
  PUBLIC_FOLDERS: {
    profil: "10hjGWhKG7sBUUjGjxN9oGm6gtIhd8i5q",
    dip: "1tUkSmZ0khiwEhs5c_Aulr8Sp9h00-BIM",
    berkala: "13B9feAJdzZqmBzoqZHathBgn1uKIa6sa",
    sertaMerta: "1rts3pOrSUWYwfcnEyjrbry_2zrd9FA4z",
    setiapSaat: "1ycN8OH8aKhTso5B-2qvJX31c-17vtYT5",
    standar: "1jIvhcCNY-i5qN9hDE1kY2LOFukjEhmVU",
    laporan: "1qjZGeo12ip02xbWwxpi6IIT4bNawLO7w"
  },
  PRIVATE_FOLDERS: {
    lampiranPermohonan: "1uTc7Jbjpyl2ihsPHCjOzWa2RggcBG8Mq",
    lampiranKeberatan: "1Vx_kSrKOJSI48mbTHCXHiF_xZkfsMrdA",
    jawabanPrivate: "1i6-ErFb7L4OCeFr9pcvbuExqjl7bhaQL"
  },
  CACHE_KEY_BOOTSTRAP: "ppid_bootstrap_v1",
  CACHE_TTL_SECONDS: 60,
  NEWS_SOURCE_URL: "https://bdkbandung.kemenag.go.id/berita",
  NEWS_CACHE_KEY: "ppid_bdk_news_v1",
  NEWS_CACHE_TTL_SECONDS: 900,
  NEWS_DEFAULT_LIMIT: 6,
  MAX_CACHE_CHARS: 95000,
  MAX_FILE_BYTES: 2 * 1024 * 1024,
  MAX_EMAIL_ATTACHMENT_BYTES: 15 * 1024 * 1024,
  RATE_LIMIT_MAX_PER_HOUR: 5,
  PERMOHONAN_STATUSES: [
    "Diterima",
    "Verifikasi",
    "Perlu Perbaikan",
    "Diproses",
    "Perlu Perpanjangan",
    "Selesai",
    "Ditolak"
  ],
  KEBERATAN_STATUSES: [
    "Diterima",
    "Diteruskan ke Atasan PPID",
    "Diproses",
    "Selesai",
    "Ditolak"
  ],
  ALLOWED_STATUSES: [
    "Diterima",
    "Verifikasi",
    "Perlu Perbaikan",
    "Diproses",
    "Perlu Perpanjangan",
    "Selesai",
    "Ditolak"
  ],
  FEEDBACK_MATCH_OPTIONS: ["Ya", "Sebagian", "Tidak"],
  ALLOWED_MIMES: ["application/pdf", "image/jpeg", "image/png"],
  ALLOWED_EXTENSIONS: [".pdf", ".jpg", ".jpeg", ".png"]
};

var PERMOHONAN_HEADERS_ = [
  "Timestamp",
  "Nomor_Tiket",
  "Kategori_Pemohon",
  "Nama_Lengkap",
  "Nama_Organisasi",
  "Pekerjaan",
  "No_Identitas",
  "Alamat",
  "Email",
  "No_HP",
  "Rincian_Informasi",
  "Tujuan_Penggunaan",
  "Cara_Memperoleh",
  "Cara_Salinan",
  "Link_Folder_Lampiran",
  "Status",
  "Keterangan_Status",
  "Updated_At",
  "Kirim_Email_Status",
  "Notifikasi_Terakhir",
  "Link_Jawaban_Resmi"
];

var KEBERATAN_HEADERS_ = [
  "Timestamp",
  "Nomor_Tiket_Keberatan",
  "Nomor_Tiket_Permohonan",
  "Nama_Pemohon",
  "Email",
  "No_HP",
  "Alasan_Keberatan",
  "Uraian_Keberatan",
  "Link_Lampiran",
  "Status",
  "Keterangan_Status",
  "Updated_At",
  "Kirim_Email_Status",
  "Notifikasi_Terakhir",
  "Link_Tanggapan_Resmi"
];

var FEEDBACK_HEADERS_ = [
  "Timestamp",
  "Nomor_Tiket",
  "Jenis_Layanan",
  "Email_Verifikasi",
  "Skor_Keseluruhan",
  "Skor_Kecepatan",
  "Skor_Kemudahan",
  "Informasi_Sesuai",
  "Saran_Masukan",
  "Status_Tiket_Saat_Feedback"
];

var PENGATURAN_HEADERS_ = [
  "Kunci",
  "Nilai",
  "Link_GDrive_Gambar",
  "Keterangan"
];

var PENGATURAN_DEFAULTS_ = [
  ["hero_bg_image", "", "", "Tempel link file gambar Google Drive (dari folder 00_Aset_Gambar_Portal) untuk foto latar Hero Beranda"],
  ["logo_instansi", "", "", "Opsional: link file gambar Google Drive untuk mengganti logo header dan footer"],
  ["nama_kepala_bdk", "[Isi Nama Kepala BDK Bandung]", "", "Nama Kepala BDK Bandung (kolom Link_GDrive_Gambar dapat diisi link foto pimpinan)"],
  ["jabatan_kepala_bdk", "Kepala Balai Diklat Keagamaan Bandung", "", "Jabatan pimpinan unit kerja"],
  ["lhkpn_label", "Laporan Harta Kekayaan Penyelenggara Negara (LHKPN)", "", "Judul label LHKPN pada halaman Profil"],
  ["lhkpn_url", "", "", "Tautan halaman e-LHKPN resmi atau file PDF LHKPN di Drive Publik"],
  ["profil_ringkas", "Balai Diklat Keagamaan (BDK) Bandung adalah Unit Pelaksana Teknis (UPT) di bawah Badan Moderasi Beragama dan Pengembangan Sumber Daya Manusia (BMBPSDM) Kementerian Agama Republik Indonesia.", "", "Ringkasan profil instansi pada halaman Profil"],
  ["maklumat_pelayanan", "Dengan ini kami menyatakan sanggup menyelenggarakan pelayanan informasi publik sesuai standar layanan yang ditetapkan, menjunjung tinggi asas keterbukaan, akuntabilitas, kecepatan, dan kemudahan akses bagi masyarakat.", "", "Teks Maklumat Pelayanan Informasi Publik"],
  ["alamat_layanan", "Jl. Soekarno Hatta No. 716, Bandung, Jawa Barat", "", "Alamat meja layanan PPID"],
  ["jam_layanan", "Senin - Kamis: 08.00 - 16.00 WIB | Jumat: 08.00 - 16.30 WIB", "", "Jam operasional layanan informasi"],
  ["email_resmi", "bdkbdg82@gmail.com", "", "Alamat email resmi layanan PPID"],
  ["whatsapp_resmi", "", "", "Opsional: nomor WhatsApp layanan (contoh: 62812xxxxxxx)"],
  ["biaya_layanan", "Gratis (Tidak dipungut biaya). Apabila terdapat penggandaan/salinan fisik, biaya ditanggung pemohon sesuai ketentuan.", "", "Informasi biaya layanan informasi publik"],
  ["url_sumber_berita", "https://bdkbandung.kemenag.go.id/berita", "", "URL halaman berita website utama BDK Bandung untuk ditarik otomatis beserta thumbnail gambar"],
  ["jumlah_berita_tampil", "6", "", "Jumlah berita terbaru yang ditampilkan di Beranda (1 sampai 12)"]
];

var PEJABAT_HEADERS_ = [
  "Urutan",
  "Jabatan_PPID",
  "Nama_Pejabat",
  "Peran_Tugas",
  "Link_GDrive_Foto",
  "Aktif"
];

var PEJABAT_DEFAULTS_ = [
  [1, "Atasan PPID", "[Isi Nama Kepala BDK Bandung]", "Pengarah, pembina, dan pemutus pengajuan keberatan informasi publik", "", true],
  [2, "PPID Pelaksana", "[Isi Nama Kasubbag TU / Pejabat PPID]", "Pengelola, verifikator, dan penanggung jawab layanan informasi publik", "", true],
  [3, "Petugas Layanan Informasi", "[Isi Nama Petugas Meja Layanan]", "Penerimaan permohonan, layanan meja PPID, dan pendampingan pemohon", "", true]
];

var BERITA_HEADERS_ = [
  "Tanggal",
  "Kategori",
  "Judul",
  "Link_Berita",
  "Link_Gambar",
  "Ringkasan",
  "Aktif"
];

var PERKI_REQUIRED_SLOTS_ = {
  perorangan: ["ktp"],
  kelompok: ["surat_kuasa", "ktp_penerima_kuasa", "ktp_pemberi_kuasa"],
  badan_hukum: ["akta_kemenkumham", "ktp_pengurus"]
};

var PERKI_ALLOWED_SLOTS_ = {
  perorangan: ["ktp"],
  kelompok: ["surat_kuasa", "ktp_penerima_kuasa", "ktp_pemberi_kuasa"],
  badan_hukum: ["akta_kemenkumham", "ktp_pengurus", "surat_kuasa"]
};

function isConfiguredId_(value) {
  var s = String(value || "").trim();
  return Boolean(s && s.indexOf("ISI_") !== 0);
}

function isValidSingleEmail_(email) {
  var s = String(email || "").trim();
  return /^[^\s@,;<>]+@[^\s@,;<>]+\.[A-Za-z]{2,}$/.test(s);
}

function sanitizeSheetText_(value) {
  var s = String(value === null || value === undefined ? "" : value).trim();
  if (!s) return "";
  if (/^[=+\-@\t\r]/.test(s)) return "'" + s;
  return s;
}

function sanitizeSheetLiteralText_(value) {
  var s = String(value === null || value === undefined ? "" : value).trim();
  if (!s) return "";
  return s.charAt(0) === "'" ? s : "'" + s;
}

function formatSheetTimestamp_(val, tz) {
  if (!val) return "-";
  if (val instanceof Date) {
    return Utilities.formatDate(val, tz, "yyyy-MM-dd HH:mm:ss");
  }
  return String(val);
}

function roundOneDecimal_(num) {
  return Math.round(num * 10) / 10;
}

function getPortalUrl_() {
  var raw = String(GAS_CONFIG.PORTAL_PUBLIC_URL || "").trim();
  if (isConfiguredId_(raw) && /^https?:\/\//i.test(raw)) {
    return raw.replace(/\/+$/, "") + "/";
  }
  return "https://bdkbandung.kemenag.go.id/";
}

function escapeGasHtml_(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function jsonResponse_(obj, callbackParam) {
  var json = JSON.stringify(obj);
  var cb = String(callbackParam || "").trim();
  if (cb && /^[A-Za-z_$][A-Za-z0-9_$]*(\.[A-Za-z_$][A-Za-z0-9_$]*)*$/.test(cb) && cb.length <= 64) {
    return ContentService.createTextOutput(cb + "(" + json + ");")
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json)
    .setMimeType(ContentService.MimeType.JSON);
}

function getHeaderMap_(sheet) {
  var map = {};
  if (!sheet || sheet.getLastRow() < 1) return map;
  var lastCol = sheet.getLastColumn();
  if (lastCol < 1) return map;
  var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  for (var i = 0; i < headers.length; i++) {
    var name = String(headers[i] || "").trim();
    if (name && !map[name]) map[name] = i + 1;
  }
  return map;
}

function isDriveFolderUrl_(rawUrl) {
  var s = String(rawUrl || "").trim();
  return /drive\.google\.com\/drive\/(?:u\/\d+\/)?folders\//i.test(s);
}

function findNextEmptyDataRow_(sheet, keyColIdx) {
  var lastRow = sheet.getLastRow();
  if (lastRow <= 1) return 2;
  var col = keyColIdx || 1;
  var vals = sheet.getRange(2, col, lastRow - 1, 1).getValues();
  for (var i = vals.length - 1; i >= 0; i--) {
    if (String(vals[i][0] || "").trim() !== "") {
      return i + 3;
    }
  }
  return 2;
}

function applyTicketRowValidation_(sheet, targetRow, statusAllowedList) {
  if (!sheet || !targetRow || targetRow < 2) return;
  try {
    var hMap = getHeaderMap_(sheet);
    if (hMap.Status) {
      var statusRule = SpreadsheetApp.newDataValidation()
        .requireValueInList(statusAllowedList || GAS_CONFIG.ALLOWED_STATUSES, true)
        .setAllowInvalid(false)
        .build();
      sheet.getRange(targetRow, hMap.Status).setDataValidation(statusRule);
    }
    if (hMap.Kirim_Email_Status) {
      var checkboxRule = SpreadsheetApp.newDataValidation()
        .requireCheckbox()
        .setAllowInvalid(false)
        .build();
      sheet.getRange(targetRow, hMap.Kirim_Email_Status).setDataValidation(checkboxRule);
    }
  } catch (ignoreValErr) {}
}

function appendRowByHeaders_(sheet, recordObj, fallbackOrder, keyColName) {
  var hMap = getHeaderMap_(sheet);
  var headerKeys = Object.keys(hMap);
  if (headerKeys.length === 0) {
    var fallbackRow = [];
    for (var fi = 0; fi < fallbackOrder.length; fi++) {
      var fk = fallbackOrder[fi];
      fallbackRow.push(Object.prototype.hasOwnProperty.call(recordObj, fk) ? recordObj[fk] : "");
    }
    sheet.appendRow(fallbackRow);
    return sheet.getLastRow();
  }
  var totalCols = Math.max(sheet.getLastColumn(), fallbackOrder.length);
  var row = [];
  for (var i = 0; i < totalCols; i++) row.push("");
  for (var j = 0; j < headerKeys.length; j++) {
    var colName = headerKeys[j];
    if (Object.prototype.hasOwnProperty.call(recordObj, colName)) {
      row[hMap[colName] - 1] = recordObj[colName];
    }
  }
  var keyColIdx = (keyColName && hMap[keyColName]) || hMap.Nomor_Tiket || hMap.Nomor_Tiket_Keberatan || hMap.Timestamp || 1;
  var targetRow = findNextEmptyDataRow_(sheet, keyColIdx);
  sheet.getRange(targetRow, 1, 1, totalCols).setValues([row]);
  return targetRow;
}

function extractDriveFileId_(rawUrl) {
  var s = String(rawUrl || "").trim();
  if (!s || !/^https?:\/\//i.test(s)) return "";
  if (isDriveFolderUrl_(s)) return "";
  if (!/(drive|docs)\.google\.com/i.test(s)) return "";
  var mFile = s.match(/\/(?:file\/)?d\/([A-Za-z0-9_-]{4,})/);
  if (mFile && mFile[1]) return mFile[1];
  var mParam = s.match(/[?&]id=([A-Za-z0-9_-]{4,})/);
  if (mParam && mParam[1]) return mParam[1];
  return "";
}

function resolveDriveImageUrl_(rawUrl) {
  var s = String(rawUrl || "").trim();
  if (!s || !/^https?:\/\//i.test(s)) return "";
  if (isDriveFolderUrl_(s)) return "";
  var driveId = extractDriveFileId_(s);
  if (driveId) {
    return "https://drive.google.com/thumbnail?id=" + driveId + "&sz=w1600";
  }
  return s;
}

function decodeBasicHtmlEntities_(str) {
  return String(str || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&lsquo;|&rsquo;/g, "'")
    .replace(/&#(\d+);/g, function (_m, code) {
      var n = parseInt(code, 10);
      return isNaN(n) ? "" : String.fromCharCode(n);
    });
}

function stripHtmlTags_(html) {
  return decodeBasicHtmlEntities_(String(html || "").replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function resolveAbsoluteUrl_(rawUrl, baseOrigin) {
  var s = String(rawUrl || "").trim();
  if (!s) return "";
  if (/^https?:\/\//i.test(s)) return s;
  if (s.indexOf("//") === 0) return "https:" + s;
  var origin = String(baseOrigin || "https://bdkbandung.kemenag.go.id").replace(/\/+$/, "");
  if (s.charAt(0) === "/") return origin + s;
  return origin + "/" + s;
}

function readPortalCmsConfig_() {
  var cms = { settings: {}, images: {}, officials: [] };
  if (!isConfiguredId_(GAS_CONFIG.SPREADSHEET_ID)) return cms;
  try {
    var ss = getSpreadsheet_();
    var pSheet = ss.getSheetByName("Pengaturan_Portal");
    if (pSheet && pSheet.getLastRow() > 1) {
      var pMap = getHeaderMap_(pSheet);
      var keyCol = (pMap.Kunci || 1) - 1;
      var valCol = (pMap.Nilai || 2) - 1;
      var imgCol = (pMap.Link_GDrive_Gambar || 3) - 1;
      var rows = pSheet.getDataRange().getValues();
      for (var i = 1; i < rows.length; i++) {
        var key = String(rows[i][keyCol] || "").trim();
        if (!key) continue;
        var val = String(rows[i][valCol] === null || rows[i][valCol] === undefined ? "" : rows[i][valCol]).trim();
        var rawImg = String(rows[i][imgCol] || "").trim();
        if (val !== "") cms.settings[key] = val;
        var resolvedImg = resolveDriveImageUrl_(rawImg || (key.indexOf("image") !== -1 || key.indexOf("logo") !== -1 ? val : ""));
        if (resolvedImg) cms.images[key] = resolvedImg;
      }
    }

    var oSheet = ss.getSheetByName("Pejabat_PPID");
    if (oSheet && oSheet.getLastRow() > 1) {
      var oMap = getHeaderMap_(oSheet);
      var ordCol = (oMap.Urutan || 1) - 1;
      var roleCol = (oMap.Jabatan_PPID || 2) - 1;
      var nameCol = (oMap.Nama_Pejabat || 3) - 1;
      var dutyCol = (oMap.Peran_Tugas || 4) - 1;
      var photoCol = (oMap.Link_GDrive_Foto || 5) - 1;
      var activeCol = (oMap.Aktif || 6) - 1;
      var oRows = oSheet.getDataRange().getValues();
      for (var j = 1; j < oRows.length; j++) {
        var r = oRows[j];
        var role = String(r[roleCol] || "").trim();
        var name = String(r[nameCol] || "").trim();
        if (!role && !name) continue;
        var activeRaw = r[activeCol];
        var isActive = activeRaw === true || activeRaw === 1 || /^(true|ya|aktif|1)$/i.test(String(activeRaw || "").trim());
        if (!isActive) continue;
        var ordNum = Number(r[ordCol]);
        cms.officials.push({
          order: isNaN(ordNum) ? (j + 100) : ordNum,
          role: role,
          name: name,
          duty: String(r[dutyCol] || "").trim(),
          photoUrl: resolveDriveImageUrl_(r[photoCol])
        });
      }
      cms.officials.sort(function (a, b) {
        return a.order - b.order;
      });
    }
  } catch (cmsErr) {}
  return cms;
}

function parseBdkNewsHtml_(html, baseOrigin, limit) {
  var raw = String(html || "");
  if (!raw) return [];
  var maxItems = Math.max(1, Math.min(12, Number(limit || GAS_CONFIG.NEWS_DEFAULT_LIMIT) || 6));
  var items = [];
  var seen = {};
  var anchorRe = /<a\b[^>]*href=["']([^"']*\/berita\/[^"'?#]+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  var m;

  while ((m = anchorRe.exec(raw)) !== null && items.length < maxItems) {
    var url = resolveAbsoluteUrl_(m[1], baseOrigin);
    if (!url || seen[url]) continue;
    var block = m[2] || "";
    var hMatch = block.match(/<h[1-4]\b[^>]*>([\s\S]*?)<\/h[1-4]>/i);
    var imgMatch = block.match(/<img\b[^>]*src=["']([^"']+)["'][^>]*>/i);
    var altMatch = block.match(/<img\b[^>]*alt=["']([^"']+)["'][^>]*>/i);
    var title = hMatch ? stripHtmlTags_(hMatch[1]) : (altMatch ? decodeBasicHtmlEntities_(altMatch[1]).trim() : "");
    if (!title) continue;

    var pMatch = block.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i);
    var excerpt = pMatch ? stripHtmlTags_(pMatch[1]) : "";
    var dateMatch = block.match(/fa-clock[^>]*>\s*<\/i>\s*([^<]+)/i);
    var dateText = dateMatch ? stripHtmlTags_(dateMatch[1]) : "";
    var catMatch = block.match(/<div[^>]*top-4[^>]*>[\s\S]*?<span[^>]*>([\s\S]*?)<\/span>/i);
    var category = catMatch ? stripHtmlTags_(catMatch[1]) : "Berita";
    var imageUrl = imgMatch ? resolveAbsoluteUrl_(imgMatch[1], baseOrigin) : "";

    seen[url] = true;
    items.push({
      title: title,
      url: url,
      imageUrl: imageUrl,
      category: category || "Berita",
      date: dateText,
      excerpt: excerpt
    });
  }
  return items;
}

function fetchBdkNews_(forceRefresh, cmsSettings) {
  var settings = cmsSettings || {};
  var sourceUrl = String(settings.url_sumber_berita || GAS_CONFIG.NEWS_SOURCE_URL).trim();
  if (!/^https?:\/\//i.test(sourceUrl)) sourceUrl = GAS_CONFIG.NEWS_SOURCE_URL;
  var limitVal = parseInt(settings.jumlah_berita_tampil || GAS_CONFIG.NEWS_DEFAULT_LIMIT, 10);
  if (isNaN(limitVal) || limitVal < 1) limitVal = GAS_CONFIG.NEWS_DEFAULT_LIMIT;
  if (limitVal > 12) limitVal = 12;

  var cache = CacheService.getScriptCache();
  if (!forceRefresh) {
    var cached = cache.get(GAS_CONFIG.NEWS_CACHE_KEY);
    if (cached) {
      try {
        var parsed = JSON.parse(cached);
        if (parsed && parsed.sourceUrl === sourceUrl) {
          parsed.cached = true;
          return parsed;
        }
      } catch (ignoreNewsCache) {}
    }
  }

  var originMatch = sourceUrl.match(/^(https?:\/\/[^/]+)/i);
  var baseOrigin = originMatch ? originMatch[1] : "https://bdkbandung.kemenag.go.id";
  var payload = {
    ok: true,
    sourceUrl: sourceUrl,
    fetchedAt: new Date().toISOString(),
    cached: false,
    items: []
  };

  if (typeof UrlFetchApp === "undefined" || typeof UrlFetchApp.fetch !== "function") {
    return payload;
  }

  try {
    var resp = UrlFetchApp.fetch(sourceUrl, {
      muteHttpExceptions: true,
      followRedirects: true,
      headers: { "User-Agent": "PPID-BDK-Bandung-Portal/2.0" }
    });
    if (resp && resp.getResponseCode() >= 200 && resp.getResponseCode() < 300) {
      payload.items = parseBdkNewsHtml_(resp.getContentText(), baseOrigin, limitVal);
      try {
        var jsonStr = JSON.stringify(payload);
        if (Utilities.newBlob(jsonStr).getBytes().length < GAS_CONFIG.MAX_CACHE_CHARS) {
          cache.put(GAS_CONFIG.NEWS_CACHE_KEY, jsonStr, GAS_CONFIG.NEWS_CACHE_TTL_SECONDS);
        }
      } catch (ignorePut) {}
    }
  } catch (fetchErr) {
    payload.error = "Berita sementara tidak dapat diambil dari website utama.";
  }

  return payload;
}

function doGet(e) {
  var params = (e && e.parameter) || {};
  var action = String(params.action || "").trim();
  var cb = params.callback || "";

  if (!action) {
    var portalUrl = getPortalUrl_();
    var safePortal = escapeGasHtml_(portalUrl);
    var html =
      '<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      "<title>API Backend PPID BDK Bandung</title>" +
      '<style>body{font-family:system-ui,-apple-system,sans-serif;background:#f6f8fa;color:#0b1626;padding:32px 16px;line-height:1.6}.box{max-width:560px;margin:0 auto;background:#fff;border:1px solid #cbd5e1;border-top:4px solid #0d5c56;border-radius:10px;padding:24px}a.btn{display:inline-block;margin-top:12px;padding:10px 18px;background:#0d5c56;color:#fff;text-decoration:none;border-radius:6px;font-weight:600}</style>' +
      "</head><body><div class=\"box\">" +
      "<h1 style=\"margin-top:0;font-size:1.25rem\">Layanan Backend API PPID BDK Bandung</h1>" +
      "<p>Endpoint ini melayani pertukaran data JSON untuk portal publik PPID Pelaksana BDK Bandung.</p>" +
      '<p><a class="btn" href="' + safePortal + '" target="_top" rel="noopener noreferrer">Buka Portal Resmi PPID BDK Bandung</a></p>' +
      "</div></body></html>";
    return HtmlService.createHtmlOutput(html)
      .setTitle("API Backend PPID BDK Bandung")
      .addMetaTag("viewport", "width=device-width, initial-scale=1")
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  }

  try {
    if (action === "ping") {
      return jsonResponse_({
        ok: true,
        service: "PPID Pelaksana BDK Bandung",
        timestamp: new Date().toISOString(),
        portalUrl: getPortalUrl_()
      }, cb);
    }

    if (action === "bootstrap") {
      var forceRefresh = String(params.refresh || "") === "1";
      return jsonResponse_(buildBootstrapPayload_(forceRefresh), cb);
    }

    if (action === "news") {
      var refreshNews = String(params.refresh || "") === "1";
      var cmsNow = readPortalCmsConfig_();
      return jsonResponse_(fetchBdkNews_(refreshNews, cmsNow.settings), cb);
    }

    if (action === "status") {
      var ticket = String(params.ticket || "").trim().toUpperCase();
      return jsonResponse_(lookupSanitizedTicket_(ticket), cb);
    }

    return jsonResponse_({ ok: false, error: "Action GET tidak dikenal." }, cb);
  } catch (err) {
    return jsonResponse_({ ok: false, error: err && err.message ? err.message : String(err) }, cb);
  }
}

function doPost(e) {
  try {
    var raw = e && e.postData && e.postData.contents ? e.postData.contents : "";
    if (!raw) return jsonResponse_({ ok: false, error: "Body request kosong." });

    var body = JSON.parse(raw);
    var action = String(body.action || "").trim();
    var payload = body.payload || {};
    var files = Array.isArray(body.files) ? body.files : [];

    if (String(payload.website_url || "").trim() !== "") {
      return jsonResponse_({ ok: false, error: "Permintaan ditolak (validasi keamanan)." });
    }

    if (action === "submitPermohonan") {
      return jsonResponse_(handleSubmitPermohonan_(payload, files));
    }
    if (action === "submitKeberatan") {
      return jsonResponse_(handleSubmitKeberatan_(payload, files));
    }
    if (action === "submitFeedback") {
      return jsonResponse_(handleSubmitFeedback_(payload));
    }

    return jsonResponse_({ ok: false, error: "Action POST tidak dikenal." });
  } catch (err) {
    return jsonResponse_({ ok: false, error: err && err.message ? err.message : String(err) });
  }
}

function getSpreadsheet_() {
  if (!isConfiguredId_(GAS_CONFIG.SPREADSHEET_ID)) {
    throw new Error("SPREADSHEET_ID pada GAS_CONFIG belum dikonfigurasi.");
  }
  return SpreadsheetApp.openById(GAS_CONFIG.SPREADSHEET_ID);
}

function buildDriveFileUrls_(id, mimeType) {
  var mime = String(mimeType || "").toLowerCase();
  if (mime === "application/vnd.google-apps.document") {
    return {
      viewUrl: "https://docs.google.com/document/d/" + id + "/view",
      previewUrl: "https://docs.google.com/document/d/" + id + "/preview",
      downloadUrl: "https://docs.google.com/document/d/" + id + "/export?format=pdf"
    };
  }
  if (mime === "application/vnd.google-apps.spreadsheet") {
    return {
      viewUrl: "https://docs.google.com/spreadsheets/d/" + id + "/view",
      previewUrl: "https://docs.google.com/spreadsheets/d/" + id + "/preview",
      downloadUrl: "https://docs.google.com/spreadsheets/d/" + id + "/export?format=pdf"
    };
  }
  if (mime === "application/vnd.google-apps.presentation") {
    return {
      viewUrl: "https://docs.google.com/presentation/d/" + id + "/view",
      previewUrl: "https://docs.google.com/presentation/d/" + id + "/preview",
      downloadUrl: "https://docs.google.com/presentation/d/" + id + "/export?format=pdf"
    };
  }
  return {
    viewUrl: "https://drive.google.com/file/d/" + id + "/view",
    previewUrl: "https://drive.google.com/file/d/" + id + "/preview",
    downloadUrl: "https://drive.google.com/uc?export=download&id=" + id
  };
}

function listDriveFolderFiles_(folderId) {
  if (!isConfiguredId_(folderId)) return [];
  var folder = DriveApp.getFolderById(folderId);
  var iter = folder.getFiles();
  var items = [];
  while (iter.hasNext()) {
    var file = iter.next();
    if (file.isTrashed()) continue;
    var id = file.getId();
    var mimeType = file.getMimeType();
    var urls = buildDriveFileUrls_(id, mimeType);
    items.push({
      id: id,
      name: file.getName(),
      mimeType: mimeType,
      sizeBytes: file.getSize(),
      updatedAt: file.getLastUpdated().toISOString(),
      viewUrl: urls.viewUrl,
      previewUrl: urls.previewUrl,
      downloadUrl: urls.downloadUrl
    });
  }
  items.sort(function (a, b) {
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });
  return items;
}

function computeStats_(totalDocuments) {
  var stats = {
    totalDocuments: Number(totalDocuments || 0),
    totalPermohonan: 0,
    prosesPermohonan: 0,
    selesaiPermohonan: 0,
    totalKeberatan: 0,
    feedbackCount: 0,
    feedbackAvgScore: null,
    feedbackAvgSpeed: null,
    feedbackAvgEase: null,
    feedbackMatchPct: null
  };
  if (!isConfiguredId_(GAS_CONFIG.SPREADSHEET_ID)) return stats;

  var ss = getSpreadsheet_();
  var pSheet = ss.getSheetByName("Permohonan");
  if (pSheet && pSheet.getLastRow() > 1) {
    var pMap = getHeaderMap_(pSheet);
    var pTicketCol = (pMap.Nomor_Tiket || 2) - 1;
    var pStatusCol = (pMap.Status || 16) - 1;
    var pRows = pSheet.getDataRange().getValues();
    for (var i = 1; i < pRows.length; i++) {
      if (!String(pRows[i][pTicketCol] || "").trim()) continue;
      stats.totalPermohonan++;
      var st = String(pRows[i][pStatusCol] || "").trim().toLowerCase();
      if (st === "selesai") stats.selesaiPermohonan++;
      else if (st !== "ditolak") stats.prosesPermohonan++;
    }
  }

  var kSheet = ss.getSheetByName("Keberatan");
  if (kSheet && kSheet.getLastRow() > 1) {
    var kMap = getHeaderMap_(kSheet);
    var kTicketCol = (kMap.Nomor_Tiket_Keberatan || 2) - 1;
    var kRows = kSheet.getDataRange().getValues();
    for (var j = 1; j < kRows.length; j++) {
      if (String(kRows[j][kTicketCol] || "").trim()) stats.totalKeberatan++;
    }
  }

  var fSheet = ss.getSheetByName("Feedback");
  if (fSheet && fSheet.getLastRow() > 1) {
    var fMap = getHeaderMap_(fSheet);
    var fTicketCol = (fMap.Nomor_Tiket || 2) - 1;
    var fOverallCol = (fMap.Skor_Keseluruhan || 5) - 1;
    var fSpeedCol = (fMap.Skor_Kecepatan || 6) - 1;
    var fEaseCol = (fMap.Skor_Kemudahan || 7) - 1;
    var fMatchCol = (fMap.Informasi_Sesuai || 8) - 1;
    var fRows = fSheet.getDataRange().getValues();
    var sumOverall = 0;
    var sumSpeed = 0;
    var sumEase = 0;
    var yesCount = 0;
    for (var m = 1; m < fRows.length; m++) {
      if (!String(fRows[m][fTicketCol] || "").trim()) continue;
      var sOverall = Number(fRows[m][fOverallCol]);
      var sSpeed = Number(fRows[m][fSpeedCol]);
      var sEase = Number(fRows[m][fEaseCol]);
      if (isNaN(sOverall) || sOverall < 1 || sOverall > 5) continue;
      stats.feedbackCount++;
      sumOverall += sOverall;
      sumSpeed += isNaN(sSpeed) ? sOverall : sSpeed;
      sumEase += isNaN(sEase) ? sOverall : sEase;
      if (String(fRows[m][fMatchCol] || "").trim().toLowerCase() === "ya") {
        yesCount++;
      }
    }
    if (stats.feedbackCount > 0) {
      stats.feedbackAvgScore = roundOneDecimal_(sumOverall / stats.feedbackCount);
      stats.feedbackAvgSpeed = roundOneDecimal_(sumSpeed / stats.feedbackCount);
      stats.feedbackAvgEase = roundOneDecimal_(sumEase / stats.feedbackCount);
      stats.feedbackMatchPct = roundOneDecimal_((yesCount / stats.feedbackCount) * 100);
    }
  }
  return stats;
}

function readSheetNewsItems_(cmsSettings) {
  var settings = cmsSettings || {};
  var sourceUrl = String(settings.url_sumber_berita || GAS_CONFIG.NEWS_SOURCE_URL).trim();
  if (!/^https?:\/\//i.test(sourceUrl)) sourceUrl = GAS_CONFIG.NEWS_SOURCE_URL;
  var limitVal = parseInt(settings.jumlah_berita_tampil || GAS_CONFIG.NEWS_DEFAULT_LIMIT, 10);
  if (isNaN(limitVal) || limitVal < 1) limitVal = GAS_CONFIG.NEWS_DEFAULT_LIMIT;
  if (limitVal > 12) limitVal = 12;

  var items = [];
  if (isConfiguredId_(GAS_CONFIG.SPREADSHEET_ID)) {
    try {
      var ss = getSpreadsheet_();
      var bSheet = ss.getSheetByName("Berita_Portal");
      if (bSheet && bSheet.getLastRow() > 1) {
        var bMap = getHeaderMap_(bSheet);
        var dateCol = (bMap.Tanggal || 1) - 1;
        var catCol = (bMap.Kategori || 2) - 1;
        var titleCol = (bMap.Judul || 3) - 1;
        var linkCol = (bMap.Link_Berita || 4) - 1;
        var imgCol = (bMap.Link_Gambar || 5) - 1;
        var excCol = (bMap.Ringkasan || 6) - 1;
        var actCol = (bMap.Aktif || 7) - 1;
        var rows = bSheet.getDataRange().getValues();
        for (var i = 1; i < rows.length && items.length < limitVal; i++) {
          var r = rows[i];
          var title = String(r[titleCol] || "").trim();
          var link = String(r[linkCol] || "").trim();
          if (!title || !/^https?:\/\//i.test(link)) continue;
          var actRaw = r[actCol];
          var isAct = actRaw === true || actRaw === 1 || /^(true|ya|aktif|1)$/i.test(String(actRaw || "").trim());
          if (!isAct) continue;
          items.push({
            title: title,
            url: link,
            imageUrl: resolveDriveImageUrl_(r[imgCol]),
            category: String(r[catCol] || "Berita").trim() || "Berita",
            date: String(r[dateCol] || "").trim(),
            excerpt: String(r[excCol] || "").trim()
          });
        }
      }
    } catch (ignoreBeritaErr) {}
  }
  return {
    ok: true,
    sourceUrl: sourceUrl,
    fetchedAt: new Date().toISOString(),
    cached: false,
    items: items
  };
}

function buildBootstrapPayload_(forceRefresh) {
  var cache = CacheService.getScriptCache();
  if (!forceRefresh) {
    var cached = cache.get(GAS_CONFIG.CACHE_KEY_BOOTSTRAP);
    if (cached) {
      var parsed = JSON.parse(cached);
      parsed.cached = true;
      return parsed;
    }
  }

  var folders = {};
  var keys = Object.keys(GAS_CONFIG.PUBLIC_FOLDERS);
  var totalDocs = 0;
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i];
    var list = listDriveFolderFiles_(GAS_CONFIG.PUBLIC_FOLDERS[k]);
    folders[k] = list;
    totalDocs += list.length;
  }

  var cms = readPortalCmsConfig_();
  var news = readSheetNewsItems_(cms.settings);

  var result = {
    ok: true,
    generatedAt: new Date().toISOString(),
    cached: false,
    folders: folders,
    stats: computeStats_(totalDocs),
    cms: cms,
    news: news
  };

  var serialized = JSON.stringify(result);
  var utf8Bytes = Utilities.newBlob(serialized).getBytes().length;
  if (utf8Bytes < GAS_CONFIG.MAX_CACHE_CHARS) {
    try {
      cache.put(GAS_CONFIG.CACHE_KEY_BOOTSTRAP, serialized, GAS_CONFIG.CACHE_TTL_SECONDS);
    } catch (ignoreCacheErr) {}
  }
  return result;
}

function hasSubmittedFeedback_(ss, ticketUpper) {
  var fSheet = ss.getSheetByName("Feedback");
  if (!fSheet || fSheet.getLastRow() <= 1) return false;
  var fMap = getHeaderMap_(fSheet);
  var ticketCol = (fMap.Nomor_Tiket || 2) - 1;
  var rows = fSheet.getDataRange().getValues();
  for (var i = rows.length - 1; i >= 1; i--) {
    if (String(rows[i][ticketCol] || "").trim().toUpperCase() === ticketUpper) {
      return true;
    }
  }
  return false;
}

function isTerminalStatus_(statusStr) {
  var s = String(statusStr || "").trim().toLowerCase();
  return s === "selesai" || s === "ditolak";
}

function findTicketRecord_(ss, ticketUpper) {
  var isKeb = ticketUpper.indexOf("KEB-") === 0;
  var sheetName = isKeb ? "Keberatan" : "Permohonan";
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet || sheet.getLastRow() <= 1) return null;

  var hMap = getHeaderMap_(sheet);
  var tsCol = (hMap.Timestamp || 1) - 1;
  var ticketCol = (isKeb ? (hMap.Nomor_Tiket_Keberatan || 2) : (hMap.Nomor_Tiket || 2)) - 1;
  var emailCol = (isKeb ? (hMap.Email || 5) : (hMap.Email || 9)) - 1;
  var statusCol = (isKeb ? (hMap.Status || 10) : (hMap.Status || 16)) - 1;
  var noteCol = (isKeb ? (hMap.Keterangan_Status || 11) : (hMap.Keterangan_Status || 17)) - 1;
  var updatedCol = (isKeb ? (hMap.Updated_At || 12) : (hMap.Updated_At || 18)) - 1;
  var rows = sheet.getDataRange().getValues();

  for (var i = rows.length - 1; i >= 1; i--) {
    var row = rows[i];
    if (String(row[ticketCol] || "").trim().toUpperCase() === ticketUpper) {
      return {
        isKeb: isKeb,
        sheetName: sheetName,
        rowIndex: i + 1,
        submittedRaw: row[tsCol],
        ticketNumber: String(row[ticketCol] || "").trim().toUpperCase(),
        email: String(row[emailCol] || "").trim(),
        status: String(row[statusCol] || "").trim() || "Diterima",
        statusNote: String(row[noteCol] || "").trim() || "Menunggu tindak lanjut petugas PPID",
        updatedRaw: row[updatedCol]
      };
    }
  }
  return null;
}

function lookupSanitizedTicket_(ticket) {
  var ticketUpper = String(ticket || "").trim().toUpperCase();
  if (!/^(PPID|KEB)-\d{4}-\d{4,6}$/i.test(ticketUpper)) {
    return { ok: false, error: "Format nomor tiket tidak valid." };
  }

  var ss = getSpreadsheet_();
  var tz = ss.getSpreadsheetTimeZone();
  var rec = findTicketRecord_(ss, ticketUpper);
  if (!rec) {
    return { ok: true, found: false };
  }

  var submittedFmt = formatSheetTimestamp_(rec.submittedRaw, tz);
  var updatedFmt = rec.updatedRaw ? formatSheetTimestamp_(rec.updatedRaw, tz) : submittedFmt;
  var feedbackSubmitted = hasSubmittedFeedback_(ss, ticketUpper);
  var canSubmitFeedback = isTerminalStatus_(rec.status) && !feedbackSubmitted;

  return {
    ok: true,
    found: true,
    ticket: {
      ticketNumber: rec.ticketNumber,
      type: rec.isKeb ? "Pengajuan Keberatan" : "Permohonan Informasi",
      submittedAt: submittedFmt,
      status: rec.status,
      statusNote: rec.statusNote,
      updatedAt: updatedFmt,
      canSubmitFeedback: canSubmitFeedback,
      feedbackSubmitted: feedbackSubmitted,
      canFileObjection: !rec.isKeb
    }
  };
}

function checkRateLimitAllowed_(email, scope) {
  var prefix = scope ? "ppid_rl_" + scope + "_" : "ppid_rl_";
  var key = prefix + String(email || "").trim().toLowerCase().replace(/[^a-z0-9@._-]/g, "");
  if (!key || key === prefix) return { allowed: true, key: "", current: 0 };
  var cache = CacheService.getScriptCache();
  var current = Number(cache.get(key) || 0);
  if (current >= GAS_CONFIG.RATE_LIMIT_MAX_PER_HOUR) {
    return { allowed: false, key: key, current: current };
  }
  return { allowed: true, key: key, current: current };
}

function bumpRateLimit_(rateInfo) {
  if (!rateInfo || !rateInfo.key) return;
  CacheService.getScriptCache().put(rateInfo.key, String(rateInfo.current + 1), 3600);
}

function resolveFileMime_(rawMime, fileName) {
  var mime = String(rawMime || "").toLowerCase().trim();
  var name = String(fileName || "").toLowerCase().trim();
  var extOk = GAS_CONFIG.ALLOWED_EXTENSIONS.some(function (ext) { return name.endsWith(ext); });
  if (!extOk) return "";

  if (!mime || mime === "application/octet-stream") {
    if (name.endsWith(".pdf")) return "application/pdf";
    if (name.endsWith(".png")) return "image/png";
    return "image/jpeg";
  }
  if (GAS_CONFIG.ALLOWED_MIMES.indexOf(mime) === -1) return "";
  if (name.endsWith(".pdf") && mime !== "application/pdf") return "";
  if (name.endsWith(".png") && mime !== "image/png") return "";
  if ((name.endsWith(".jpg") || name.endsWith(".jpeg")) && mime !== "image/jpeg") return "";
  return mime;
}

function matchesMagicBytes_(bytes, mime) {
  if (!bytes || bytes.length < 4) return false;
  var b0 = bytes[0] & 0xff;
  var b1 = bytes[1] & 0xff;
  var b2 = bytes[2] & 0xff;
  var b3 = bytes[3] & 0xff;

  if (mime === "application/pdf") {
    return b0 === 0x25 && b1 === 0x50 && b2 === 0x44 && b3 === 0x46;
  }
  if (mime === "image/jpeg") {
    return b0 === 0xff && b1 === 0xd8 && b2 === 0xff;
  }
  if (mime === "image/png") {
    return b0 === 0x89 && b1 === 0x50 && b2 === 0x4e && b3 === 0x47;
  }
  return false;
}

function validateUploadedFiles_(files, requiredSlots, allowedSlots) {
  var allowed = allowedSlots || requiredSlots || [];
  if (files.length > allowed.length) {
    return "Jumlah berkas yang diunggah melebihi batas kategori.";
  }

  var map = {};
  for (var i = 0; i < files.length; i++) {
    var f = files[i] || {};
    var slot = String(f.slot || "").trim();
    var fileName = String(f.name || slot);
    var b64 = String(f.base64 || "");

    if (!slot || allowed.indexOf(slot) === -1) {
      return "Slot lampiran tidak valid (" + (slot || "kosong") + ").";
    }
    if (map[slot]) {
      return "Slot lampiran duplikat (" + slot + ").";
    }
    if (!b64) {
      return "Berkas " + fileName + " kosong atau rusak.";
    }

    var effectiveMime = resolveFileMime_(f.mimeType, fileName);
    if (!effectiveMime) {
      return "Format berkas " + fileName + " harus PDF, JPG, atau PNG.";
    }

    var bytes;
    try {
      bytes = Utilities.base64Decode(b64);
    } catch (decodeErr) {
      return "Berkas " + fileName + " tidak dapat diproses (base64 tidak valid).";
    }

    if (!bytes || bytes.length <= 0) {
      return "Berkas " + fileName + " kosong atau rusak.";
    }
    if (bytes.length > GAS_CONFIG.MAX_FILE_BYTES) {
      return "Ukuran berkas " + fileName + " melebihi batas maksimal 2 MB.";
    }
    if (!matchesMagicBytes_(bytes, effectiveMime)) {
      return "Isi berkas " + fileName + " tidak sesuai format PDF, JPG, atau PNG yang sah.";
    }

    map[slot] = {
      slot: slot,
      name: fileName,
      mimeType: effectiveMime,
      bytes: bytes
    };
  }

  for (var j = 0; j < requiredSlots.length; j++) {
    if (!map[requiredSlots[j]]) {
      return "Dokumen persyaratan wajib (" + requiredSlots[j] + ") belum diunggah.";
    }
  }
  return map;
}

function nextTicketNumber_(sheet, prefix, tz) {
  var year = Utilities.formatDate(new Date(), tz, "yyyy");
  var fullPrefix = prefix + "-" + year + "-";
  var maxSeq = 0;
  var lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    var hMap = getHeaderMap_(sheet);
    var ticketCol = prefix === "KEB" ? (hMap.Nomor_Tiket_Keberatan || 2) : (hMap.Nomor_Tiket || 2);
    var values = sheet.getRange(2, ticketCol, lastRow - 1, 1).getValues();
    for (var i = values.length - 1; i >= 0; i--) {
      var val = String(values[i][0] || "").trim().toUpperCase();
      if (val.indexOf(fullPrefix) === 0) {
        var seq = parseInt(val.slice(fullPrefix.length), 10);
        if (!isNaN(seq) && seq > maxSeq) maxSeq = seq;
      }
    }
  }
  var nextStr = String(maxSeq + 1);
  while (nextStr.length < 4) nextStr = "0" + nextStr;
  return fullPrefix + nextStr;
}

function saveTicketAttachments_(parentFolderId, ticketNumber, fileMap) {
  var keys = Object.keys(fileMap || {});
  if (keys.length === 0 || !isConfiguredId_(parentFolderId)) return "";
  var parent = DriveApp.getFolderById(parentFolderId);
  var subFolder = parent.createFolder(ticketNumber);
  for (var i = 0; i < keys.length; i++) {
    var f = fileMap[keys[i]];
    var safeName = f.slot + "_" + f.name.replace(/[^\w.\-]/g, "_");
    var blob = Utilities.newBlob(f.bytes, f.mimeType, safeName);
    subFolder.createFile(blob);
  }
  return subFolder.getUrl();
}

function safeSendEmailResult_(to, subject, body, attachments) {
  var recipient = String(to || "").trim();
  if (!isValidSingleEmail_(recipient)) {
    return { sent: false, error: "Alamat email penerima tidak valid" };
  }
  if (MailApp.getRemainingDailyQuota() <= 0) {
    return { sent: false, error: "Kuota email harian habis" };
  }
  try {
    var opts = { to: recipient, subject: subject, body: body };
    if (Array.isArray(attachments) && attachments.length > 0) {
      opts.attachments = attachments;
    }
    MailApp.sendEmail(opts);
    return { sent: true, error: "" };
  } catch (err) {
    return { sent: false, error: (err && err.message) ? String(err.message) : "Gagal mengirim email melalui MailApp" };
  }
}

function safeSendEmail_(to, subject, body, attachments) {
  return safeSendEmailResult_(to, subject, body, attachments).sent;
}

function handleSubmitPermohonan_(payload, files) {
  var cat = String(payload.kategori_pemohon || "").trim();
  var requiredSlots = PERKI_REQUIRED_SLOTS_[cat];
  var allowedSlots = PERKI_ALLOWED_SLOTS_[cat];
  if (!requiredSlots || !allowedSlots) {
    return { ok: false, error: "Kategori pemohon tidak valid." };
  }

  var requiredFields = ["nama_lengkap", "pekerjaan", "no_identitas", "alamat", "email", "no_hp", "rincian_informasi", "tujuan_penggunaan", "cara_memperoleh", "cara_salinan"];
  if (cat !== "perorangan") requiredFields.push("nama_organisasi");
  for (var i = 0; i < requiredFields.length; i++) {
    if (!String(payload[requiredFields[i]] || "").trim()) {
      return { ok: false, error: "Field wajib (" + requiredFields[i] + ") belum diisi." };
    }
  }

  var applicantEmail = String(payload.email || "").trim();
  if (!isValidSingleEmail_(applicantEmail)) {
    return { ok: false, error: "Format alamat email tidak valid." };
  }

  var fileCheck = validateUploadedFiles_(files, requiredSlots, allowedSlots);
  if (typeof fileCheck === "string") {
    return { ok: false, error: fileCheck };
  }

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) {
    return { ok: false, error: "Antrean sistem sedang sibuk, silakan kirim ulang beberapa detik lagi." };
  }

  var ticketNumber = "";
  var nowStr = "";
  try {
    var rateInfo = checkRateLimitAllowed_(applicantEmail);
    if (!rateInfo.allowed) {
      return { ok: false, error: "Batas pengiriman maksimal 5 kali per jam tercapai. Silakan coba lagi nanti." };
    }

    var ss = getSpreadsheet_();
    var tz = ss.getSpreadsheetTimeZone();
    var sheet = ss.getSheetByName("Permohonan");
    if (!sheet) throw new Error("Tab Permohonan belum diinisialisasi. Jalankan setupDatabase() terlebih dahulu.");

    ticketNumber = nextTicketNumber_(sheet, "PPID", tz);
    nowStr = Utilities.formatDate(new Date(), tz, "yyyy-MM-dd HH:mm:ss");
    var folderUrl = saveTicketAttachments_(GAS_CONFIG.PRIVATE_FOLDERS.lampiranPermohonan, ticketNumber, fileCheck);

    var insertedRow = appendRowByHeaders_(sheet, {
      Timestamp: nowStr,
      Nomor_Tiket: ticketNumber,
      Kategori_Pemohon: cat,
      Nama_Lengkap: sanitizeSheetText_(payload.nama_lengkap),
      Nama_Organisasi: sanitizeSheetText_(payload.nama_organisasi || ""),
      Pekerjaan: sanitizeSheetText_(payload.pekerjaan),
      No_Identitas: sanitizeSheetLiteralText_(payload.no_identitas),
      Alamat: sanitizeSheetText_(payload.alamat),
      Email: sanitizeSheetText_(applicantEmail),
      No_HP: sanitizeSheetLiteralText_(payload.no_hp),
      Rincian_Informasi: sanitizeSheetText_(payload.rincian_informasi),
      Tujuan_Penggunaan: sanitizeSheetText_(payload.tujuan_penggunaan),
      Cara_Memperoleh: sanitizeSheetText_(payload.cara_memperoleh),
      Cara_Salinan: sanitizeSheetText_(payload.cara_salinan),
      Link_Folder_Lampiran: folderUrl,
      Status: "Diterima",
      Keterangan_Status: "Permohonan diterima dan menunggu verifikasi petugas PPID",
      Updated_At: nowStr,
      Kirim_Email_Status: false,
      Notifikasi_Terakhir: "",
      Link_Jawaban_Resmi: ""
    }, PERMOHONAN_HEADERS_, "Nomor_Tiket");
    applyTicketRowValidation_(sheet, insertedRow, GAS_CONFIG.PERMOHONAN_STATUSES);

    bumpRateLimit_(rateInfo);
    CacheService.getScriptCache().remove(GAS_CONFIG.CACHE_KEY_BOOTSTRAP);
  } finally {
    lock.releaseLock();
  }

  var statusLink = getPortalUrl_() + "#permohonan/status?tiket=" + encodeURIComponent(ticketNumber);
  var applicantEmailSent = safeSendEmail_(
    applicantEmail,
    "[PPID BDK Bandung] Tanda Terima Permohonan Informasi - " + ticketNumber,
    "Yth. " + String(payload.nama_lengkap).trim() + ",\n\n" +
    "Permohonan informasi publik Anda telah kami terima dan tercatat dengan rincian:\n" +
    "- Nomor Registrasi Tiket: " + ticketNumber + "\n" +
    "- Tanggal Masuk: " + nowStr + "\n" +
    "- Kategori Pemohon: " + cat + "\n" +
    "- Status Awal: Diterima\n\n" +
    "Sesuai UU No. 14 Tahun 2008, PPID akan memberikan tanggapan tertulis paling lambat 10 hari kerja (dapat diperpanjang 1x7 hari kerja). Anda dapat memantau status tiket melalui tautan berikut:\n" +
    statusLink + "\n\n" +
    "Hormat kami,\nPPID Pelaksana BDK Bandung"
  );

  if (MailApp.getRemainingDailyQuota() > 1) {
    safeSendEmail_(
      GAS_CONFIG.ADMIN_EMAIL,
      "[Admin PPID] Permohonan Baru Masuk - " + ticketNumber,
      "Permohonan informasi baru diterima.\nNomor Tiket: " + ticketNumber + "\nKategori: " + cat + "\nPemohon: " + String(payload.nama_lengkap).trim() + "\nSilakan cek Google Sheets PPID_BDK_Bandung_Database."
    );
  }

  return {
    ok: true,
    ticketNumber: ticketNumber,
    submittedAt: nowStr,
    emailSent: applicantEmailSent
  };
}

function handleSubmitKeberatan_(payload, files) {
  var requiredFields = ["nama_pemohon", "email", "no_hp", "alasan_keberatan", "uraian_keberatan"];
  for (var i = 0; i < requiredFields.length; i++) {
    if (!String(payload[requiredFields[i]] || "").trim()) {
      return { ok: false, error: "Field wajib (" + requiredFields[i] + ") belum diisi." };
    }
  }

  var applicantEmail = String(payload.email || "").trim();
  if (!isValidSingleEmail_(applicantEmail)) {
    return { ok: false, error: "Format alamat email tidak valid." };
  }

  var fileCheck = validateUploadedFiles_(files, [], ["lampiran"]);
  if (typeof fileCheck === "string") {
    return { ok: false, error: fileCheck };
  }

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) {
    return { ok: false, error: "Antrean sistem sedang sibuk, silakan kirim ulang beberapa detik lagi." };
  }

  var ticketNumber = "";
  var nowStr = "";
  try {
    var rateInfo = checkRateLimitAllowed_(applicantEmail);
    if (!rateInfo.allowed) {
      return { ok: false, error: "Batas pengiriman maksimal 5 kali per jam tercapai. Silakan coba lagi nanti." };
    }

    var ss = getSpreadsheet_();
    var tz = ss.getSpreadsheetTimeZone();
    var sheet = ss.getSheetByName("Keberatan");
    if (!sheet) throw new Error("Tab Keberatan belum diinisialisasi. Jalankan setupDatabase() terlebih dahulu.");

    ticketNumber = nextTicketNumber_(sheet, "KEB", tz);
    nowStr = Utilities.formatDate(new Date(), tz, "yyyy-MM-dd HH:mm:ss");
    var folderUrl = saveTicketAttachments_(GAS_CONFIG.PRIVATE_FOLDERS.lampiranKeberatan, ticketNumber, fileCheck);

    var insertedKebRow = appendRowByHeaders_(sheet, {
      Timestamp: nowStr,
      Nomor_Tiket_Keberatan: ticketNumber,
      Nomor_Tiket_Permohonan: sanitizeSheetText_(String(payload.nomor_tiket_permohonan || "").trim().toUpperCase()),
      Nama_Pemohon: sanitizeSheetText_(payload.nama_pemohon),
      Email: sanitizeSheetText_(applicantEmail),
      No_HP: sanitizeSheetLiteralText_(payload.no_hp),
      Alasan_Keberatan: sanitizeSheetText_(payload.alasan_keberatan),
      Uraian_Keberatan: sanitizeSheetText_(payload.uraian_keberatan),
      Link_Lampiran: folderUrl,
      Status: "Diterima",
      Keterangan_Status: "Pengajuan keberatan diterima untuk ditindaklanjuti Atasan PPID",
      Updated_At: nowStr,
      Kirim_Email_Status: false,
      Notifikasi_Terakhir: "",
      Link_Tanggapan_Resmi: ""
    }, KEBERATAN_HEADERS_, "Nomor_Tiket_Keberatan");
    applyTicketRowValidation_(sheet, insertedKebRow, GAS_CONFIG.KEBERATAN_STATUSES);

    bumpRateLimit_(rateInfo);
    CacheService.getScriptCache().remove(GAS_CONFIG.CACHE_KEY_BOOTSTRAP);
  } finally {
    lock.releaseLock();
  }

  var statusLink = getPortalUrl_() + "#permohonan/status?tiket=" + encodeURIComponent(ticketNumber);
  var emailSent = safeSendEmail_(
    applicantEmail,
    "[PPID BDK Bandung] Tanda Terima Pengajuan Keberatan - " + ticketNumber,
    "Yth. " + String(payload.nama_pemohon).trim() + ",\n\n" +
    "Pengajuan keberatan Anda telah tercatat dengan nomor tiket: " + ticketNumber + " pada " + nowStr + ".\n" +
    "Atasan PPID akan menindaklanjuti sesuai ketentuan UU No. 14 Tahun 2008 (maksimal 30 hari kerja). Pantau status melalui:\n" +
    statusLink + "\n\nHormat kami,\nPPID Pelaksana BDK Bandung"
  );

  if (MailApp.getRemainingDailyQuota() > 1) {
    safeSendEmail_(
      GAS_CONFIG.ADMIN_EMAIL,
      "[Admin PPID] Pengajuan Keberatan Baru - " + ticketNumber,
      "Pengajuan keberatan baru tercatat.\nNomor Tiket: " + ticketNumber + "\nPemohon: " + String(payload.nama_pemohon).trim()
    );
  }

  return {
    ok: true,
    ticketNumber: ticketNumber,
    submittedAt: nowStr,
    emailSent: emailSent
  };
}

function handleSubmitFeedback_(payload) {
  var ticketUpper = String(payload.nomor_tiket || "").trim().toUpperCase();
  if (!/^(PPID|KEB)-\d{4}-\d{4,6}$/i.test(ticketUpper)) {
    return { ok: false, error: "Format nomor tiket tidak valid." };
  }

  var email = String(payload.email || "").trim();
  if (!isValidSingleEmail_(email)) {
    return { ok: false, error: "Format alamat email tidak valid." };
  }

  var sOverall = Number(payload.skor_keseluruhan);
  var sSpeed = Number(payload.skor_kecepatan);
  var sEase = Number(payload.skor_kemudahan);
  var scoresValid =
    !isNaN(sOverall) && Math.floor(sOverall) === sOverall && sOverall >= 1 && sOverall <= 5 &&
    !isNaN(sSpeed) && Math.floor(sSpeed) === sSpeed && sSpeed >= 1 && sSpeed <= 5 &&
    !isNaN(sEase) && Math.floor(sEase) === sEase && sEase >= 1 && sEase <= 5;
  if (!scoresValid) {
    return { ok: false, error: "Seluruh skor penilaian wajib bernilai bulat antara 1 sampai 5." };
  }

  var matchVal = String(payload.informasi_sesuai || "").trim();
  if (GAS_CONFIG.FEEDBACK_MATCH_OPTIONS.indexOf(matchVal) === -1) {
    return { ok: false, error: "Pilihan kesesuaian informasi tidak valid." };
  }

  var suggestion = String(payload.saran_masukan || "").trim();
  if (suggestion.length > 1000) {
    return { ok: false, error: "Saran atau masukan maksimal 1000 karakter." };
  }

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) {
    return { ok: false, error: "Antrean sistem sedang sibuk, silakan kirim ulang beberapa detik lagi." };
  }

  var nowStr = "";
  try {
    var rateInfo = checkRateLimitAllowed_(email, "fb");
    if (!rateInfo.allowed) {
      return { ok: false, error: "Batas pengiriman feedback per jam tercapai. Silakan coba lagi nanti." };
    }

    var ss = getSpreadsheet_();
    var tz = ss.getSpreadsheetTimeZone();
    var rec = findTicketRecord_(ss, ticketUpper);
    if (!rec || rec.email.toLowerCase() !== email.toLowerCase()) {
      return { ok: false, error: "Nomor tiket atau alamat email tidak sesuai dengan data pendaftaran." };
    }
    if (!isTerminalStatus_(rec.status)) {
      return { ok: false, error: "Feedback layanan hanya dapat diisi setelah status tiket Selesai atau Ditolak." };
    }
    if (hasSubmittedFeedback_(ss, ticketUpper)) {
      return { ok: false, error: "Feedback untuk nomor tiket ini sudah pernah dikirim sebelumnya." };
    }

    var fSheet = ss.getSheetByName("Feedback");
    if (!fSheet) {
      ensureFeedbackTab_(ss);
      fSheet = ss.getSheetByName("Feedback");
    }

    nowStr = Utilities.formatDate(new Date(), tz, "yyyy-MM-dd HH:mm:ss");
    appendRowByHeaders_(fSheet, {
      Timestamp: nowStr,
      Nomor_Tiket: ticketUpper,
      Jenis_Layanan: rec.isKeb ? "Keberatan" : "Permohonan",
      Email_Verifikasi: sanitizeSheetText_(email.toLowerCase()),
      Skor_Keseluruhan: sOverall,
      Skor_Kecepatan: sSpeed,
      Skor_Kemudahan: sEase,
      Informasi_Sesuai: matchVal,
      Saran_Masukan: sanitizeSheetText_(suggestion),
      Status_Tiket_Saat_Feedback: rec.status
    }, FEEDBACK_HEADERS_);

    bumpRateLimit_(rateInfo);
    CacheService.getScriptCache().remove(GAS_CONFIG.CACHE_KEY_BOOTSTRAP);
  } finally {
    lock.releaseLock();
  }

  return {
    ok: true,
    ticketNumber: ticketUpper,
    submittedAt: nowStr
  };
}

function compactGhostCheckboxRows_(sheet, keyColIdx) {
  var lastRow = sheet.getLastRow();
  var lastCol = sheet.getLastColumn();
  if (lastRow <= 1 || lastCol < 1) return 0;
  var vals = sheet.getRange(2, 1, lastRow - 1, lastCol).getValues();
  var realRows = [];
  var hasGhostRow = false;
  for (var i = 0; i < vals.length; i++) {
    var keyVal = String(vals[i][keyColIdx - 1] || "").trim();
    if (keyVal !== "") {
      realRows.push(vals[i]);
    } else {
      hasGhostRow = true;
    }
  }
  if (hasGhostRow) {
    var fullBody = sheet.getRange(2, 1, lastRow - 1, lastCol);
    if (typeof fullBody.clearDataValidations === "function") fullBody.clearDataValidations();
    if (typeof fullBody.clearContent === "function") fullBody.clearContent();
    if (realRows.length > 0) {
      sheet.getRange(2, 1, realRows.length, lastCol).setValues(realRows);
    }
  }
  return realRows.length;
}

function ensureSheetTab_(ss, name, headers, statusAllowedList) {
  var sheet = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
  } else {
    var existingMap = getHeaderMap_(sheet);
    var lastCol = sheet.getLastColumn();
    for (var i = 0; i < headers.length; i++) {
      if (!existingMap[headers[i]]) {
        lastCol++;
        sheet.getRange(1, lastCol).setValue(headers[i]);
        sheet.getRange(1, lastCol).setFontWeight("bold");
      }
    }
  }

  var finalMap = getHeaderMap_(sheet);
  var keyColIdx = finalMap.Nomor_Tiket || finalMap.Nomor_Tiket_Keberatan || 2;
  var realCount = compactGhostCheckboxRows_(sheet, keyColIdx);

  if (realCount > 0) {
    var statusColIdx = finalMap.Status;
    var checkboxColIdx = finalMap.Kirim_Email_Status;
    if (statusColIdx) {
      var statusRule = SpreadsheetApp.newDataValidation()
        .requireValueInList(statusAllowedList || GAS_CONFIG.ALLOWED_STATUSES, true)
        .setAllowInvalid(false)
        .build();
      sheet.getRange(2, statusColIdx, realCount, 1).setDataValidation(statusRule);
    }
    if (checkboxColIdx) {
      var checkboxRule = SpreadsheetApp.newDataValidation()
        .requireCheckbox()
        .setAllowInvalid(false)
        .build();
      sheet.getRange(2, checkboxColIdx, realCount, 1).setDataValidation(checkboxRule);
    }
  }
}

function ensureFeedbackTab_(ss) {
  var sheet = ss.getSheetByName("Feedback") || ss.insertSheet("Feedback");
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, FEEDBACK_HEADERS_.length).setValues([FEEDBACK_HEADERS_]);
    sheet.getRange(1, 1, 1, FEEDBACK_HEADERS_.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
}

function ensurePengaturanTab_(ss) {
  var sheet = ss.getSheetByName("Pengaturan_Portal") || ss.insertSheet("Pengaturan_Portal");
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, PENGATURAN_HEADERS_.length).setValues([PENGATURAN_HEADERS_]);
    sheet.getRange(1, 1, 1, PENGATURAN_HEADERS_.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  var existingKeys = {};
  if (sheet.getLastRow() > 1) {
    var vals = sheet.getDataRange().getValues();
    for (var i = 1; i < vals.length; i++) {
      var k = String(vals[i][0] || "").trim();
      if (k) existingKeys[k] = true;
    }
  }
  for (var d = 0; d < PENGATURAN_DEFAULTS_.length; d++) {
    var defRow = PENGATURAN_DEFAULTS_[d];
    if (!existingKeys[defRow[0]]) {
      sheet.appendRow(defRow);
    }
  }
}

function ensurePejabatTab_(ss) {
  var sheet = ss.getSheetByName("Pejabat_PPID") || ss.insertSheet("Pejabat_PPID");
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, PEJABAT_HEADERS_.length).setValues([PEJABAT_HEADERS_]);
    sheet.getRange(1, 1, 1, PEJABAT_HEADERS_.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  if (sheet.getLastRow() <= 1) {
    for (var i = 0; i < PEJABAT_DEFAULTS_.length; i++) {
      sheet.appendRow(PEJABAT_DEFAULTS_[i]);
    }
  }
  var hMap = getHeaderMap_(sheet);
  var activeCol = hMap.Aktif || 6;
  var realPejabatCount = compactGhostCheckboxRows_(sheet, hMap.Jabatan_PPID || 2);
  if (realPejabatCount > 0) {
    var checkboxRule = SpreadsheetApp.newDataValidation()
      .requireCheckbox()
      .setAllowInvalid(false)
      .build();
    sheet.getRange(2, activeCol, realPejabatCount, 1).setDataValidation(checkboxRule);
  }
}

function ensureBeritaTab_(ss) {
  var sheet = ss.getSheetByName("Berita_Portal") || ss.insertSheet("Berita_Portal");
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, BERITA_HEADERS_.length).setValues([BERITA_HEADERS_]);
    sheet.getRange(1, 1, 1, BERITA_HEADERS_.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  var hMap = getHeaderMap_(sheet);
  var activeCol = hMap.Aktif || 7;
  var realBeritaCount = compactGhostCheckboxRows_(sheet, hMap.Judul || 3);
  if (realBeritaCount > 0) {
    var checkboxRule = SpreadsheetApp.newDataValidation()
      .requireCheckbox()
      .setAllowInvalid(false)
      .build();
    sheet.getRange(2, activeCol, realBeritaCount, 1).setDataValidation(checkboxRule);
  }
}

/**
 * Jalankan fungsi ini 1 kali dari editor Apps Script untuk membuat/memperbarui header kolom
 * pada tab Permohonan, Keberatan, Feedback, Pengaturan_Portal, Pejabat_PPID, Berita_Portal, validasi dropdown/checkbox, dan trigger handleSheetEdit.
 */
function setupDatabase() {
  var ss = getSpreadsheet_();
  ensureSheetTab_(ss, "Permohonan", PERMOHONAN_HEADERS_, GAS_CONFIG.PERMOHONAN_STATUSES);
  ensureSheetTab_(ss, "Keberatan", KEBERATAN_HEADERS_, GAS_CONFIG.KEBERATAN_STATUSES);
  ensureFeedbackTab_(ss);
  ensurePengaturanTab_(ss);
  ensurePejabatTab_(ss);
  ensureBeritaTab_(ss);

  var triggers = ScriptApp.getProjectTriggers();
  var exists = false;
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === "handleSheetEdit") {
      exists = true;
      break;
    }
  }
  if (!exists) {
    ScriptApp.newTrigger("handleSheetEdit")
      .forSpreadsheet(ss)
      .onEdit()
      .create();
  }
  return "Setup selesai: tab Permohonan, Keberatan, Feedback, Pengaturan_Portal, Pejabat_PPID, Berita_Portal, dan trigger handleSheetEdit aktif.";
}

function findOrCreateSubfolder_(parentFolder, name) {
  var iter = parentFolder.getFoldersByName(name);
  while (iter.hasNext()) {
    var existing = iter.next();
    if (typeof existing.isTrashed !== "function" || !existing.isTrashed()) {
      return existing;
    }
  }
  return parentFolder.createFolder(name);
}

/**
 * Helper opsional 1-klik: membentuk struktur folder 2 jalur Drive dan Spreadsheet Database
 * di dalam GAS_CONFIG.ROOT_FOLDER_ID (sementara: 197if6zg0AQswY7bZEhXQVUgYtA94Vs5p).
 */
function setupWorkspaceFolders() {
  if (!isConfiguredId_(GAS_CONFIG.ROOT_FOLDER_ID)) {
    throw new Error("ROOT_FOLDER_ID belum dikonfigurasi.");
  }
  var root = DriveApp.getFolderById(GAS_CONFIG.ROOT_FOLDER_ID);
  var publicRoot = findOrCreateSubfolder_(root, "PPID_BDK_Bandung_Publik");
  var publicSharingWarning = "";
  try {
    if (typeof publicRoot.setSharing === "function" && DriveApp.Access && DriveApp.Permission) {
      publicRoot.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    }
  } catch (shareErr) {
    publicSharingWarning = "Peringatan: gagal menyetel akses publik otomatis pada PPID_BDK_Bandung_Publik (" + (shareErr && shareErr.message ? shareErr.message : "kebijakan organisasi") + "). Setel manual ke Anyone with the link = Viewer.";
    if (typeof console !== "undefined" && console.warn) console.warn(publicSharingWarning);
  }
  var internalRoot = findOrCreateSubfolder_(root, "PPID_BDK_Bandung_Internal_Tim");

  var publicAssetsFolderId = findOrCreateSubfolder_(publicRoot, "00_Aset_Gambar_Portal").getId();
  var publicSpec = [
    ["profil", "01_Profil_dan_SK_PPID"],
    ["dip", "02_Daftar_Informasi_DIP_DIK"],
    ["berkala", "03_Informasi_Berkala"],
    ["sertaMerta", "04_Informasi_Serta_Merta"],
    ["setiapSaat", "05_Informasi_Setiap_Saat"],
    ["standar", "06_Standar_Layanan_dan_SOP"],
    ["laporan", "07_Laporan_Layanan_PPID"]
  ];
  var publicFolders = {};
  for (var i = 0; i < publicSpec.length; i++) {
    publicFolders[publicSpec[i][0]] = findOrCreateSubfolder_(publicRoot, publicSpec[i][1]).getId();
  }

  var privateFolders = {
    lampiranPermohonan: findOrCreateSubfolder_(internalRoot, "Lampiran_Permohonan").getId(),
    lampiranKeberatan: findOrCreateSubfolder_(internalRoot, "Lampiran_Keberatan").getId(),
    jawabanPrivate: findOrCreateSubfolder_(internalRoot, "Jawaban_Permohonan_Private").getId()
  };

  var dbName = "PPID_BDK_Bandung_Database";
  var spreadsheetId = "";
  if (typeof internalRoot.getFilesByName === "function") {
    var existingDb = internalRoot.getFilesByName(dbName);
    while (existingDb.hasNext()) {
      var candidate = existingDb.next();
      if (typeof candidate.isTrashed !== "function" || !candidate.isTrashed()) {
        spreadsheetId = candidate.getId();
        break;
      }
    }
  }
  if (!spreadsheetId) {
    var createdSs = SpreadsheetApp.create(dbName);
    spreadsheetId = createdSs.getId();
    try {
      var dbFile = DriveApp.getFileById(spreadsheetId);
      if (typeof dbFile.moveTo === "function") dbFile.moveTo(internalRoot);
    } catch (ignoreMoveErr) {}
  }

  var summary = {
    rootFolderId: GAS_CONFIG.ROOT_FOLDER_ID,
    publicRootId: publicRoot.getId(),
    publicAssetsFolderId: publicAssetsFolderId,
    internalRootId: internalRoot.getId(),
    publicFolders: publicFolders,
    privateFolders: privateFolders,
    spreadsheetId: spreadsheetId,
    publicSharingWarning: publicSharingWarning
  };
  if (typeof console !== "undefined" && console.log) {
    console.log("Salin ID berikut ke GAS_CONFIG:", JSON.stringify(summary, null, 2));
  }
  return summary;
}

function getSheetColumnSpec_(sheet) {
  var sheetName = sheet.getName();
  var hMap = getHeaderMap_(sheet);
  if (sheetName === "Permohonan") {
    return {
      isKeb: false,
      label: "Permohonan Informasi",
      ticket: hMap.Nomor_Tiket || 2,
      name: hMap.Nama_Lengkap || 4,
      email: hMap.Email || 9,
      status: hMap.Status || 16,
      note: hMap.Keterangan_Status || 17,
      updatedAt: hMap.Updated_At || 18,
      sendFlag: hMap.Kirim_Email_Status || 19,
      lastNotif: hMap.Notifikasi_Terakhir || 20,
      answerLink: hMap.Link_Jawaban_Resmi || 21
    };
  }
  if (sheetName === "Keberatan") {
    return {
      isKeb: true,
      label: "Pengajuan Keberatan",
      ticket: hMap.Nomor_Tiket_Keberatan || 2,
      name: hMap.Nama_Pemohon || 4,
      email: hMap.Email || 5,
      status: hMap.Status || 10,
      note: hMap.Keterangan_Status || 11,
      updatedAt: hMap.Updated_At || 12,
      sendFlag: hMap.Kirim_Email_Status || 13,
      lastNotif: hMap.Notifikasi_Terakhir || 14,
      answerLink: hMap.Link_Tanggapan_Resmi || 15
    };
  }
  return null;
}

function processNotificationRow_(sheet, row, cols, nowStr) {
  var flagCell = sheet.getRange(row, cols.sendFlag);
  var flagVal = flagCell.getValue();
  var isChecked = flagVal === true || String(flagVal).toUpperCase() === "TRUE";
  if (!isChecked) return;

  var maxCol = Math.max(sheet.getLastColumn(), cols.lastNotif, cols.answerLink);
  var rowVals = sheet.getRange(row, 1, 1, maxCol).getValues()[0];
  var ticket = String(rowVals[cols.ticket - 1] || "").trim();
  var name = String(rowVals[cols.name - 1] || "").trim();
  var email = String(rowVals[cols.email - 1] || "").trim();
  var status = String(rowVals[cols.status - 1] || "Diproses").trim();
  var note = String(rowVals[cols.note - 1] || "-").trim();
  var answerLink = String(rowVals[cols.answerLink - 1] || "").trim();

  if (!ticket || !isValidSingleEmail_(email)) {
    flagCell.setValue(false);
    sheet.getRange(row, cols.lastNotif).setValue("Gagal: Email tidak valid atau nomor tiket kosong");
    return;
  }

  var attachments = [];
  var answerInfoLines = "";
  var statusLower = status.toLowerCase();

  if (isTerminalStatus_(status) && answerLink) {
    if (isDriveFolderUrl_(answerLink)) {
      flagCell.setValue(false);
      sheet.getRange(row, cols.lastNotif).setValue(
        "Gagal: Tautan adalah folder Drive, bukan file spesifik. Tempel link file PDF jawaban dari Jawaban_Permohonan_Private."
      );
      return;
    }

    var driveId = extractDriveFileId_(answerLink);
    if (driveId) {
      try {
        var answerFile = DriveApp.getFileById(driveId);
        var fileSize = Number(answerFile.getSize() || 0);
        if (fileSize > GAS_CONFIG.MAX_EMAIL_ATTACHMENT_BYTES) {
          flagCell.setValue(false);
          sheet.getRange(row, cols.lastNotif).setValue(
            "Gagal: File jawaban melebihi batas lampiran email 15 MB. Kompres PDF terlebih dahulu (izin Drive tidak diubah)."
          );
          return;
        }
        var answerMime = String(typeof answerFile.getMimeType === "function" ? answerFile.getMimeType() : "");
        var isGoogleNative = answerMime.indexOf("application/vnd.google-apps.") === 0;
        var blob = (isGoogleNative && typeof answerFile.getAs === "function")
          ? answerFile.getAs("application/pdf")
          : answerFile.getBlob();
        var blobBytesLen = (blob && typeof blob.getBytes === "function") ? Number(blob.getBytes().length || 0) : 0;
        if (blobBytesLen > GAS_CONFIG.MAX_EMAIL_ATTACHMENT_BYTES) {
          flagCell.setValue(false);
          sheet.getRange(row, cols.lastNotif).setValue(
            "Gagal: File jawaban melebihi batas lampiran email 15 MB. Kompres PDF terlebih dahulu (izin Drive tidak diubah)."
          );
          return;
        }
        attachments.push(blob);
        answerInfoLines = "\n- Dokumen Jawaban Resmi: Terlampir langsung pada email ini (" + answerFile.getName() + ").";
      } catch (driveErr) {
        flagCell.setValue(false);
        sheet.getRange(row, cols.lastNotif).setValue(
          "Gagal: Tidak dapat membaca file jawaban Drive. Pastikan File ID benar dan dapat diakses akun script."
        );
        return;
      }
    } else {
      answerInfoLines = "\n- Tautan / Keterangan Jawaban Resmi: " + answerLink;
    }
  }

  var portalUrl = getPortalUrl_();
  var encodedTicket = encodeURIComponent(ticket);
  var extraActionText = "";

  if (statusLower === "perlu perbaikan") {
    extraActionText =
      "\n\nTindak Lanjut Perbaikan Berkas:\n" +
      "Mohon lengkapi berkas sesuai catatan petugas di atas dengan membalas email ke " +
      GAS_CONFIG.ADMIN_EMAIL + " sambil mencantumkan Nomor Tiket " + ticket + " pada subjek email.";
  } else if (isTerminalStatus_(status)) {
    extraActionText =
      "\n\nMohon bantu kami meningkatkan mutu layanan dengan mengisi Feedback Layanan (1 menit):\n" +
      portalUrl + "#permohonan/feedback?tiket=" + encodedTicket;
    if (!cols.isKeb) {
      extraActionText +=
        "\n\nApabila Anda merasa tidak puas dengan tanggapan ini, Anda berhak mengajukan keberatan tertulis (maksimal 30 hari kerja) melalui:\n" +
        portalUrl + "#permohonan/keberatan?tiket=" + encodedTicket;
    } else {
      extraActionText +=
        "\n\nSesuai UU No. 14 Tahun 2008, apabila Anda masih belum puas atas tanggapan Atasan PPID, Anda dapat mengajukan permohonan penyelesaian sengketa informasi ke Komisi Informasi dalam waktu paling lambat 14 hari kerja.";
    }
  }

  var sendRes = safeSendEmailResult_(
    email,
    "[PPID BDK Bandung] Pembaruan Status " + cols.label + " - " + ticket,
    "Yth. " + (name || "Pemohon") + ",\n\n" +
    "Status " + cols.label + " Anda telah diperbarui dengan rincian berikut:\n" +
    "- Nomor Tiket: " + ticket + "\n" +
    "- Status Terkini: " + status + "\n" +
    "- Catatan Petugas: " + note + answerInfoLines + "\n" +
    "- Waktu Pembaruan: " + nowStr +
    extraActionText + "\n\n" +
    "Pantau status tiket Anda melalui portal PPID BDK Bandung:\n" +
    portalUrl + "#permohonan/status?tiket=" + encodedTicket + "\n\n" +
    "Hormat kami,\nPPID Pelaksana BDK Bandung",
    attachments
  );

  sheet.getRange(row, cols.updatedAt).setValue(nowStr);
  flagCell.setValue(false);
  sheet.getRange(row, cols.lastNotif).setValue(
    sendRes.sent ? "Terkirim (" + nowStr + ")" : "Gagal: " + sendRes.error + " (" + nowStr + ")"
  );
  CacheService.getScriptCache().remove(GAS_CONFIG.CACHE_KEY_BOOTSTRAP);
}

/**
 * Installable trigger saat petugas mengedit Google Sheets.
 * Mengubah Status/Keterangan_Status/Link_Jawaban_Resmi hanya memperbarui Updated_At & membersihkan cache.
 * Email baru dikirim setelah petugas mencentang checkbox Kirim_Email_Status.
 */
function handleSheetEdit(e) {
  if (!e || !e.range) return;
  var range = e.range;
  var sheet = range.getSheet();
  var sheetName = sheet && typeof sheet.getName === "function" ? sheet.getName() : "";

  if (sheetName === "Pengaturan_Portal" || sheetName === "Pejabat_PPID" || sheetName === "Berita_Portal") {
    var cmsCache = CacheService.getScriptCache();
    cmsCache.remove(GAS_CONFIG.CACHE_KEY_BOOTSTRAP);
    cmsCache.remove(GAS_CONFIG.NEWS_CACHE_KEY);
    return;
  }

  var numCols = typeof range.getNumColumns === "function" ? range.getNumColumns() : 1;
  var numRows = typeof range.getNumRows === "function" ? range.getNumRows() : 1;
  if (numCols > 1) return;

  var startRow = range.getRow();
  var editedCol = range.getColumn();
  var cols = getSheetColumnSpec_(sheet);
  if (!cols) return;

  var isMetaEdit = editedCol === cols.status || editedCol === cols.note || editedCol === cols.answerLink;
  if (!isMetaEdit && editedCol !== cols.sendFlag) {
    return;
  }

  var ss = getSpreadsheet_();
  var tz = ss.getSpreadsheetTimeZone();
  var nowStr = Utilities.formatDate(new Date(), tz, "yyyy-MM-dd HH:mm:ss");

  if (isMetaEdit) {
    var updatedAny = false;
    for (var r = 0; r < numRows; r++) {
      var targetRow = startRow + r;
      if (targetRow <= 1) continue;
      var ticketVal = String(sheet.getRange(targetRow, cols.ticket).getValue() || "").trim();
      if (!ticketVal) continue;
      sheet.getRange(targetRow, cols.updatedAt).setValue(nowStr);
      updatedAny = true;
    }
    if (updatedAny) {
      CacheService.getScriptCache().remove(GAS_CONFIG.CACHE_KEY_BOOTSTRAP);
    }
    return;
  }

  if (editedCol === cols.sendFlag) {
    var lock = LockService.getScriptLock();
    if (!lock.tryLock(10000)) return;
    try {
      for (var nr = 0; nr < numRows; nr++) {
        var checkRow = startRow + nr;
        if (checkRow <= 1) continue;
        processNotificationRow_(sheet, checkRow, cols, nowStr);
      }
    } finally {
      lock.releaseLock();
    }
  }
}
