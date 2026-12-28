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
      "status": "status"
    };
    return map[key] || "permohonan";
  }

  function parseHashRoute(hash) {
    var cleaned = String(hash || "").replace(/^#\/?/, "").trim();
    if (!cleaned) return { page: "beranda", tab: null };

    var parts = cleaned.split("/");
    var page = parts[0].toLowerCase();
    var sub = parts[1] || "";

    if (page === "beranda" || page === "profil" || page === "standar-layanan" || page === "laporan") {
      return { page: page, tab: null };
    }
    if (page === "informasi") {
      return { page: "informasi", tab: normalizeInfoTab(sub) };
    }
    if (page === "permohonan") {
      return { page: "permohonan", tab: normalizePermohonanTab(sub) };
    }
    return { page: "beranda", tab: null };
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
    var digits = String(phone || "").replace(/[^\d+]/g, "");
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

  var api = {
    escapeHtml: escapeHtml,
    formatFileSize: formatFileSize,
    formatDateId: formatDateId,
    parseHashRoute: parseHashRoute,
    filterDocuments: filterDocuments,
    isTicketFormatValid: isTicketFormatValid,
    validateFileObject: validateFileObject,
    validatePermohonanForm: validatePermohonanForm,
    validateKeberatanForm: validateKeberatanForm
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.PPIDUtils = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
