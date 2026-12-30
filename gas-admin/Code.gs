/**
 * Backend Khusus Dashboard Pelaksana PPID Pelaksana BDK Bandung (Token-Protected JSON API).
 * Di-deploy sebagai project Apps Script terpisah di dalam PPID_BDK_Bandung_Internal_Tim.
 * Autentikasi menggunakan Username + Password yang disimpan sebagai salted SHA-256 hash
 * di PropertiesService (nol kredensial plaintext di kode maupun di GitHub), rate-limit lockout
 * 5x gagal (15 menit), dan Session Token acak 6 jam di CacheService.
 */
var ADMIN_CONFIG = {
  SPREADSHEET_ID: "1R0FKFfhnBGtZoN6kJCnagqRfJ_nGAoVgOTPsuFvRRD8",
  ADMIN_EMAIL: "bdkbdg82@gmail.com",
  SESSION_TTL_SECONDS: 21600,
  LOGIN_MAX_ATTEMPTS: 5,
  LOGIN_LOCKOUT_SECONDS: 900,
  PORTAL_PUBLIC_URL: "https://bdkbandung.github.io/ppid-bdkbandung/",
  PUBLIC_API_URL: "https://script.google.com/macros/s/AKfycbzz0Q_R597V7TYgEOqh9smKfrHGu1qzw2aF6oqvnuoNJhRe6hT-1VDVk3oT6zRS8SH3/exec",
  PUBLIC_ROOT_ID: "1mLTDwXVIa3gDhPjGKCczi71t3_MOZ0Xn",
  PUBLIC_ASSETS_FOLDER_ID: "111vEn4_dBUtEk00oTYTFtw0OYQfERhTs",
  JAWABAN_PRIVATE_FOLDER_ID: "1i6-ErFb7L4OCeFr9pcvbuExqjl7bhaQL",
  PUBLIC_FOLDERS: {
    profil: "10hjGWhKG7sBUUjGjxN9oGm6gtIhd8i5q",
    dip: "1tUkSmZ0khiwEhs5c_Aulr8Sp9h00-BIM",
    berkala: "13B9feAJdzZqmBzoqZHathBgn1uKIa6sa",
    sertaMerta: "1rts3pOrSUWYwfcnEyjrbry_2zrd9FA4z",
    setiapSaat: "1ycN8OH8aKhTso5B-2qvJX31c-17vtYT5",
    standar: "1jIvhcCNY-i5qN9hDE1kY2LOFukjEhmVU",
    laporan: "1qjZGeo12ip02xbWwxpi6IIT4bNawLO7w"
  },
  PUBLIC_FOLDER_LABELS: {
    profil: "01 - Profil & SK PPID",
    dip: "02 - Daftar Informasi (DIP & DIK)",
    berkala: "03 - Informasi Berkala",
    sertaMerta: "04 - Informasi Serta-Merta",
    setiapSaat: "05 - Informasi Setiap Saat",
    standar: "06 - Standar Layanan & SOP",
    laporan: "07 - Laporan Layanan PPID"
  },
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
  MAX_PDF_BYTES: 15 * 1024 * 1024,
  MAX_IMAGE_BYTES: 5 * 1024 * 1024
};

