/**
 * Backend JSON API & HTML Host untuk Portal PPID Pelaksana BDK Bandung.
 * Menjalankan kontrak API standar agar frontend HTML/CSS/JS portabel ke server lain.
 */
var GAS_CONFIG = {
  SPREADSHEET_ID: "ISI_ID_SPREADSHEET_DATABASE",
  ADMIN_EMAIL: "bdkbdg82@gmail.com",
  PORTAL_PUBLIC_URL: "https://bdkbandung.github.io/ppid-bdkbandung/",
  PUBLIC_FOLDERS: {
    profil: "ISI_ID_FOLDER_01_PROFIL_SK",
    dip: "ISI_ID_FOLDER_02_DIP_DIK",
    berkala: "ISI_ID_FOLDER_03_BERKALA",
    sertaMerta: "ISI_ID_FOLDER_04_SERTA_MERTA",
    setiapSaat: "ISI_ID_FOLDER_05_SETIAP_SAAT",
    standar: "ISI_ID_FOLDER_06_STANDAR_SOP",
    laporan: "ISI_ID_FOLDER_07_LAPORAN"
  },
  PRIVATE_FOLDERS: {
    lampiranPermohonan: "ISI_ID_FOLDER_LAMPIRAN_PERMOHONAN",
    lampiranKeberatan: "ISI_ID_FOLDER_LAMPIRAN_KEBERATAN"
  },
  CACHE_KEY_BOOTSTRAP: "ppid_bootstrap_v1",
  CACHE_TTL_SECONDS: 120,
  MAX_CACHE_CHARS: 95000,
  MAX_FILE_BYTES: 2 * 1024 * 1024,
  RATE_LIMIT_MAX_PER_HOUR: 5,
  ALLOWED_STATUSES: ["Diterima", "Diproses", "Perlu Perpanjangan", "Selesai", "Ditolak"],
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
  "Notifikasi_Terakhir"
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
  "Notifikasi_Terakhir"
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
  if (cb && /^[A-Za-z_$][A-Za-z0-9_$.]{0,63}$/.test(cb)) {
    return ContentService.createTextOutput(cb + "(" + json + ");")
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json)
    .setMimeType(ContentService.MimeType.JSON);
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
      '<style>body{font-family:system-ui,-apple-system,sans-serif;background:#f8fafc;color:#0f172a;padding:32px 16px;line-height:1.6}.box{max-width:560px;margin:0 auto;background:#fff;border:1px solid #cbd5e1;border-top:4px solid #0d5c56;border-radius:10px;padding:24px}a.btn{display:inline-block;margin-top:12px;padding:10px 18px;background:#0d5c56;color:#fff;text-decoration:none;border-radius:6px;font-weight:600}</style>' +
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
        timestamp: new Date().toISOString()
      }, cb);
    }

    if (action === "bootstrap") {
      var forceRefresh = String(params.refresh || "") === "1";
      return jsonResponse_(buildBootstrapPayload_(forceRefresh), cb);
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

function listDriveFolderFiles_(folderId) {
  if (!isConfiguredId_(folderId)) return [];
  var folder = DriveApp.getFolderById(folderId);
  var iter = folder.getFiles();
  var items = [];
  while (iter.hasNext()) {
    var file = iter.next();
    if (file.isTrashed()) continue;
    var id = file.getId();
    items.push({
      id: id,
      name: file.getName(),
      mimeType: file.getMimeType(),
      sizeBytes: file.getSize(),
      updatedAt: file.getLastUpdated().toISOString(),
      viewUrl: "https://drive.google.com/file/d/" + id + "/view",
      downloadUrl: "https://drive.google.com/uc?export=download&id=" + id
    });
  }
  items.sort(function (a, b) {
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });
  return items;
}

function computeStats_() {
  var stats = { totalPermohonan: 0, prosesPermohonan: 0, selesaiPermohonan: 0, totalKeberatan: 0 };
  if (!isConfiguredId_(GAS_CONFIG.SPREADSHEET_ID)) return stats;

  var ss = getSpreadsheet_();
  var pSheet = ss.getSheetByName("Permohonan");
  if (pSheet && pSheet.getLastRow() > 1) {
    var pRows = pSheet.getDataRange().getValues();
    for (var i = 1; i < pRows.length; i++) {
      if (!String(pRows[i][1] || "").trim()) continue;
      stats.totalPermohonan++;
      var st = String(pRows[i][15] || "").toLowerCase();
      if (st === "selesai") stats.selesaiPermohonan++;
      else if (st !== "ditolak") stats.prosesPermohonan++;
    }
  }

  var kSheet = ss.getSheetByName("Keberatan");
  if (kSheet && kSheet.getLastRow() > 1) {
    var kRows = kSheet.getDataRange().getValues();
    for (var j = 1; j < kRows.length; j++) {
      if (String(kRows[j][1] || "").trim()) stats.totalKeberatan++;
    }
  }
  return stats;
}

function buildBootstrapPayload_(forceRefresh) {
  var cache = CacheService.getScriptCache();
  if (!forceRefresh) {
    var cached = cache.get(GAS_CONFIG.CACHE_KEY_BOOTSTRAP);
    if (cached) {
      return JSON.parse(cached);
    }
  }

  var folders = {};
  var keys = Object.keys(GAS_CONFIG.PUBLIC_FOLDERS);
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i];
    folders[k] = listDriveFolderFiles_(GAS_CONFIG.PUBLIC_FOLDERS[k]);
  }

  var result = {
    ok: true,
    generatedAt: new Date().toISOString(),
    folders: folders,
    stats: computeStats_()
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

function lookupSanitizedTicket_(ticket) {
  if (!/^(PPID|KEB)-\d{4}-\d{4,6}$/i.test(ticket)) {
    return { ok: false, error: "Format nomor tiket tidak valid." };
  }

  var ss = getSpreadsheet_();
  var tz = ss.getSpreadsheetTimeZone();
  var isKeb = ticket.indexOf("KEB-") === 0;
  var sheet = ss.getSheetByName(isKeb ? "Keberatan" : "Permohonan");
  if (!sheet || sheet.getLastRow() <= 1) {
    return { ok: true, found: false };
  }

  var rows = sheet.getDataRange().getValues();
  for (var i = rows.length - 1; i >= 1; i--) {
    var row = rows[i];
    if (String(row[1] || "").trim().toUpperCase() === ticket) {
      var submittedFmt = formatSheetTimestamp_(row[0], tz);
      var updatedRaw = isKeb ? row[11] : row[17];
      var updatedFmt = updatedRaw ? formatSheetTimestamp_(updatedRaw, tz) : submittedFmt;
      return {
        ok: true,
        found: true,
        ticket: {
          ticketNumber: String(row[1]),
          type: isKeb ? "Pengajuan Keberatan" : "Permohonan Informasi",
          submittedAt: submittedFmt,
          status: String(isKeb ? row[9] : row[15]) || "Diterima",
          statusNote: String(isKeb ? row[10] : row[16]) || "Menunggu tindak lanjut petugas PPID",
          updatedAt: updatedFmt
        }
      };
    }
  }
  return { ok: true, found: false };
}

function checkRateLimitAllowed_(email) {
  var key = "ppid_rl_" + String(email || "").trim().toLowerCase().replace(/[^a-z0-9@._-]/g, "");
  if (!key || key === "ppid_rl_") return { allowed: true, key: "", current: 0 };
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
    // %PDF-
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
    var values = sheet.getRange(2, 2, lastRow - 1, 1).getValues();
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

function safeSendEmail_(to, subject, body) {
  var recipient = String(to || "").trim();
  if (!isValidSingleEmail_(recipient) || MailApp.getRemainingDailyQuota() <= 0) return false;
  try {
    MailApp.sendEmail({ to: recipient, subject: subject, body: body });
    return true;
  } catch (err) {
    return false;
  }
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

    sheet.appendRow([
      nowStr,
      ticketNumber,
      cat,
      sanitizeSheetText_(payload.nama_lengkap),
      sanitizeSheetText_(payload.nama_organisasi || ""),
      sanitizeSheetText_(payload.pekerjaan),
      sanitizeSheetLiteralText_(payload.no_identitas),
      sanitizeSheetText_(payload.alamat),
      sanitizeSheetText_(applicantEmail),
      sanitizeSheetLiteralText_(payload.no_hp),
      sanitizeSheetText_(payload.rincian_informasi),
      sanitizeSheetText_(payload.tujuan_penggunaan),
      sanitizeSheetText_(payload.cara_memperoleh),
      sanitizeSheetText_(payload.cara_salinan),
      folderUrl,
      "Diterima",
      "Permohonan diterima dan menunggu verifikasi petugas PPID",
      nowStr,
      false,
      ""
    ]);

    bumpRateLimit_(rateInfo);
    CacheService.getScriptCache().remove(GAS_CONFIG.CACHE_KEY_BOOTSTRAP);
  } finally {
    lock.releaseLock();
  }

  var statusLink = getPortalUrl_() + "#permohonan/status";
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

    sheet.appendRow([
      nowStr,
      ticketNumber,
      sanitizeSheetText_(String(payload.nomor_tiket_permohonan || "").trim().toUpperCase()),
      sanitizeSheetText_(payload.nama_pemohon),
      sanitizeSheetText_(applicantEmail),
      sanitizeSheetLiteralText_(payload.no_hp),
      sanitizeSheetText_(payload.alasan_keberatan),
      sanitizeSheetText_(payload.uraian_keberatan),
      folderUrl,
      "Diterima",
      "Pengajuan keberatan diterima untuk ditindaklanjuti Atasan PPID",
      nowStr,
      false,
      ""
    ]);

    bumpRateLimit_(rateInfo);
    CacheService.getScriptCache().remove(GAS_CONFIG.CACHE_KEY_BOOTSTRAP);
  } finally {
    lock.releaseLock();
  }

  var statusLink = getPortalUrl_() + "#permohonan/status";
  var emailSent = safeSendEmail_(
    applicantEmail,
    "[PPID BDK Bandung] Tanda Terima Pengajuan Keberatan - " + ticketNumber,
    "Yth. " + String(payload.nama_pemohon).trim() + ",\n\n" +
    "Pengajuan keberatan Anda telah tercatat dengan nomor tiket: " + ticketNumber + " pada " + nowStr + ".\n" +
    "Atasan PPID akan menindaklanjuti sesuai ketentuan UU No. 14 Tahun 2008. Pantau status melalui:\n" +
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

function ensureSheetTab_(ss, name, headers, statusColIdx, checkboxColIdx) {
  var sheet = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  var statusRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(GAS_CONFIG.ALLOWED_STATUSES, true)
    .setAllowInvalid(false)
    .build();
  var checkboxRule = SpreadsheetApp.newDataValidation()
    .requireCheckbox()
    .setAllowInvalid(false)
    .build();
  sheet.getRange(2, statusColIdx, 500, 1).setDataValidation(statusRule);
  sheet.getRange(2, checkboxColIdx, 500, 1).setDataValidation(checkboxRule);
}

/**
 * Jalankan fungsi ini 1 kali dari editor Apps Script untuk membuat header kolom,
 * dropdown Status, checkbox Kirim_Email_Status, dan trigger otomatis handleSheetEdit.
 */
function setupDatabase() {
  var ss = getSpreadsheet_();
  ensureSheetTab_(ss, "Permohonan", PERMOHONAN_HEADERS_, 16, 19);
  ensureSheetTab_(ss, "Keberatan", KEBERATAN_HEADERS_, 10, 13);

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
  return "Setup selesai: tab Permohonan, tab Keberatan, dan trigger handleSheetEdit aktif.";
}

function processNotificationRow_(sheet, row, cols, nowStr) {
  var flagCell = sheet.getRange(row, cols.sendFlag);
  var flagVal = flagCell.getValue();
  var isChecked = flagVal === true || String(flagVal).toUpperCase() === "TRUE";
  if (!isChecked) return;

  var rowVals = sheet.getRange(row, 1, 1, cols.lastNotif).getValues()[0];
  var ticket = String(rowVals[cols.ticket - 1] || "").trim();
  var name = String(rowVals[cols.name - 1] || "").trim();
  var email = String(rowVals[cols.email - 1] || "").trim();
  var status = String(rowVals[cols.status - 1] || "Diproses").trim();
  var note = String(rowVals[cols.note - 1] || "-").trim();

  if (!ticket || !isValidSingleEmail_(email)) {
    flagCell.setValue(false);
    sheet.getRange(row, cols.lastNotif).setValue("Gagal: Email tidak valid atau nomor tiket kosong");
    return;
  }

  var sent = safeSendEmail_(
    email,
    "[PPID BDK Bandung] Pembaruan Status " + cols.label + " - " + ticket,
    "Yth. " + (name || "Pemohon") + ",\n\n" +
    "Status " + cols.label + " Anda telah diperbarui dengan rincian berikut:\n" +
    "- Nomor Tiket: " + ticket + "\n" +
    "- Status Terkini: " + status + "\n" +
    "- Catatan Petugas: " + note + "\n" +
    "- Waktu Pembaruan: " + nowStr + "\n\n" +
    "Anda juga dapat memeriksa status tiket melalui menu Cek Status Tiket pada portal PPID BDK Bandung:\n" +
    getPortalUrl_() + "#permohonan/status\n\n" +
    "Hormat kami,\nPPID Pelaksana BDK Bandung"
  );

  sheet.getRange(row, cols.updatedAt).setValue(nowStr);
  flagCell.setValue(false);
  sheet.getRange(row, cols.lastNotif).setValue(
    sent ? "Terkirim (" + nowStr + ")" : "Gagal / Kuota email harian habis (" + nowStr + ")"
  );
  CacheService.getScriptCache().remove(GAS_CONFIG.CACHE_KEY_BOOTSTRAP);
}

/**
 * Installable trigger saat petugas mengedit Google Sheets.
 * Mengubah Status/Keterangan_Status hanya memperbarui Updated_At & membersihkan cache.
 * Email baru dikirim setelah petugas mencentang checkbox Kirim_Email_Status.
 */
function handleSheetEdit(e) {
  if (!e || !e.range) return;
  var range = e.range;
  var numCols = typeof range.getNumColumns === "function" ? range.getNumColumns() : 1;
  var numRows = typeof range.getNumRows === "function" ? range.getNumRows() : 1;
  if (numCols > 1) return;

  var startRow = range.getRow();
  var editedCol = range.getColumn();
  var sheet = range.getSheet();
  var sheetName = sheet.getName();
  var cols = null;
  if (sheetName === "Permohonan") {
    cols = { ticket: 2, name: 4, email: 9, status: 16, note: 17, updatedAt: 18, sendFlag: 19, lastNotif: 20, label: "Permohonan Informasi" };
  } else if (sheetName === "Keberatan") {
    cols = { ticket: 2, name: 4, email: 5, status: 10, note: 11, updatedAt: 12, sendFlag: 13, lastNotif: 14, label: "Pengajuan Keberatan" };
  } else {
    return;
  }

  if (editedCol !== cols.status && editedCol !== cols.note && editedCol !== cols.sendFlag) {
    return;
  }

  var ss = getSpreadsheet_();
  var tz = ss.getSpreadsheetTimeZone();
  var nowStr = Utilities.formatDate(new Date(), tz, "yyyy-MM-dd HH:mm:ss");

  if (editedCol === cols.status || editedCol === cols.note) {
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
