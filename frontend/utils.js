(function (root) {
  "use strict";

  var MONTHS_ID = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
    "Jul", "Agu", "Sep", "Okt", "Nov", "Des"
  ];

  function escapeHtml(value) {
    if (value === null || value === undefined) return "";
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatFileSize(bytes) {
    var num = Number(bytes);
    if (!Number.isFinite(num) || num <= 0) return "0 B";
    if (num < 1024) return Math.round(num) + " B";
    if (num < 1024 * 1024) return (num / 1024).toFixed(1).replace(/\.0$/, "") + " KB";
    return (num / (1024 * 1024)).toFixed(2).replace(/\.00$/, "") + " MB";
  }

  function formatDateId(dateInput) {
    if (!dateInput) return "-";
    var d = new Date(dateInput);
    if (Number.isNaN(d.getTime())) return String(dateInput);
    var day = String(d.getDate()).padStart(2, "0");
    var month = MONTHS_ID[d.getMonth()] || "";
    var year = d.getFullYear();
    return day + " " + month + " " + year;
  }

  function normalizeInfoTab(raw) {
    var key = String(raw || "").trim().toLowerCase();
    var map = {
      "dip": "dip",
      "berkala": "berkala",
      "serta-merta": "sertaMerta",
      "sertamerta": "sertaMerta",
      "setiap-saat": "setiapSaat",
      "setiapsaat": "setiapSaat",
      "dikecualikan": "dikecualikan"
    };
    return map[key] || "dip";
  }

  function normalizePermohonanTab(raw) {
    var key = String(raw || "").trim().toLowerCase();
    var map = {
      "permohonan": "permohonan",
      "keberatan": "keberatan",
      "status": "status",
      "feedback": "feedback"
    };
    return map[key] || "permohonan";
  }

  function parseQueryString(queryStr) {
    var params = {};
    if (!queryStr) return params;
    var pairs = String(queryStr).split("&");
    for (var i = 0; i < pairs.length; i++) {
      var pair = pairs[i];
      if (!pair) continue;
      var eqIdx = pair.indexOf("=");
      var rawKey = eqIdx === -1 ? pair : pair.slice(0, eqIdx);
      var rawVal = eqIdx === -1 ? "" : pair.slice(eqIdx + 1);
      try {
        var k = decodeURIComponent(rawKey.replace(/\+/g, " ")).trim();
        var v = decodeURIComponent(rawVal.replace(/\+/g, " ")).trim();
        if (k) params[k] = v;
      } catch (ignoreDecodeErr) {
        if (rawKey) params[rawKey] = rawVal;
      }
    }
    return params;
  }

  function parseHashRoute(hash) {
    var raw = String(hash || "").replace(/^#\/?/, "").trim();
    if (!raw) return { page: "beranda", tab: null, params: {} };

    var qIdx = raw.indexOf("?");
    var pathPart = qIdx === -1 ? raw : raw.slice(0, qIdx);
    var queryPart = qIdx === -1 ? "" : raw.slice(qIdx + 1);
    var params = parseQueryString(queryPart);

    var cleaned = pathPart.replace(/^\/+|\/+$/g, "").trim();
    if (!cleaned) return { page: "beranda", tab: null, params: params };

    var parts = cleaned.split("/");
    var page = parts[0].toLowerCase();
    var sub = parts[1] || "";

    if (page === "beranda" || page === "profil" || page === "standar-layanan" || page === "laporan") {
      return { page: page, tab: null, params: params };
    }
    if (page === "informasi") {
      return { page: "informasi", tab: normalizeInfoTab(sub), params: params };
    }
    if (page === "permohonan") {
      return { page: "permohonan", tab: normalizePermohonanTab(sub), params: params };
    }
    if (page === "admin") {
      var adminKey = String(sub || "").trim().toLowerCase();
      var adminTab = (adminKey === "keberatan" || adminKey === "feedback" || adminKey === "cms") ? adminKey : "permohonan";
      return { page: "admin", tab: adminTab, params: params };
    }
    return { page: "beranda", tab: null, params: {} };
  }

  function buildDrivePreviewUrl(doc) {
    if (!doc || typeof doc !== "object") return "";
    var explicit = String(doc.previewUrl || "").trim();
    if (/^https:\/\/(drive|docs)\.google\.com\//i.test(explicit)) {
      return explicit;
    }
    var rawId = String(doc.id || "").trim();
    if (/^[A-Za-z0-9_-]{4,}$/.test(rawId)) {
      return "https://drive.google.com/file/d/" + rawId + "/preview";
    }
    var viewUrl = String(doc.viewUrl || "").trim();
    var match = viewUrl.match(/^https:\/\/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]{4,})/i);
    if (match && match[1]) {
      return "https://drive.google.com/file/d/" + match[1] + "/preview";
    }
    return "";
  }

  function filterDocuments(foldersObj, query, folderKey) {
    var src = foldersObj || {};
    var q = String(query || "").trim().toLowerCase();
    var keys = folderKey ? [folderKey] : Object.keys(src);
    var results = [];

    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var list = Array.isArray(src[k]) ? src[k] : [];
      for (var j = 0; j < list.length; j++) {
        var doc = list[j];
        var name = String((doc && doc.name) || "");
        if (!q || name.toLowerCase().indexOf(q) !== -1) {
          results.push(Object.assign({}, doc, { folderKey: k }));
        }
      }
    }

    results.sort(function (a, b) {
      var ta = a && a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
      var tb = b && b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
      if (Number.isNaN(ta)) ta = 0;
      if (Number.isNaN(tb)) tb = 0;
      return tb - ta;
    });

    return results;
  }

  function isTicketFormatValid(ticketNumber) {
    return /^(PPID|KEB)-\d{4}-\d{4,6}$/i.test(String(ticketNumber || "").trim());
  }

  function isEmailValid(email) {
    return /^[^\s@,;<>]+@[^\s@,;<>]+\.[A-Za-z]{2,}$/.test(String(email || "").trim());
  }

  function isPhoneValid(phone) {
    var digits = String(phone || "").replace(/\D/g, "");
    return digits.length >= 8 && digits.length <= 16;
  }

  function validateFileObject(fileObj, limits) {
    if (!fileObj) return "Berkas belum dipilih.";
    var maxBytes = (limits && limits.maxFileSizeBytes) || 2 * 1024 * 1024;
    var maxLabel = (limits && limits.maxFileSizeLabel) || "2 MB";
    var allowedMimes = (limits && limits.allowedMimeTypes) || ["application/pdf", "image/jpeg", "image/png"];
    var allowedExts = (limits && limits.allowedExtensions) || [".pdf", ".jpg", ".jpeg", ".png"];

    var size = Number(fileObj.size || 0);
    if (size <= 0) return "Berkas kosong atau tidak terbaca.";
    if (size > maxBytes) return "Ukuran berkas melebihi batas maksimal " + maxLabel + ".";

    var mime = String(fileObj.type || "").toLowerCase();
    var name = String(fileObj.name || "").toLowerCase();
    var extOk = allowedExts.some(function (ext) { return name.endsWith(ext); });
    var effectiveMime = mime === "application/octet-stream" ? "" : mime;
    var mimeOk = effectiveMime ? allowedMimes.indexOf(effectiveMime) !== -1 : extOk;

    if (!mimeOk || (name && !extOk)) {
      return "Format berkas harus PDF, JPG, atau PNG.";
    }
    return "";
  }

  function requireTextField(fields, key, label, errors, minLen) {
    var val = String((fields && fields[key]) || "").trim();
    if (!val) {
      errors[key] = label + " wajib diisi.";
      return;
    }
    if (minLen && val.length < minLen) {
      errors[key] = label + " minimal " + minLen + " karakter.";
    }
  }

  function validatePermohonanForm(fields, filesBySlot, config) {
    var f = fields || {};
    var files = filesBySlot || {};
    var cfg = config || root.PPID_CONFIG || {};
    var errors = {};

    if (String(f.website_url || "").trim() !== "") {
      errors._form = "Pengiriman tidak valid terdeteksi sebagai spam.";
    }

    var catKey = String(f.kategori_pemohon || "");
    var cat = cfg.PERKI_CATEGORIES && cfg.PERKI_CATEGORIES[catKey];
    if (!cat) {
      errors.kategori_pemohon = "Kategori pemohon wajib dipilih.";
    } else {
      if (cat.requiresOrgName) {
        requireTextField(f, "nama_organisasi", cat.orgFieldLabel || "Nama organisasi", errors, 2);
      }
      var slots = cat.fileSlots || [];
      for (var i = 0; i < slots.length; i++) {
        var slot = slots[i];
        var fileObj = files[slot.slot];
        if (slot.required && !fileObj) {
          errors["file_" + slot.slot] = slot.label + " wajib diunggah.";
        } else if (fileObj) {
          var fileErr = validateFileObject(fileObj, cfg.LIMITS);
          if (fileErr) errors["file_" + slot.slot] = fileErr;
        }
      }
    }

    requireTextField(f, "nama_lengkap", "Nama lengkap", errors, 2);
    requireTextField(f, "pekerjaan", "Pekerjaan / instansi", errors, 2);
    requireTextField(f, "no_identitas", "Nomor identitas", errors, 5);
    requireTextField(f, "alamat", "Alamat lengkap", errors, 8);

    var email = String(f.email || "").trim();
    if (!email) errors.email = "Alamat email wajib diisi.";
    else if (!isEmailValid(email)) errors.email = "Format alamat email tidak valid.";

    var phone = String(f.no_hp || "").trim();
    if (!phone) errors.no_hp = "Nomor HP/WhatsApp wajib diisi.";
    else if (!isPhoneValid(phone)) errors.no_hp = "Nomor HP/WhatsApp minimal 8 digit angka.";

    requireTextField(f, "rincian_informasi", "Rincian informasi yang dibutuhkan", errors, 10);
    requireTextField(f, "tujuan_penggunaan", "Tujuan penggunaan informasi", errors, 5);
    requireTextField(f, "cara_memperoleh", "Cara memperoleh informasi", errors);
    requireTextField(f, "cara_salinan", "Cara mendapatkan salinan", errors);

    return { valid: Object.keys(errors).length === 0, errors: errors };
  }

  function validateKeberatanForm(fields, fileObj, config) {
    var f = fields || {};
    var cfg = config || root.PPID_CONFIG || {};
    var errors = {};

    if (String(f.website_url || "").trim() !== "") {
      errors._form = "Pengiriman tidak valid terdeteksi sebagai spam.";
    }

    var refTicket = String(f.nomor_tiket_permohonan || "").trim();
    if (refTicket && !isTicketFormatValid(refTicket)) {
      errors.nomor_tiket_permohonan = "Format nomor tiket harus seperti PPID-2026-0001.";
    }

    requireTextField(f, "nama_pemohon", "Nama pemohon / kuasa", errors, 2);

    var email = String(f.email || "").trim();
    if (!email) errors.email = "Alamat email wajib diisi.";
    else if (!isEmailValid(email)) errors.email = "Format alamat email tidak valid.";

    var phone = String(f.no_hp || "").trim();
    if (!phone) errors.no_hp = "Nomor HP/WhatsApp wajib diisi.";
    else if (!isPhoneValid(phone)) errors.no_hp = "Nomor HP/WhatsApp minimal 8 digit angka.";

    requireTextField(f, "alasan_keberatan", "Alasan pengajuan keberatan", errors);
    requireTextField(f, "uraian_keberatan", "Uraian kasus posisi keberatan", errors, 10);

    if (fileObj) {
      var fileErr = validateFileObject(fileObj, cfg.LIMITS);
      if (fileErr) errors.file_lampiran = fileErr;
    }

    return { valid: Object.keys(errors).length === 0, errors: errors };
  }

  function validateFeedbackForm(fields, config) {
    var f = fields || {};
    var cfg = config || root.PPID_CONFIG || {};
    var allowedMatch = Array.isArray(cfg.FEEDBACK_MATCH_OPTIONS) && cfg.FEEDBACK_MATCH_OPTIONS.length
      ? cfg.FEEDBACK_MATCH_OPTIONS
      : ["Ya", "Sebagian", "Tidak"];
    var errors = {};

    if (String(f.website_url || "").trim() !== "") {
      errors._form = "Pengiriman tidak valid terdeteksi sebagai spam.";
    }

    var ticket = String(f.nomor_tiket || "").trim();
    if (!ticket) errors.nomor_tiket = "Nomor tiket registrasi wajib diisi.";
    else if (!isTicketFormatValid(ticket)) errors.nomor_tiket = "Format nomor tiket harus seperti PPID-2026-0001 atau KEB-2026-0001.";

    var email = String(f.email || "").trim();
    if (!email) errors.email = "Alamat email pendaftaran wajib diisi.";
    else if (!isEmailValid(email)) errors.email = "Format alamat email tidak valid.";

    var scoreFields = [
      { key: "skor_keseluruhan", label: "Penilaian kepuasan keseluruhan" },
      { key: "skor_kecepatan", label: "Penilaian kecepatan layanan" },
      { key: "skor_kemudahan", label: "Penilaian kemudahan prosedur" }
    ];
    for (var i = 0; i < scoreFields.length; i++) {
      var sf = scoreFields[i];
      var rawScore = String(f[sf.key] === null || f[sf.key] === undefined ? "" : f[sf.key]).trim();
      var num = Number(rawScore);
      if (!rawScore || !Number.isInteger(num) || num < 1 || num > 5) {
        errors[sf.key] = sf.label + " wajib dipilih dengan skala 1 sampai 5.";
      }
    }

    var matchVal = String(f.informasi_sesuai || "").trim();
    if (!matchVal || allowedMatch.indexOf(matchVal) === -1) {
      errors.informasi_sesuai = "Pilihan kesesuaian informasi wajib dipilih.";
    }

    var suggestion = String(f.saran_masukan || "").trim();
    if (suggestion.length > 1000) {
      errors.saran_masukan = "Saran atau masukan maksimal 1000 karakter.";
    }

    return { valid: Object.keys(errors).length === 0, errors: errors };
  }

  var api = {
    escapeHtml: escapeHtml,
    formatFileSize: formatFileSize,
    formatDateId: formatDateId,
    parseHashRoute: parseHashRoute,
    buildDrivePreviewUrl: buildDrivePreviewUrl,
    filterDocuments: filterDocuments,
    isTicketFormatValid: isTicketFormatValid,
    validateFileObject: validateFileObject,
    validatePermohonanForm: validatePermohonanForm,
    validateKeberatanForm: validateKeberatanForm,
    validateFeedbackForm: validateFeedbackForm
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.PPIDUtils = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