function escapeHtml_(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeSheetText_(val) {
  var raw = String(val === null || val === undefined ? "" : val);
  var s = raw.trim();
  if (!s) return "";
  if (/^[\s\t\r\n]*[=+\-@]|^[\t\r\n]/.test(raw)) {
    return "'" + s;
  }
  return s;
}

function formatTs_(val, tz) {
  if (!val) return "";
  if (val instanceof Date) {
    return Utilities.formatDate(val, tz || "Asia/Jakarta", "yyyy-MM-dd HH:mm:ss");
  }
  return String(val);
}

function isValidSingleEmail_(email) {
  var s = String(email || "").trim();
  if (!s || s.length > 254) return false;
  if (/[\s,;<>()[\]\\]/.test(s)) return false;
  return /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/.test(s);
}

function isDriveFolderUrl_(rawUrl) {
  return /drive\.google\.com\/drive\/(?:u\/\d+\/)?folders\//i.test(String(rawUrl || "").trim());
}

function extractDriveFileId_(rawUrl) {
  var s = String(rawUrl || "").trim();
  if (!s || !/^https?:\/\//i.test(s) || isDriveFolderUrl_(s)) return "";
  if (!/(drive|docs)\.google\.com/i.test(s)) return "";
  var mFile = s.match(/\/(?:file\/)?d\/([A-Za-z0-9_-]{4,})/);
  if (mFile && mFile[1]) return mFile[1];
  var mParam = s.match(/[?&]id=([A-Za-z0-9_-]{4,})/);
  if (mParam && mParam[1]) return mParam[1];
  return "";
}

function resolveDriveImageUrl_(rawUrl) {
  var s = String(rawUrl || "").trim();
  if (!s || !/^https?:\/\//i.test(s) || isDriveFolderUrl_(s)) return "";
  var fid = extractDriveFileId_(s);
  if (fid) return "https://drive.google.com/thumbnail?id=" + fid + "&sz=w1600";
  return s;
}

function stripDataUrlPrefix_(b64) {
  var s = String(b64 || "").trim();
  var idx = s.indexOf("base64,");
  return idx !== -1 ? s.slice(idx + 7) : s;
}

function getSpreadsheet_() {
  return SpreadsheetApp.openById(ADMIN_CONFIG.SPREADSHEET_ID);
}

function getHeaderMap_(sheet) {
  var map = {};
  if (!sheet || sheet.getLastRow() === 0) return map;
  var lastCol = sheet.getLastColumn();
  if (lastCol < 1) return map;
  var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  for (var i = 0; i < headers.length; i++) {
    var name = String(headers[i] || "").trim();
    if (name && !map[name]) map[name] = i + 1;
  }
  return map;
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

function isTerminalStatus_(statusStr) {
  var s = String(statusStr || "").trim().toLowerCase();
  return s === "selesai" || s === "ditolak";
}

function roundOneDecimal_(num) {
  return Math.round(num * 10) / 10;
}

function sha256Hex_(input) {
  var raw = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(input || ""), Utilities.Charset.UTF_8);
  var hex = "";
  for (var i = 0; i < raw.length; i++) {
    var b = raw[i];
    if (b < 0) b += 256;
    var h = b.toString(16);
    hex += h.length === 1 ? ("0" + h) : h;
  }
  return hex;
}

function constantTimeEqual_(a, b) {
  var sa = String(a || "");
  var sb = String(b || "");
  if (sa.length !== sb.length || sa.length === 0) return false;
  var diff = 0;
  for (var i = 0; i < sa.length; i++) {
    diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  }
  return diff === 0;
}

function jsonOut_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function getAdminProps_() {
  return PropertiesService.getScriptProperties();
}

function isAdminConfigured_() {
  var props = getAdminProps_();
  return Boolean(
    props.getProperty("ADMIN_SALT") &&
    props.getProperty("ADMIN_USER_HASH") &&
    props.getProperty("ADMIN_PASS_HASH")
  );
}

function setAdminCredentials(username, password) {
  var cleanUser = String(username || "").trim();
  var cleanPass = String(password || "");
  if (cleanUser.length < 3 || cleanUser.length > 64) {
    throw new Error("Username minimal 3 karakter dan maksimal 64 karakter.");
  }
  if (/\s/.test(cleanUser)) {
    throw new Error("Username tidak boleh mengandung spasi.");
  }
  if (cleanPass.length < 8 || cleanPass.length > 128) {
    throw new Error("Password minimal 8 karakter dan maksimal 128 karakter.");
  }
  var salt = Utilities.getUuid() + ":" + new Date().getTime();
  var userHash = sha256Hex_(salt + ":u:" + cleanUser.toLowerCase());
  var passHash = sha256Hex_(salt + ":p:" + cleanPass);
  var props = getAdminProps_();
  props.setProperties({
    ADMIN_SALT: salt,
    ADMIN_USER_HASH: userHash,
    ADMIN_PASS_HASH: passHash,
    ADMIN_DISPLAY_NAME: cleanUser
  });
  return { ok: true, username: cleanUser };
}

function createSessionToken_(displayName) {
  var token = Utilities.getUuid() + "-" + Utilities.getUuid();
  var tokenKey = "admin_sess_" + sha256Hex_(token);
  var cache = CacheService.getScriptCache();
  cache.put(tokenKey, String(displayName || "Admin PPID"), ADMIN_CONFIG.SESSION_TTL_SECONDS);
  return token;
}

function assertAdminToken_(token) {
  var raw = String(token || "").trim();
  if (!raw || raw.length < 20) {
    throw new Error("Sesi tidak valid atau telah berakhir. Silakan masuk kembali.");
  }
  var cache = CacheService.getScriptCache();
  var sessionUser = cache.get("admin_sess_" + sha256Hex_(raw));
  if (!sessionUser) {
    throw new Error("Sesi telah berakhir atau tidak sah. Silakan masuk kembali.");
  }
  return sessionUser;
}

function loginAdmin_(username, password) {
  if (!isAdminConfigured_()) {
    return { ok: false, error: "Akun admin belum diinisialisasi di server Apps Script." };
  }
  var cache = CacheService.getScriptCache();
  var lockedUntil = Number(cache.get("admin_login_locked_until") || 0);
  var nowMs = new Date().getTime();
  if (lockedUntil && nowMs < lockedUntil) {
    var waitMin = Math.max(1, Math.ceil((lockedUntil - nowMs) / 60000));
    return { ok: false, error: "Terlalu banyak percobaan gagal. Coba lagi dalam " + waitMin + " menit." };
  }

  var u = String(username || "").trim().toLowerCase();
  var p = String(password || "");
  if (!u || !p) {
    return { ok: false, error: "Username dan password wajib diisi." };
  }

  var props = getAdminProps_();
  var salt = props.getProperty("ADMIN_SALT") || "";
  var storedUserHash = props.getProperty("ADMIN_USER_HASH") || "";
  var storedPassHash = props.getProperty("ADMIN_PASS_HASH") || "";
  var displayName = props.getProperty("ADMIN_DISPLAY_NAME") || "Admin PPID";

  var userOk = constantTimeEqual_(sha256Hex_(salt + ":u:" + u), storedUserHash);
  var passOk = constantTimeEqual_(sha256Hex_(salt + ":p:" + p), storedPassHash);

  if (!userOk || !passOk) {
    var fails = Number(cache.get("admin_login_fail_count") || 0) + 1;
    if (fails >= ADMIN_CONFIG.LOGIN_MAX_ATTEMPTS) {
      cache.put("admin_login_locked_until", String(nowMs + ADMIN_CONFIG.LOGIN_LOCKOUT_SECONDS * 1000), ADMIN_CONFIG.LOGIN_LOCKOUT_SECONDS);
      cache.remove("admin_login_fail_count");
      return { ok: false, error: "Login dikunci selama 15 menit karena 5 kali percobaan gagal berturut-turut." };
    }
    cache.put("admin_login_fail_count", String(fails), ADMIN_CONFIG.LOGIN_LOCKOUT_SECONDS);
    return { ok: false, error: "Username atau password salah." };
  }

  cache.remove("admin_login_fail_count");
  cache.remove("admin_login_locked_until");
  var token = createSessionToken_(displayName);
  return {
    ok: true,
    token: token,
    username: displayName,
    expiresInSeconds: ADMIN_CONFIG.SESSION_TTL_SECONDS
  };
}

function logoutAdmin_(token) {
  var raw = String(token || "").trim();
  if (raw) {
    CacheService.getScriptCache().remove("admin_sess_" + sha256Hex_(raw));
  }
  return { ok: true };
}

function changeAdminCredentials_(token, payload) {
  assertAdminToken_(token);
  var req = payload || {};
  var currentPass = String(req.currentPassword || "");
  var newUser = String(req.newUsername || "").trim();
  var newPass = String(req.newPassword || "");

  var props = getAdminProps_();
  var salt = props.getProperty("ADMIN_SALT") || "";
  var storedPassHash = props.getProperty("ADMIN_PASS_HASH") || "";
  var currentDisplay = props.getProperty("ADMIN_DISPLAY_NAME") || "admin";

  if (!constantTimeEqual_(sha256Hex_(salt + ":p:" + currentPass), storedPassHash)) {
    return { ok: false, error: "Password saat ini tidak sesuai." };
  }
  var targetUser = newUser || currentDisplay;
  try {
    setAdminCredentials(targetUser, newPass);
  } catch (credErr) {
    return { ok: false, error: credErr && credErr.message ? String(credErr.message) : "Gagal memperbarui kredensial." };
  }
  logoutAdmin_(token);
  var freshToken = createSessionToken_(targetUser);
  return { ok: true, token: freshToken, username: targetUser };
}

function doGet() {
  return jsonOut_({
    ok: true,
    service: "PPID BDK Bandung Admin API",
    version: "2.0",
    configured: isAdminConfigured_()
  });
}

function doPost(e) {
  try {
    var rawBody = e && e.postData && e.postData.contents ? String(e.postData.contents) : "{}";
    var body = JSON.parse(rawBody);
    var action = String(body.action || "").trim();
    var token = String(body.token || "").trim();
    var payload = body.payload !== undefined ? body.payload : body;

    if (action === "login") return jsonOut_(loginAdmin_(payload.username, payload.password));
    if (action === "logout") return jsonOut_(logoutAdmin_(token));
    if (action === "changeCredentials") return jsonOut_(changeAdminCredentials_(token, payload));
    if (action === "bootstrap") return jsonOut_(getAdminBootstrap(token));
    if (action === "updateTicketResponse") return jsonOut_(updateTicketResponse(payload, token));
    if (action === "savePortalSettings") return jsonOut_(savePortalSettings(payload.updates || payload, token));
    if (action === "saveOfficialRecord") return jsonOut_(saveOfficialRecord(payload, token));
    if (action === "saveBeritaRecord") return jsonOut_(saveBeritaRecord(payload, token));
    if (action === "uploadDriveAsset") return jsonOut_(uploadDriveAsset(payload, token));
    if (action === "refreshPublicPortalCache") return jsonOut_(refreshPublicPortalCache(token));
    return jsonOut_({ ok: false, error: "Aksi API admin tidak dikenal." });
  } catch (err) {
    var msg = err && err.message ? String(err.message) : "Terjadi kesalahan pada server admin.";
    var unauthorized = /Sesi|Akses ditolak/i.test(msg);
    return jsonOut_({ ok: false, unauthorized: unauthorized, error: msg });
  }
}

function refreshPublicPortalCache_() {
  var apiUrl = String(ADMIN_CONFIG.PUBLIC_API_URL || "").trim();
  if (!apiUrl || typeof UrlFetchApp === "undefined" || typeof UrlFetchApp.fetch !== "function") {
    return { refreshed: false, detail: "PUBLIC_API_URL tidak tersedia." };
  }
  try {
    var sep = apiUrl.indexOf("?") === -1 ? "?" : "&";
    var resp = UrlFetchApp.fetch(apiUrl + sep + "action=bootstrap&refresh=1", {
      method: "get",
      muteHttpExceptions: true,
      followRedirects: true
    });
    var code = resp ? resp.getResponseCode() : 0;
    return { refreshed: code >= 200 && code < 300, detail: "HTTP " + code };
  } catch (err) {
    return { refreshed: false, detail: err && err.message ? String(err.message) : "Gagal menghubungi API publik" };
  }
}

function refreshPublicPortalCache(token) {
  assertAdminToken_(token);
  var res = refreshPublicPortalCache_();
  return { ok: true, refreshed: res.refreshed, detail: res.detail };
}

function getAdminBootstrap(token) {
  var adminUser = assertAdminToken_(token);
  var ss = getSpreadsheet_();
  var tz = ss.getSpreadsheetTimeZone();

  var permohonan = [];
  var pSheet = ss.getSheetByName("Permohonan");
  if (pSheet && pSheet.getLastRow() > 1) {
    var pMap = getHeaderMap_(pSheet);
    var pRows = pSheet.getDataRange().getValues();
    for (var i = pRows.length - 1; i >= 1; i--) {
      var pr = pRows[i];
      var ticket = String(pr[(pMap.Nomor_Tiket || 2) - 1] || "").trim();
      if (!ticket) continue;
      permohonan.push({
        rowNumber: i + 1,
        timestamp: formatTs_(pr[(pMap.Timestamp || 1) - 1], tz),
        ticketNumber: ticket,
        category: String(pr[(pMap.Kategori_Pemohon || 3) - 1] || "").trim(),
        name: String(pr[(pMap.Nama_Lengkap || 4) - 1] || "").trim(),
        organization: String(pr[(pMap.Nama_Organisasi || 5) - 1] || "").trim(),
        occupation: String(pr[(pMap.Pekerjaan || 6) - 1] || "").trim(),
        identityNumber: String(pr[(pMap.No_Identitas || 7) - 1] || "").replace(/^'/, "").trim(),
        address: String(pr[(pMap.Alamat || 8) - 1] || "").trim(),
        email: String(pr[(pMap.Email || 9) - 1] || "").trim(),
        phone: String(pr[(pMap.No_HP || 10) - 1] || "").replace(/^'/, "").trim(),
        infoDetail: String(pr[(pMap.Rincian_Informasi || 11) - 1] || "").trim(),
        purpose: String(pr[(pMap.Tujuan_Penggunaan || 12) - 1] || "").trim(),
        obtainMethod: String(pr[(pMap.Cara_Memperoleh || 13) - 1] || "").trim(),
        copyMethod: String(pr[(pMap.Cara_Salinan || 14) - 1] || "").trim(),
        attachmentFolderUrl: String(pr[(pMap.Link_Folder_Lampiran || 15) - 1] || "").trim(),
        status: String(pr[(pMap.Status || 16) - 1] || "Diterima").trim(),
        statusNote: String(pr[(pMap.Keterangan_Status || 17) - 1] || "").trim(),
        updatedAt: formatTs_(pr[(pMap.Updated_At || 18) - 1], tz),
        lastNotif: String(pr[(pMap.Notifikasi_Terakhir || 20) - 1] || "").trim(),
        answerLink: String(pr[(pMap.Link_Jawaban_Resmi || 21) - 1] || "").trim()
      });
    }
  }

  var keberatan = [];
  var kSheet = ss.getSheetByName("Keberatan");
  if (kSheet && kSheet.getLastRow() > 1) {
    var kMap = getHeaderMap_(kSheet);
    var kRows = kSheet.getDataRange().getValues();
    for (var j = kRows.length - 1; j >= 1; j--) {
      var kr = kRows[j];
      var kTicket = String(kr[(kMap.Nomor_Tiket_Keberatan || 2) - 1] || "").trim();
      if (!kTicket) continue;
      keberatan.push({
        rowNumber: j + 1,
        timestamp: formatTs_(kr[(kMap.Timestamp || 1) - 1], tz),
        ticketNumber: kTicket,
        relatedTicket: String(kr[(kMap.Nomor_Tiket_Permohonan || 3) - 1] || "").trim(),
        name: String(kr[(kMap.Nama_Pemohon || 4) - 1] || "").trim(),
        email: String(kr[(kMap.Email || 5) - 1] || "").trim(),
        phone: String(kr[(kMap.No_HP || 6) - 1] || "").replace(/^'/, "").trim(),
        reason: String(kr[(kMap.Alasan_Keberatan || 7) - 1] || "").trim(),
        detail: String(kr[(kMap.Uraian_Keberatan || 8) - 1] || "").trim(),
        attachmentFolderUrl: String(kr[(kMap.Link_Lampiran || 9) - 1] || "").trim(),
        status: String(kr[(kMap.Status || 10) - 1] || "Diterima").trim(),
        statusNote: String(kr[(kMap.Keterangan_Status || 11) - 1] || "").trim(),
        updatedAt: formatTs_(kr[(kMap.Updated_At || 12) - 1], tz),
        lastNotif: String(kr[(kMap.Notifikasi_Terakhir || 14) - 1] || "").trim(),
        answerLink: String(kr[(kMap.Link_Tanggapan_Resmi || 15) - 1] || "").trim()
      });
    }
  }

  var feedback = [];
  var sumOverall = 0;
  var sumSpeed = 0;
  var sumEase = 0;
  var yesCount = 0;
  var fSheet = ss.getSheetByName("Feedback");
  var validFbCount = 0;
  var speedCount = 0;
  var easeCount = 0;
  if (fSheet && fSheet.getLastRow() > 1) {
    var fMap = getHeaderMap_(fSheet);
    var fRows = fSheet.getDataRange().getValues();
    for (var f = fRows.length - 1; f >= 1; f--) {
      var fr = fRows[f];
      var fTicket = String(fr[(fMap.Nomor_Tiket || 2) - 1] || "").trim();
      if (!fTicket) continue;
      var rawOver = fr[(fMap.Skor_Keseluruhan || 5) - 1];
      var rawSpd = fr[(fMap.Skor_Kecepatan || 6) - 1];
      var rawEas = fr[(fMap.Skor_Kemudahan || 7) - 1];
      var sOver = rawOver === "" || rawOver === null || rawOver === undefined ? NaN : Number(rawOver);
      var sSpd = rawSpd === "" || rawSpd === null || rawSpd === undefined ? NaN : Number(rawSpd);
      var sEas = rawEas === "" || rawEas === null || rawEas === undefined ? NaN : Number(rawEas);
      var matchVal = String(fr[(fMap.Informasi_Sesuai || 8) - 1] || "").trim();
      if (!isNaN(sOver) && sOver >= 1 && sOver <= 5) {
        validFbCount++;
        sumOverall += sOver;
        if (!isNaN(sSpd) && sSpd >= 1 && sSpd <= 5) {
          sumSpeed += sSpd;
          speedCount++;
        }
        if (!isNaN(sEas) && sEas >= 1 && sEas <= 5) {
          sumEase += sEas;
          easeCount++;
        }
        if (matchVal.toLowerCase() === "ya") yesCount++;
      }
      feedback.push({
        timestamp: formatTs_(fr[(fMap.Timestamp || 1) - 1], tz),
        ticketNumber: fTicket,
        serviceType: String(fr[(fMap.Jenis_Layanan || 3) - 1] || "").trim(),
        email: String(fr[(fMap.Email_Verifikasi || 4) - 1] || "").trim(),
        scoreOverall: isNaN(sOver) ? 0 : sOver,
        scoreSpeed: isNaN(sSpd) ? 0 : sSpd,
        scoreEase: isNaN(sEas) ? 0 : sEas,
        infoMatch: matchVal,
        suggestion: String(fr[(fMap.Saran_Masukan || 9) - 1] || "").trim(),
        statusAtFeedback: String(fr[(fMap.Status_Tiket_Saat_Feedback || 10) - 1] || "").trim()
      });
    }
  }

  var feedbackSummary = {
    count: validFbCount,
    avgScore: validFbCount > 0 ? roundOneDecimal_(sumOverall / validFbCount) : null,
    avgSpeed: speedCount > 0 ? roundOneDecimal_(sumSpeed / speedCount) : null,
    avgEase: easeCount > 0 ? roundOneDecimal_(sumEase / easeCount) : null,
    matchPct: validFbCount > 0 ? roundOneDecimal_((yesCount / validFbCount) * 100) : null
  };

  var settings = [];
  var sSheet = ss.getSheetByName("Pengaturan_Portal");
  if (sSheet && sSheet.getLastRow() > 1) {
    var sMap = getHeaderMap_(sSheet);
    var sRows = sSheet.getDataRange().getValues();
    for (var si = 1; si < sRows.length; si++) {
      var key = String(sRows[si][(sMap.Kunci || 1) - 1] || "").trim();
      if (!key) continue;
      var imgRaw = String(sRows[si][(sMap.Link_GDrive_Gambar || 3) - 1] || "").trim();
      settings.push({
        rowNumber: si + 1,
        key: key,
        value: String(sRows[si][(sMap.Nilai || 2) - 1] === null || sRows[si][(sMap.Nilai || 2) - 1] === undefined ? "" : sRows[si][(sMap.Nilai || 2) - 1]).trim(),
        imageLink: imgRaw,
        imagePreviewUrl: resolveDriveImageUrl_(imgRaw),
        description: String(sRows[si][(sMap.Keterangan || 4) - 1] || "").trim()
      });
    }
  }

  var officials = [];
  var oSheet = ss.getSheetByName("Pejabat_PPID");
  if (oSheet && oSheet.getLastRow() > 1) {
    var oMap = getHeaderMap_(oSheet);
    var oRows = oSheet.getDataRange().getValues();
    for (var oi = 1; oi < oRows.length; oi++) {
      var or = oRows[oi];
      var oRole = String(or[(oMap.Jabatan_PPID || 2) - 1] || "").trim();
      var oName = String(or[(oMap.Nama_Pejabat || 3) - 1] || "").trim();
      if (!oRole && !oName) continue;
      var oPhotoRaw = String(or[(oMap.Link_GDrive_Foto || 5) - 1] || "").trim();
      var oActRaw = or[(oMap.Aktif || 6) - 1];
      officials.push({
        rowNumber: oi + 1,
        order: Number(or[(oMap.Urutan || 1) - 1]) || oi,
        role: oRole,
        name: oName,
        duty: String(or[(oMap.Peran_Tugas || 4) - 1] || "").trim(),
        photoLink: oPhotoRaw,
        photoPreviewUrl: resolveDriveImageUrl_(oPhotoRaw),
        active: oActRaw === true || oActRaw === 1 || /^(true|ya|aktif|1)$/i.test(String(oActRaw || "").trim())
      });
    }
  }

  var news = [];
  var nSheet = ss.getSheetByName("Berita_Portal");
  if (nSheet && nSheet.getLastRow() > 1) {
    var nMap = getHeaderMap_(nSheet);
    var nRows = nSheet.getDataRange().getValues();
    for (var ni = nRows.length - 1; ni >= 1; ni--) {
      var nr = nRows[ni];
      var nTitle = String(nr[(nMap.Judul || 3) - 1] || "").trim();
      if (!nTitle) continue;
      var nActRaw = nr[(nMap.Aktif || 7) - 1];
      news.push({
        rowNumber: ni + 1,
        date: String(nr[(nMap.Tanggal || 1) - 1] || "").trim(),
        category: String(nr[(nMap.Kategori || 2) - 1] || "Berita").trim(),
        title: nTitle,
        link: String(nr[(nMap.Link_Berita || 4) - 1] || "").trim(),
        imageLink: String(nr[(nMap.Link_Gambar || 5) - 1] || "").trim(),
        excerpt: String(nr[(nMap.Ringkasan || 6) - 1] || "").trim(),
        active: nActRaw === true || nActRaw === 1 || /^(true|ya|aktif|1)$/i.test(String(nActRaw || "").trim())
      });
    }
  }

  return {
    ok: true,
    username: adminUser,
    remainingMailQuota: MailApp.getRemainingDailyQuota(),
    portalUrl: ADMIN_CONFIG.PORTAL_PUBLIC_URL,
    spreadsheetUrl: "https://docs.google.com/spreadsheets/d/" + ADMIN_CONFIG.SPREADSHEET_ID + "/edit",
    publicDriveUrl: "https://drive.google.com/drive/folders/" + ADMIN_CONFIG.PUBLIC_ROOT_ID,
    permohonanStatuses: ADMIN_CONFIG.PERMOHONAN_STATUSES,
    keberatanStatuses: ADMIN_CONFIG.KEBERATAN_STATUSES,
    publicFolders: ADMIN_CONFIG.PUBLIC_FOLDER_LABELS,
    permohonan: permohonan,
    keberatan: keberatan,
    feedback: feedback,
    feedbackSummary: feedbackSummary,
    settings: settings,
    officials: officials,
    news: news
  };
}

function matchesPdfMagic_(bytes) {
  if (!bytes || bytes.length < 4) return false;
  return (bytes[0] & 0xff) === 0x25 && (bytes[1] & 0xff) === 0x50 && (bytes[2] & 0xff) === 0x44 && (bytes[3] & 0xff) === 0x46;
}

function matchesImageMagic_(bytes) {
  if (!bytes || bytes.length < 4) return "";
  var b0 = bytes[0] & 0xff;
  var b1 = bytes[1] & 0xff;
  var b2 = bytes[2] & 0xff;
  var b3 = bytes[3] & 0xff;
  if (b0 === 0xff && b1 === 0xd8 && b2 === 0xff) return "image/jpeg";
  if (b0 === 0x89 && b1 === 0x50 && b2 === 0x4e && b3 === 0x47) return "image/png";
  if (bytes.length >= 12 && b0 === 0x52 && b1 === 0x49 && b2 === 0x46 && b3 === 0x46 &&
      (bytes[8] & 0xff) === 0x57 && (bytes[9] & 0xff) === 0x45 && (bytes[10] & 0xff) === 0x42 && (bytes[11] & 0xff) === 0x50) {
    return "image/webp";
  }
  return "";
}

function safeSendEmailResult_(to, subject, body, attachments) {
  var recipient = String(to || "").trim();
  if (!isValidSingleEmail_(recipient)) {
    return { sent: false, error: "Alamat email pemohon tidak valid" };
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
    return { sent: false, error: (err && err.message) ? String(err.message) : "Gagal mengirim email via MailApp" };
  }
}

function updateTicketResponse(input, token) {
  assertAdminToken_(token);
  var req = input || {};
  var isKeb = String(req.type || "").toLowerCase() === "keberatan";
  var sheetName = isKeb ? "Keberatan" : "Permohonan";
  var allowedStatuses = isKeb ? ADMIN_CONFIG.KEBERATAN_STATUSES : ADMIN_CONFIG.PERMOHONAN_STATUSES;
  var ticketUpper = String(req.ticketNumber || "").trim().toUpperCase();
  var status = String(req.status || "").trim();
  var statusNote = String(req.statusNote || "").trim();
  var hasAnswerLinkInput = Object.prototype.hasOwnProperty.call(req, "answerLink") && req.answerLink !== undefined;
  var answerLink = hasAnswerLinkInput ? String(req.answerLink || "").trim() : "";
  var sendEmail = req.sendEmail !== false;

  if (!ticketUpper) return { ok: false, error: "Nomor tiket wajib diisi." };
  if (allowedStatuses.indexOf(status) === -1) return { ok: false, error: "Status tidak valid untuk " + sheetName + "." };
  if (!statusNote) return { ok: false, error: "Catatan petugas wajib diisi sebelum menyimpan." };

  if (answerLink && !/^https?:\/\//i.test(answerLink)) {
    return { ok: false, error: "Tautan jawaban harus berupa URL http:// atau https:// yang valid." };
  }
  if (answerLink && isDriveFolderUrl_(answerLink)) {
    return { ok: false, error: "Tautan jawaban adalah folder Drive, bukan file spesifik. Unggah file PDF atau tempel link file PDF langsung." };
  }

  var uploadedBlob = null;
  var uploadedFileName = "";
  if (req.pdfUpload && req.pdfUpload.base64) {
    var rawB64 = stripDataUrlPrefix_(req.pdfUpload.base64);
    var pdfBytes;
    try {
      pdfBytes = Utilities.base64Decode(rawB64);
    } catch (decErr) {
      return { ok: false, error: "Berkas PDF jawaban tidak valid (gagal decode base64)." };
    }
    if (!pdfBytes || pdfBytes.length === 0) {
      return { ok: false, error: "Berkas PDF jawaban kosong." };
    }
    if (pdfBytes.length > ADMIN_CONFIG.MAX_PDF_BYTES) {
      return { ok: false, error: "Ukuran PDF jawaban melebihi batas lampiran email 15 MB. Kompres PDF terlebih dahulu." };
    }
    if (!matchesPdfMagic_(pdfBytes)) {
      return { ok: false, error: "File yang diunggah bukan dokumen PDF yang sah (header %PDF- tidak valid)." };
    }
    var origName = String(req.pdfUpload.name || "jawaban.pdf").replace(/[^\w.\-]/g, "_");
    if (!/\.pdf$/i.test(origName)) origName += ".pdf";
    uploadedFileName = ticketUpper + "_" + origName;
    uploadedBlob = Utilities.newBlob(pdfBytes, "application/pdf", uploadedFileName);
  }

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) {
    return { ok: false, error: "Sistem sedang sibuk memproses permintaan lain. Coba lagi beberapa detik." };
  }

  var nowStr = "";
  var applicantEmail = "";
  var applicantName = "";
  var notifText = "";
  var emailSent = false;

  try {
    var ss = getSpreadsheet_();
    var tz = ss.getSpreadsheetTimeZone();
    var sheet = ss.getSheetByName(sheetName);
    if (!sheet) return { ok: false, error: "Tab " + sheetName + " tidak ditemukan di Spreadsheet." };

    var hMap = getHeaderMap_(sheet);
    var ticketCol = isKeb ? (hMap.Nomor_Tiket_Keberatan || 2) : (hMap.Nomor_Tiket || 2);
    var nameCol = isKeb ? (hMap.Nama_Pemohon || 4) : (hMap.Nama_Lengkap || 4);
    var emailCol = isKeb ? (hMap.Email || 5) : (hMap.Email || 9);
    var statusCol = isKeb ? (hMap.Status || 10) : (hMap.Status || 16);
    var noteCol = isKeb ? (hMap.Keterangan_Status || 11) : (hMap.Keterangan_Status || 17);
    var updatedCol = isKeb ? (hMap.Updated_At || 12) : (hMap.Updated_At || 18);
    var sendFlagCol = isKeb ? (hMap.Kirim_Email_Status || 13) : (hMap.Kirim_Email_Status || 19);
    var lastNotifCol = isKeb ? (hMap.Notifikasi_Terakhir || 14) : (hMap.Notifikasi_Terakhir || 20);
    var answerCol = isKeb ? (hMap.Link_Tanggapan_Resmi || 15) : (hMap.Link_Jawaban_Resmi || 21);

    var rows = sheet.getDataRange().getValues();
    var targetRow = -1;
    for (var i = rows.length - 1; i >= 1; i--) {
      if (String(rows[i][ticketCol - 1] || "").trim().toUpperCase() === ticketUpper) {
        targetRow = i + 1;
        applicantName = String(rows[i][nameCol - 1] || "").trim();
        applicantEmail = String(rows[i][emailCol - 1] || "").trim();
        if (!hasAnswerLinkInput && !uploadedBlob) {
          answerLink = String(rows[i][answerCol - 1] || "").trim();
        }
        break;
      }
    }

    if (targetRow === -1) {
      return { ok: false, error: "Nomor tiket " + ticketUpper + " tidak ditemukan di tab " + sheetName + "." };
    }

    if (uploadedBlob) {
      var privFolder = DriveApp.getFolderById(ADMIN_CONFIG.JAWABAN_PRIVATE_FOLDER_ID);
      var savedFile = privFolder.createFile(uploadedBlob);
      answerLink = savedFile.getUrl();
    }

    nowStr = Utilities.formatDate(new Date(), tz, "yyyy-MM-dd HH:mm:ss");
    sheet.getRange(targetRow, statusCol).setValue(status);
    sheet.getRange(targetRow, noteCol).setValue(sanitizeSheetText_(statusNote));
    sheet.getRange(targetRow, updatedCol).setValue(nowStr);
    sheet.getRange(targetRow, answerCol).setValue(answerLink ? sanitizeSheetText_(answerLink) : "");
    sheet.getRange(targetRow, sendFlagCol).setValue(false);

    if (sendEmail) {
      var attachments = [];
      var answerInfoLines = "";
      var attachError = "";

      if (uploadedBlob) {
        attachments.push(uploadedBlob);
        answerInfoLines = "\n- Dokumen Jawaban Resmi: Terlampir langsung pada email ini (" + uploadedFileName + ").";
      } else if (isTerminalStatus_(status) && answerLink) {
        var driveId = extractDriveFileId_(answerLink);
        if (driveId) {
          try {
            var driveFile = DriveApp.getFileById(driveId);
            var fSize = Number(driveFile.getSize() || 0);
            if (fSize > ADMIN_CONFIG.MAX_PDF_BYTES) {
              attachError = "File jawaban melebihi batas lampiran email 15 MB.";
            } else {
              var mime = String(typeof driveFile.getMimeType === "function" ? driveFile.getMimeType() : "");
              var blob = (mime.indexOf("application/vnd.google-apps.") === 0 && typeof driveFile.getAs === "function")
                ? driveFile.getAs("application/pdf")
                : driveFile.getBlob();
              var bLen = (blob && typeof blob.getBytes === "function") ? Number(blob.getBytes().length || 0) : 0;
              if (bLen > ADMIN_CONFIG.MAX_PDF_BYTES) {
                attachError = "File jawaban melebihi batas lampiran email 15 MB.";
              } else {
                attachments.push(blob);
                answerInfoLines = "\n- Dokumen Jawaban Resmi: Terlampir langsung pada email ini (" + driveFile.getName() + ").";
              }
            }
          } catch (driveErr) {
            attachError = "Tidak dapat membaca file jawaban di Google Drive.";
          }
        } else if (/^https?:\/\//i.test(answerLink)) {
          answerInfoLines = "\n- Tautan Jawaban Resmi: " + answerLink;
        }
      }

      if (attachError) {
        notifText = "Gagal: " + attachError + " (" + nowStr + ")";
        sheet.getRange(targetRow, lastNotifCol).setValue(notifText);
      } else {
        var portalUrl = String(ADMIN_CONFIG.PORTAL_PUBLIC_URL || "").replace(/\/+$/, "") + "/";
        var encodedTicket = encodeURIComponent(ticketUpper);
        var label = isKeb ? "Pengajuan Keberatan" : "Permohonan Informasi";
        var extraActionText = "";

        if (status.toLowerCase() === "perlu perbaikan") {
          extraActionText =
            "\n\nTindak Lanjut Perbaikan Berkas:\n" +
            "Mohon lengkapi berkas sesuai catatan petugas di atas dengan membalas email ke " +
            ADMIN_CONFIG.ADMIN_EMAIL + " sambil mencantumkan Nomor Tiket " + ticketUpper + " pada subjek email.";
        } else if (isTerminalStatus_(status)) {
          extraActionText =
            "\n\nMohon bantu kami meningkatkan mutu layanan dengan mengisi Feedback Layanan (1 menit):\n" +
            portalUrl + "#permohonan/feedback?tiket=" + encodedTicket;
          if (!isKeb) {
            extraActionText +=
              "\n\nApabila Anda merasa tidak puas dengan tanggapan ini, Anda berhak mengajukan keberatan tertulis (maksimal 30 hari kerja) melalui:\n" +
              portalUrl + "#permohonan/keberatan?tiket=" + encodedTicket;
          } else {
            extraActionText +=
              "\n\nSesuai UU No. 14 Tahun 2008, apabila Anda masih belum puas atas tanggapan Atasan PPID, Anda dapat mengajukan permohonan penyelesaian sengketa informasi ke Komisi Informasi paling lambat 14 hari kerja.";
          }
        }

        var sendRes = safeSendEmailResult_(
          applicantEmail,
          "[PPID BDK Bandung] Pembaruan Status " + label + " - " + ticketUpper,
          "Yth. " + (applicantName || "Pemohon") + ",\n\n" +
          "Status " + label + " Anda telah diperbarui dengan rincian berikut:\n" +
          "- Nomor Tiket: " + ticketUpper + "\n" +
          "- Status Terkini: " + status + "\n" +
          "- Catatan Petugas: " + statusNote + answerInfoLines + "\n" +
          "- Waktu Pembaruan: " + nowStr +
          extraActionText + "\n\n" +
          "Pantau status tiket Anda melalui portal PPID BDK Bandung:\n" +
          portalUrl + "#permohonan/status?tiket=" + encodedTicket + "\n\n" +
          "Hormat kami,\nPPID Pelaksana BDK Bandung",
          attachments
        );
        emailSent = sendRes.sent;
        notifText = sendRes.sent
          ? "Terkirim (" + nowStr + ")"
          : "Gagal: " + sendRes.error + " (" + nowStr + ")";
        sheet.getRange(targetRow, lastNotifCol).setValue(notifText);
      }
    }
  } finally {
    lock.releaseLock();
  }

  var cacheRes = refreshPublicPortalCache_();
  return {
    ok: true,
    ticketNumber: ticketUpper,
    status: status,
    answerLink: answerLink,
    emailSent: emailSent,
    notifText: notifText,
    updatedAt: nowStr,
    cacheRefreshed: cacheRes.refreshed
  };
}

function savePortalSettings(updates, token) {
  assertAdminToken_(token);
  var items = Array.isArray(updates) ? updates : [];
  if (items.length === 0) return { ok: false, error: "Tidak ada pengaturan yang diubah." };

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return { ok: false, error: "Sistem sedang sibuk. Coba lagi beberapa detik." };
  var updatedCount = 0;
  try {
    var ss = getSpreadsheet_();
    var sheet = ss.getSheetByName("Pengaturan_Portal");
    if (!sheet) return { ok: false, error: "Tab Pengaturan_Portal tidak ditemukan." };

    var hMap = getHeaderMap_(sheet);
    var keyCol = hMap.Kunci || 1;
    var valCol = hMap.Nilai || 2;
    var imgCol = hMap.Link_GDrive_Gambar || 3;
    var descCol = hMap.Keterangan || 4;

    var rows = sheet.getDataRange().getValues();
    var keyRowMap = {};
    for (var i = 1; i < rows.length; i++) {
      var k = String(rows[i][keyCol - 1] || "").trim();
      if (k) keyRowMap[k] = i + 1;
    }

    for (var u = 0; u < items.length; u++) {
      var item = items[u] || {};
      var key = String(item.key || "").trim();
      if (!key) continue;
      var cleanVal = sanitizeSheetText_(item.value);
      var cleanImg = String(item.imageLink || "").trim();
      if (cleanImg && (!/^https?:\/\//i.test(cleanImg) || isDriveFolderUrl_(cleanImg))) {
        return { ok: false, error: "Link gambar untuk kunci " + key + " harus berupa URL file gambar atau Google Drive yang valid (bukan folder)." };
      }
      var targetRow = keyRowMap[key];
      if (targetRow) {
        sheet.getRange(targetRow, valCol).setValue(cleanVal);
        if (Object.prototype.hasOwnProperty.call(item, "imageLink")) {
          sheet.getRange(targetRow, imgCol).setValue(cleanImg);
        }
      } else {
        var newRow = findNextEmptyDataRow_(sheet, keyCol);
        sheet.getRange(newRow, keyCol).setValue(sanitizeSheetText_(key));
        sheet.getRange(newRow, valCol).setValue(cleanVal);
        sheet.getRange(newRow, imgCol).setValue(cleanImg);
        sheet.getRange(newRow, descCol).setValue(sanitizeSheetText_(item.description || ""));
        keyRowMap[key] = newRow;
      }
      updatedCount++;
    }
  } finally {
    lock.releaseLock();
  }

  var cacheRes = refreshPublicPortalCache_();
  return { ok: true, updatedCount: updatedCount, cacheRefreshed: cacheRes.refreshed };
}

function saveOfficialRecord(record, token) {
  assertAdminToken_(token);
  var rec = record || {};
  var role = String(rec.role || "").trim();
  var name = String(rec.name || "").trim();
  if (!role || !name) return { ok: false, error: "Jabatan PPID dan Nama Pejabat wajib diisi." };

  var photoLink = String(rec.photoLink || "").trim();
  if (photoLink && (!/^https?:\/\//i.test(photoLink) || isDriveFolderUrl_(photoLink))) {
    return { ok: false, error: "Link foto pejabat harus berupa URL file gambar Google Drive yang valid." };
  }

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return { ok: false, error: "Sistem sedang sibuk. Coba lagi beberapa detik." };
  var targetRow = 0;
  try {
    var ss = getSpreadsheet_();
    var sheet = ss.getSheetByName("Pejabat_PPID");
    if (!sheet) return { ok: false, error: "Tab Pejabat_PPID tidak ditemukan." };

    var hMap = getHeaderMap_(sheet);
    var ordCol = hMap.Urutan || 1;
    var roleCol = hMap.Jabatan_PPID || 2;
    var nameCol = hMap.Nama_Pejabat || 3;
    var dutyCol = hMap.Peran_Tugas || 4;
    var photoCol = hMap.Link_GDrive_Foto || 5;
    var activeCol = hMap.Aktif || 6;

    targetRow = Number(rec.rowNumber || 0);
    if (!targetRow || targetRow < 2 || targetRow > sheet.getLastRow()) {
      targetRow = findNextEmptyDataRow_(sheet, roleCol);
    }

    var orderVal = Number(rec.order);
    sheet.getRange(targetRow, ordCol).setValue(isNaN(orderVal) || orderVal < 1 ? (targetRow - 1) : orderVal);
    sheet.getRange(targetRow, roleCol).setValue(sanitizeSheetText_(role));
    sheet.getRange(targetRow, nameCol).setValue(sanitizeSheetText_(name));
    sheet.getRange(targetRow, dutyCol).setValue(sanitizeSheetText_(rec.duty || ""));
    sheet.getRange(targetRow, photoCol).setValue(photoLink);
    sheet.getRange(targetRow, activeCol).setValue(rec.active !== false);

    try {
      var cbRule = SpreadsheetApp.newDataValidation().requireCheckbox().setAllowInvalid(false).build();
      sheet.getRange(targetRow, activeCol).setDataValidation(cbRule);
    } catch (ignoreVal) {}
  } finally {
    lock.releaseLock();
  }

  var cacheRes = refreshPublicPortalCache_();
  return { ok: true, rowNumber: targetRow, cacheRefreshed: cacheRes.refreshed };
}

function saveBeritaRecord(record, token) {
  assertAdminToken_(token);
  var rec = record || {};
  var title = String(rec.title || "").trim();
  var link = String(rec.link || "").trim();
  if (!title || !/^https?:\/\//i.test(link)) {
    return { ok: false, error: "Judul berita dan URL berita (https://...) wajib diisi." };
  }

  var imageLink = String(rec.imageLink || "").trim();
  if (imageLink && (!/^https?:\/\//i.test(imageLink) || isDriveFolderUrl_(imageLink))) {
    return { ok: false, error: "Link gambar berita tidak valid." };
  }

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return { ok: false, error: "Sistem sedang sibuk. Coba lagi beberapa detik." };
  var targetRow = 0;
  try {
    var ss = getSpreadsheet_();
    var sheet = ss.getSheetByName("Berita_Portal");
    if (!sheet) return { ok: false, error: "Tab Berita_Portal tidak ditemukan." };

    var hMap = getHeaderMap_(sheet);
    var dateCol = hMap.Tanggal || 1;
    var catCol = hMap.Kategori || 2;
    var titleCol = hMap.Judul || 3;
    var linkCol = hMap.Link_Berita || 4;
    var imgCol = hMap.Link_Gambar || 5;
    var excCol = hMap.Ringkasan || 6;
    var activeCol = hMap.Aktif || 7;

    targetRow = Number(rec.rowNumber || 0);
    if (!targetRow || targetRow < 2 || targetRow > sheet.getLastRow()) {
      targetRow = findNextEmptyDataRow_(sheet, titleCol);
    }

    sheet.getRange(targetRow, dateCol).setValue(sanitizeSheetText_(rec.date || Utilities.formatDate(new Date(), ss.getSpreadsheetTimeZone(), "dd MMM yyyy")));
    sheet.getRange(targetRow, catCol).setValue(sanitizeSheetText_(rec.category || "Berita"));
    sheet.getRange(targetRow, titleCol).setValue(sanitizeSheetText_(title));
    sheet.getRange(targetRow, linkCol).setValue(link);
    sheet.getRange(targetRow, imgCol).setValue(imageLink);
    sheet.getRange(targetRow, excCol).setValue(sanitizeSheetText_(rec.excerpt || ""));
    sheet.getRange(targetRow, activeCol).setValue(rec.active !== false);

    try {
      var cbRule = SpreadsheetApp.newDataValidation().requireCheckbox().setAllowInvalid(false).build();
      sheet.getRange(targetRow, activeCol).setDataValidation(cbRule);
    } catch (ignoreVal) {}
  } finally {
    lock.releaseLock();
  }

  var cacheRes = refreshPublicPortalCache_();
  return { ok: true, rowNumber: targetRow, cacheRefreshed: cacheRes.refreshed };
}

function uploadDriveAsset(input, token) {
  assertAdminToken_(token);
  var req = input || {};
  var targetKey = String(req.targetKey || "").trim();
  var rawB64 = stripDataUrlPrefix_(req.base64);
  if (!rawB64) return { ok: false, error: "File unggahan kosong." };

  var bytes;
  try {
    bytes = Utilities.base64Decode(rawB64);
  } catch (decErr) {
    return { ok: false, error: "File tidak valid (gagal decode base64)." };
  }
  if (!bytes || bytes.length === 0) return { ok: false, error: "Ukuran file 0 byte." };

  var folderId = "";
  var mimeType = "";
  var safeName = String(req.name || "file").replace(/[^\w.\-]/g, "_");

  if (targetKey === "assets") {
    if (bytes.length > ADMIN_CONFIG.MAX_IMAGE_BYTES) {
      return { ok: false, error: "Ukuran gambar maksimal 5 MB." };
    }
    mimeType = matchesImageMagic_(bytes);
    if (!mimeType) {
      return { ok: false, error: "Format gambar harus JPG, PNG, atau WEBP yang sah." };
    }
    folderId = ADMIN_CONFIG.PUBLIC_ASSETS_FOLDER_ID;
  } else if (Object.prototype.hasOwnProperty.call(ADMIN_CONFIG.PUBLIC_FOLDERS, targetKey)) {
    if (bytes.length > ADMIN_CONFIG.MAX_PDF_BYTES) {
      return { ok: false, error: "Ukuran dokumen PDF maksimal 15 MB." };
    }
    if (!matchesPdfMagic_(bytes)) {
      return { ok: false, error: "Dokumen publik yang diunggah harus berformat PDF yang sah." };
    }
    mimeType = "application/pdf";
    if (!/\.pdf$/i.test(safeName)) safeName += ".pdf";
    folderId = ADMIN_CONFIG.PUBLIC_FOLDERS[targetKey];
  } else {
    return { ok: false, error: "Folder tujuan unggahan tidak dikenal (" + targetKey + ")." };
  }

  var folder = DriveApp.getFolderById(folderId);
  var blob = Utilities.newBlob(bytes, mimeType, safeName);
  var saved = folder.createFile(blob);
  var fid = saved.getId();
  var viewUrl = "https://drive.google.com/file/d/" + fid + "/view";
  var previewUrl = "https://drive.google.com/file/d/" + fid + "/preview";
  var imageUrl = targetKey === "assets" ? ("https://drive.google.com/thumbnail?id=" + fid + "&sz=w1600") : "";

  var settingKey = String(req.settingKey || "").trim();
  if (targetKey === "assets" && settingKey) {
    var ss = getSpreadsheet_();
    var pSheet = ss.getSheetByName("Pengaturan_Portal");
    if (pSheet && pSheet.getLastRow() > 1) {
      var pMap = getHeaderMap_(pSheet);
      var keyCol = pMap.Kunci || 1;
      var imgCol = pMap.Link_GDrive_Gambar || 3;
      var pRows = pSheet.getDataRange().getValues();
      for (var r = 1; r < pRows.length; r++) {
        if (String(pRows[r][keyCol - 1] || "").trim() === settingKey) {
          pSheet.getRange(r + 1, imgCol).setValue(viewUrl);
          break;
        }
      }
    }
  }

  var cacheRes = refreshPublicPortalCache_();
  return {
    ok: true,
    fileId: fid,
    fileName: saved.getName(),
    viewUrl: viewUrl,
    previewUrl: previewUrl,
    imageUrl: imageUrl,
    targetKey: targetKey,
    cacheRefreshed: cacheRes.refreshed
  };
}
