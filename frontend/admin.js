(function (root) {
  "use strict";

  var SESSION_KEY = "ppid_admin_session_v1";

  var adminState = {
    token: "",
    username: "",
    activeTab: "permohonan",
    loading: false,
    loggingIn: false,
    submittingTicket: false,
    submittingCms: false,
    uploadingAsset: false,
    changingCreds: false,
    permFilterStatus: "",
    permQuery: "",
    kebFilterStatus: "",
    kebQuery: "",
    selectedPermohonan: "",
    selectedKeberatan: "",
    lastUploadedAsset: null,
    loginError: "",
    data: null
  };

  function loadStoredSession() {
    try {
      var raw = root.sessionStorage && root.sessionStorage.getItem(SESSION_KEY);
      if (!raw) return;
      var parsed = JSON.parse(raw);
      if (parsed && parsed.token) {
        adminState.token = String(parsed.token);
        adminState.username = String(parsed.username || "Admin PPID");
      }
    } catch (ignoreErr) {}
  }

  function saveStoredSession(token, username) {
    adminState.token = String(token || "");
    adminState.username = String(username || "Admin PPID");
    try {
      if (root.sessionStorage) {
        if (adminState.token) {
          root.sessionStorage.setItem(SESSION_KEY, JSON.stringify({ token: adminState.token, username: adminState.username }));
        } else {
          root.sessionStorage.removeItem(SESSION_KEY);
        }
      }
    } catch (ignoreErr) {}
  }

  function clearSession() {
    saveStoredSession("", "");
    adminState.data = null;
    adminState.lastUploadedAsset = null;
  }

  function esc(val) {
    var u = root.PPIDUtils;
    if (u && typeof u.escapeHtml === "function") return u.escapeHtml(val);
    return String(val === null || val === undefined ? "" : val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeUrl(raw) {
    var s = String(raw || "").trim();
    return /^https?:\/\//i.test(s) ? s : "";
  }

  function csvCell(val) {
    var s = String(val === null || val === undefined ? "" : val);
    if (/^[\s\t\r\n]*[=+\-@]|^[\t\r\n]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }

  function toast(type, title, desc) {
    if (root.PPIDToast && typeof root.PPIDToast.show === "function") {
      root.PPIDToast.show(type, title, desc);
    }
  }

  function getApiUrl(config) {
    var cfg = config || root.PPID_CONFIG || {};
    return String(cfg.ADMIN_API_URL || "").trim();
  }

  function postAdminApi(config, action, payload) {
    var url = getApiUrl(config);
    if (!url) {
      return Promise.reject(new Error("ADMIN_API_URL belum dikonfigurasi."));
    }
    return fetch(url, {
      method: "POST",
      credentials: "omit",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action: action,
        token: adminState.token || "",
        payload: payload || {}
      })
    }).then(function (resp) {
      return resp.text().then(function (text) {
        var data;
        try {
          data = JSON.parse(text);
        } catch (parseErr) {
          throw new Error("Server admin mengembalikan respons tidak valid (HTTP " + resp.status + ").");
        }
        if (data && data.unauthorized) {
          clearSession();
        }
        return data;
      });
    });
  }

  function readFileAsBase64(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        var res = String(reader.result || "");
        var idx = res.indexOf("base64,");
        resolve(idx !== -1 ? res.slice(idx + 7) : res);
      };
      reader.onerror = function () {
        reject(new Error("Gagal membaca berkas dari perangkat."));
      };
      reader.readAsDataURL(file);
    });
  }

  function badgeClassForStatus(st) {
    var s = String(st || "").toLowerCase();
    if (s === "selesai") return "badge--teal";
    if (s === "ditolak") return "badge--danger";
    if (s.indexOf("perbaikan") !== -1 || s.indexOf("perpanjangan") !== -1) return "badge--amber";
    return "badge--neutral";
  }

  function filterTickets(list, statusFilter, query) {
    var q = String(query || "").trim().toLowerCase();
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var it = list[i];
      if (statusFilter && String(it.status || "") !== statusFilter) continue;
      if (q) {
        var hay = [it.ticketNumber, it.name, it.email, it.infoDetail, it.reason, it.detail].join(" ").toLowerCase();
        if (hay.indexOf(q) === -1) continue;
      }
      out.push(it);
    }
    return out;
  }

  function buildTicketListHtml(type, filtered, selectedItem) {
    var isKeb = type === "keberatan";
    if (filtered.length === 0) {
      return '<div class="card card--subtle"><p style="margin:0;color:var(--color-text-muted)">Tidak ada tiket yang cocok dengan filter saat ini.</p></div>';
    }
    var out = '<ul class="admin-ticket-list" aria-label="Daftar tiket ' + (isKeb ? "keberatan" : "permohonan") + '">';
    for (var i = 0; i < filtered.length; i++) {
      var it = filtered[i];
      var active = selectedItem && selectedItem.ticketNumber === it.ticketNumber;
      out +=
        '<li><button type="button" class="admin-ticket-btn' + (active ? " is-active" : "") + '" data-admin-select-ticket="' + esc(it.ticketNumber) + '" data-admin-ticket-type="' + type + '">' +
        '<div class="admin-row-between"><strong class="mono">' + esc(it.ticketNumber) + '</strong><span class="badge ' + badgeClassForStatus(it.status) + '">' + esc(it.status) + "</span></div>" +
        "<strong>" + esc(it.name || "Pemohon") + "</strong>" +
        '<span class="admin-ticket-meta">' + esc(it.timestamp) + " | " + esc(it.email) + "</span>" +
        "</button></li>";
    }
    return out + "</ul>";
  }

  function renderLoginView() {
    var errHtml = adminState.loginError
      ? '<div class="notice-box notice-box--danger" role="alert"><p style="margin:0">' + esc(adminState.loginError) + "</p></div>"
      : "";
    return (
      '<section class="page-header"><div class="container">' +
      '<div class="page-header__meta"><span class="pixel-tag">PORTAL PELAKSANA</span></div>' +
      "<h1>Masuk Pelaksana PPID</h1>" +
      '<p class="page-header__lead">Akses terbatas bagi Tim Pelaksana PPID BDK Bandung untuk menindaklanjuti permohonan informasi, keberatan, rekap audit ZI, dan pengaturan portal.</p>' +
      "</div></section>" +
      '<div class="container page-shell">' +
      '<div class="admin-login-wrap">' +
      '<form id="form-admin-login" class="card admin-login-card stack-md" autocomplete="off">' +
      '<div class="stack-xs">' +
      '<h2 style="margin:0">Autentikasi Petugas</h2>' +
      '<p style="margin:0;color:var(--color-text-muted);font-size:0.9rem">Masukkan username dan password pelaksana PPID yang terdaftar di server.</p>' +
      "</div>" +
      errHtml +
      '<div class="form-field">' +
      '<label class="form-label" for="admin-login-user">Username</label>' +
      '<input id="admin-login-user" name="username" type="text" class="form-input" autocomplete="username" required>' +
      "</div>" +
      '<div class="form-field">' +
      '<label class="form-label" for="admin-login-pass">Password</label>' +
      '<div class="admin-pass-row">' +
      '<input id="admin-login-pass" name="password" type="password" class="form-input" autocomplete="current-password" required>' +
      '<button type="button" class="btn btn--secondary btn--sm" data-admin-action="toggle-pass" aria-label="Tampilkan atau sembunyikan password">Lihat</button>' +
      "</div>" +
      "</div>" +
      '<button type="submit" class="btn btn--primary' + (adminState.loggingIn ? " btn--loading" : "") + '"' + (adminState.loggingIn ? " disabled" : "") + ">" +
      (adminState.loggingIn ? '<span class="btn__spinner" aria-hidden="true"></span><span>Memverifikasi...</span>' : "<span>Masuk ke Dashboard</span>") +
      "</button>" +
      '<p style="margin:0;font-size:0.8rem;color:var(--color-text-muted)">Sesi aktif berlaku 6 jam dan otomatis terhapus saat tab browser ditutup. Percobaan salah 5 kali mengunci login selama 15 menit.</p>' +
      "</form>" +
      "</div>" +
      "</div>"
    );
  }

  function renderSkeleton() {
    return (
      '<div class="stack-md" aria-label="Memuat data dashboard">' +
      '<div class="grid-4">' +
      '<div class="card skeleton-panel"><div class="skeleton-line skeleton-line--sm"></div><div class="skeleton-line skeleton-line--lg"></div></div>' +
      '<div class="card skeleton-panel"><div class="skeleton-line skeleton-line--sm"></div><div class="skeleton-line skeleton-line--lg"></div></div>' +
      '<div class="card skeleton-panel"><div class="skeleton-line skeleton-line--sm"></div><div class="skeleton-line skeleton-line--lg"></div></div>' +
      '<div class="card skeleton-panel"><div class="skeleton-line skeleton-line--sm"></div><div class="skeleton-line skeleton-line--lg"></div></div>' +
      "</div>" +
      '<div class="card skeleton-panel"><div class="skeleton-line skeleton-line--lg"></div><div class="skeleton-line skeleton-line--md"></div><div class="skeleton-line skeleton-line--md"></div><div class="skeleton-line skeleton-line--sm"></div></div>' +
      "</div>"
    );
  }

  function renderTicketWorkspace(type) {
    var d = adminState.data || {};
    var isKeb = type === "keberatan";
    var allItems = isKeb ? (d.keberatan || []) : (d.permohonan || []);
    var statuses = isKeb ? (d.keberatanStatuses || []) : (d.permohonanStatuses || []);
    var filterStatus = isKeb ? adminState.kebFilterStatus : adminState.permFilterStatus;
    var query = isKeb ? adminState.kebQuery : adminState.permQuery;
    var filtered = filterTickets(allItems, filterStatus, query);

    var selectedKey = isKeb ? adminState.selectedKeberatan : adminState.selectedPermohonan;
    var selectedItem = null;
    for (var s = 0; s < filtered.length; s++) {
      if (filtered[s].ticketNumber === selectedKey) {
        selectedItem = filtered[s];
        break;
      }
    }
    if (!selectedItem && filtered.length > 0) {
      selectedItem = filtered[0];
      if (isKeb) adminState.selectedKeberatan = selectedItem.ticketNumber;
      else adminState.selectedPermohonan = selectedItem.ticketNumber;
    }

    var countDone = 0;
    var countReject = 0;
    var countProcess = 0;
    for (var c = 0; c < allItems.length; c++) {
      var cst = String(allItems[c].status || "").toLowerCase();
      if (cst === "selesai") countDone++;
      else if (cst === "ditolak") countReject++;
      else countProcess++;
    }

    var statusOptsFilter = '<option value="">Semua Status</option>' + statuses.map(function (st) {
      return '<option value="' + esc(st) + '"' + (st === filterStatus ? " selected" : "") + ">" + esc(st) + "</option>";
    }).join("");

    var listHtml = buildTicketListHtml(type, filtered, selectedItem);
    var detailHtml = "";
    if (!selectedItem) {
      detailHtml = '<div class="card"><p style="margin:0;color:var(--color-text-muted)">Pilih salah satu tiket di sisi kiri untuk memeriksa detail dan mengirim jawaban resmi.</p></div>';
    } else {
      var statusOptsForm = statuses.map(function (st) {
        return '<option value="' + esc(st) + '"' + (st === selectedItem.status ? " selected" : "") + ">" + esc(st) + "</option>";
      }).join("");

      var attachUrl = safeUrl(selectedItem.attachmentFolderUrl);
      var attachBtn = attachUrl
        ? '<a class="btn btn--secondary btn--sm" href="' + esc(attachUrl) + '" target="_blank" rel="noopener noreferrer">Buka Folder Lampiran Pemohon (Drive Private)</a>'
        : '<span class="form-hint">Tidak ada folder lampiran pemohon pada tiket ini.</span>';

      var existingAnsUrl = safeUrl(selectedItem.answerLink);
      var existingAnsHint = existingAnsUrl
        ? '<p class="form-hint">Jawaban tersimpan: <a href="' + esc(existingAnsUrl) + '" target="_blank" rel="noopener noreferrer">Buka File Jawaban di Drive</a></p>'
        : "";

      var specificHtml = isKeb
        ? '<p><strong>Terkait Tiket Permohonan:</strong> <span class="mono">' + esc(selectedItem.relatedTicket || "-") + "</span></p>" +
          "<p><strong>Alasan Keberatan:</strong> " + esc(selectedItem.reason || "-") + "</p>" +
          '<p style="grid-column:1/-1"><strong>Kasus Posisi / Uraian:</strong> ' + esc(selectedItem.detail || "-") + "</p>"
        : "<p><strong>Kategori PERKI:</strong> " + esc(selectedItem.category || "-") + "</p>" +
          "<p><strong>Organisasi / Pekerjaan:</strong> " + esc([selectedItem.organization, selectedItem.occupation].filter(Boolean).join(" / ") || "-") + "</p>" +
          '<p><strong>No. Identitas:</strong> <span class="mono">' + esc(selectedItem.identityNumber || "-") + "</span></p>" +
          "<p><strong>Cara Memperoleh / Salinan:</strong> " + esc([selectedItem.obtainMethod, selectedItem.copyMethod].filter(Boolean).join(" | ")) + "</p>" +
          '<p style="grid-column:1/-1"><strong>Alamat:</strong> ' + esc(selectedItem.address || "-") + "</p>" +
          '<p style="grid-column:1/-1"><strong>Rincian Informasi Dimohon:</strong> ' + esc(selectedItem.infoDetail || "-") + "</p>" +
          '<p style="grid-column:1/-1"><strong>Tujuan Penggunaan:</strong> ' + esc(selectedItem.purpose || "-") + "</p>";

      detailHtml =
        '<section class="card stack-md" aria-label="Detail dan tindak lanjut tiket">' +
        '<div class="admin-row-between">' +
        '<div><div class="admin-title-copy"><h2 class="mono" style="margin:0">' + esc(selectedItem.ticketNumber) + '</h2><button type="button" class="btn btn--secondary btn--sm" data-copy-text="' + esc(selectedItem.ticketNumber) + '">Salin Tiket</button></div><p class="form-hint">Masuk: ' + esc(selectedItem.timestamp) + " | Pembaruan: " + esc(selectedItem.updatedAt || "-") + "</p></div>" +
        '<span class="badge ' + badgeClassForStatus(selectedItem.status) + '">' + esc(selectedItem.status) + "</span>" +
        "</div>" +
        '<div class="admin-detail-kv">' +
        "<p><strong>Nama Pemohon:</strong> " + esc(selectedItem.name) + "</p>" +
        "<p><strong>Email:</strong> " + esc(selectedItem.email) + "</p>" +
        '<p><strong>No. HP / WA:</strong> <span class="mono">' + esc(selectedItem.phone || "-") + "</span></p>" +
        "<p><strong>Notifikasi Terakhir:</strong> " + esc(selectedItem.lastNotif || "Belum ada notifikasi status") + "</p>" +
        specificHtml +
        "</div>" +
        "<div>" + attachBtn + "</div>" +
        '<form id="form-admin-ticket" class="stack-sm" data-admin-ticket-type="' + type + '" data-admin-ticket-number="' + esc(selectedItem.ticketNumber) + '">' +
        '<h3 style="margin:0">Tindak Lanjut &amp; Pengiriman Jawaban Resmi</h3>' +
        '<div class="grid-2">' +
        '<div class="form-field"><label class="form-label" for="resp-status">Ubah Status Layanan</label><select id="resp-status" name="status" class="form-select">' + statusOptsForm + "</select></div>" +
        '<div class="form-field"><label class="form-label" for="resp-pdf-file">Unggah File PDF Jawaban (maks. 15 MB)</label><input id="resp-pdf-file" name="pdf_file" type="file" accept=".pdf,application/pdf" class="form-input"><p class="form-hint">Otomatis tersimpan ke folder Restricted <code>Jawaban_Permohonan_Private</code> dan dilampirkan ke email pemohon.</p></div>' +
        "</div>" +
        '<div class="form-field"><label class="form-label" for="resp-answer-link">Atau Tempel Link File PDF Jawaban / Tautan Resmi (Opsional)</label><input id="resp-answer-link" name="answer_link" type="url" class="form-input" placeholder="https://drive.google.com/file/d/.../view" value="' + esc(selectedItem.answerLink || "") + '">' + existingAnsHint + "</div>" +
        '<div class="form-field"><label class="form-label" for="resp-note">Catatan Petugas (tampil di Cek Status publik &amp; email pemohon)</label><textarea id="resp-note" name="status_note" class="form-textarea" required>' + esc(selectedItem.statusNote || "") + "</textarea></div>" +
        '<label class="admin-checkbox-row"><input id="resp-send-email" name="send_email" type="checkbox" checked><span>Kirim email pembaruan status (+ lampiran PDF bila Selesai/Ditolak) ke ' + esc(selectedItem.email) + "</span></label>" +
        '<div><button type="submit" class="btn btn--primary' + (adminState.submittingTicket ? " btn--loading" : "") + '"' + (adminState.submittingTicket ? " disabled" : "") + ">" +
        (adminState.submittingTicket ? '<span class="btn__spinner" aria-hidden="true"></span><span>Menyimpan &amp; Mengirim...</span>' : "<span>Simpan &amp; Kirim Tindak Lanjut</span>") +
        "</button></div>" +
        "</form>" +
        "</section>";
    }

    return (
      '<div class="stack-md">' +
      '<div class="grid-4">' +
      '<div class="metric-tile"><div class="metric-tile__value">' + allItems.length + '</div><div class="metric-tile__label">Total ' + (isKeb ? "Keberatan" : "Permohonan") + "</div></div>" +
      '<div class="metric-tile"><div class="metric-tile__value">' + countProcess + '</div><div class="metric-tile__label">Aktif / Diproses</div></div>' +
      '<div class="metric-tile"><div class="metric-tile__value">' + countDone + '</div><div class="metric-tile__label">Selesai</div></div>' +
      '<div class="metric-tile"><div class="metric-tile__value">' + countReject + '</div><div class="metric-tile__label">Ditolak</div></div>' +
      "</div>" +
      '<div class="card admin-filter-row">' +
      '<div class="form-field"><label class="form-label" for="ticket-search">Cari Nomor Tiket / Nama / Email</label><input id="ticket-search" class="form-input" type="search" data-admin-filter-query="' + type + '" value="' + esc(query) + '" placeholder="Contoh: PPID-2026-0001 atau nama pemohon..."></div>' +
      '<div class="form-field"><label class="form-label" for="ticket-status-filter">Filter Status</label><select id="ticket-status-filter" class="form-select" data-admin-filter-status="' + type + '">' + statusOptsFilter + "</select></div>" +
      "</div>" +
      '<div class="admin-workspace">' +
      '<div id="ticket-list-container">' + listHtml + "</div>" +
      detailHtml +
      "</div>" +
      "</div>"
    );
  }

  function renderFeedbackTab() {
    var d = adminState.data || {};
    var fb = d.feedback || [];
    var sum = d.feedbackSummary || {};
    function fmt(v) { return typeof v === "number" && !isNaN(v) ? v.toFixed(1) + " / 5" : "-"; }
    var matchTxt = typeof sum.matchPct === "number" && !isNaN(sum.matchPct) ? sum.matchPct + "%" : "-";

    var tableHtml = fb.length === 0
      ? '<div class="card card--subtle"><p style="margin:0;color:var(--color-text-muted)">Belum ada penilaian kepuasan dari pemohon.</p></div>'
      : '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Waktu</th><th>Nomor Tiket</th><th>Layanan</th><th>Skor (Umum / Cepat / Mudah)</th><th>Sesuai</th><th>Saran &amp; Masukan</th></tr></thead><tbody>' +
        fb.map(function (r) {
          return "<tr><td>" + esc(r.timestamp) + '</td><td class="mono"><strong>' + esc(r.ticketNumber) + "</strong></td><td>" + esc(r.serviceType) + '</td><td class="mono">' + r.scoreOverall + " / " + r.scoreSpeed + " / " + r.scoreEase + "</td><td>" + esc(r.infoMatch) + "</td><td>" + esc(r.suggestion || "-") + "</td></tr>";
        }).join("") +
        "</tbody></table></div>";

    return (
      '<div class="stack-md">' +
      '<div class="grid-4">' +
      '<div class="metric-tile"><div class="metric-tile__value">' + Number(sum.count || 0) + '</div><div class="metric-tile__label">Jumlah Responden</div></div>' +
      '<div class="metric-tile"><div class="metric-tile__value">' + fmt(sum.avgScore) + '</div><div class="metric-tile__label">Rata-Rata Keseluruhan</div></div>' +
      '<div class="metric-tile"><div class="metric-tile__value">' + fmt(sum.avgSpeed) + " | " + fmt(sum.avgEase) + '</div><div class="metric-tile__label">Kecepatan | Kemudahan</div></div>' +
      '<div class="metric-tile"><div class="metric-tile__value">' + matchTxt + '</div><div class="metric-tile__label">Informasi Sesuai Penuh</div></div>' +
      "</div>" +
      '<section class="card stack-sm">' +
      '<div class="admin-row-between">' +
      '<h2 style="margin:0">Daftar Penilaian &amp; Saran Pemohon (Audit ZI)</h2>' +
      '<button type="button" class="btn btn--primary btn--sm" data-admin-action="export-csv"' + (fb.length === 0 ? " disabled" : "") + ">Unduh CSV Rekap ZI</button>" +
      "</div>" +
      tableHtml +
      "</section>" +
      "</div>"
    );
  }

  function renderCmsTab() {
    var d = adminState.data || {};
    var folders = d.publicFolders || {};
    var folderOpts = Object.keys(folders).map(function (k) {
      return '<option value="' + esc(k) + '">' + esc(folders[k]) + "</option>";
    }).join("");

    var settings = d.settings || [];
    var settingsRowsHtml = settings.map(function (s, idx) {
      var isLong = s.key === "profil_ringkas" || s.key === "maklumat_pelayanan" || s.key === "biaya_layanan";
      var valInput = isLong
        ? '<textarea class="form-textarea" aria-label="Nilai ' + esc(s.key) + '" data-setting-val="' + idx + '">' + esc(s.value) + "</textarea>"
        : '<input class="form-input" type="text" aria-label="Nilai ' + esc(s.key) + '" data-setting-val="' + idx + '" value="' + esc(s.value) + '">';
      var thumb = s.imagePreviewUrl
        ? '<img class="admin-thumb" src="' + esc(s.imagePreviewUrl) + '" alt="Pratinjau ' + esc(s.key) + '" width="64" height="44" referrerpolicy="no-referrer">'
        : "";
      return (
        "<tr>" +
        '<td><strong class="mono">' + esc(s.key) + '</strong><p class="form-hint">' + esc(s.description) + "</p></td>" +
        "<td>" + valInput + "</td>" +
        '<td><div class="stack-xs"><input class="form-input" type="url" aria-label="Link gambar ' + esc(s.key) + '" data-setting-img="' + idx + '" value="' + esc(s.imageLink) + '" placeholder="Opsional: link gambar Drive">' + thumb + "</div></td>" +
        "</tr>"
      );
    }).join("");

    var officials = d.officials || [];
    var officialsHtml = officials.map(function (o) {
      return (
        "<tr>" +
        '<td class="mono">' + o.order + "</td>" +
        "<td><strong>" + esc(o.role) + "</strong><br>" + esc(o.name) + "</td>" +
        "<td>" + esc(o.duty || "-") + "</td>" +
        "<td>" + (o.photoPreviewUrl ? '<img class="admin-thumb" src="' + esc(o.photoPreviewUrl) + '" alt="Foto ' + esc(o.name) + '" width="64" height="44" referrerpolicy="no-referrer">' : "-") + "</td>" +
        '<td><span class="badge ' + (o.active ? "badge--teal" : "badge--amber") + '">' + (o.active ? "Aktif" : "Nonaktif") + "</span></td>" +
        '<td><button type="button" class="btn btn--secondary btn--sm" data-admin-edit-official="' + o.rowNumber + '">Edit</button></td>' +
        "</tr>"
      );
    }).join("");

    var news = d.news || [];
    var newsHtml = news.length === 0
      ? '<tr><td colspan="5" style="color:var(--color-text-muted)">Belum ada berita khusus di Berita_Portal (Beranda otomatis menampilkan berita terbaru BDK Bandung).</td></tr>'
      : news.map(function (n) {
          var safeLink = safeUrl(n.link);
          var titleCell = safeLink
            ? '<a href="' + esc(safeLink) + '" target="_blank" rel="noopener noreferrer">' + esc(n.title) + "</a>"
            : esc(n.title);
          return "<tr><td>" + esc(n.date) + "</td><td>" + esc(n.category) + "</td><td>" + titleCell + '</td><td><span class="badge ' + (n.active ? "badge--teal" : "badge--amber") + '">' + (n.active ? "Aktif" : "Nonaktif") + '</span></td><td><button type="button" class="btn btn--secondary btn--sm" data-admin-edit-berita="' + n.rowNumber + '">Edit</button></td></tr>';
        }).join("");

    var uploadNotice = "";
    if (adminState.lastUploadedAsset) {
      var up = adminState.lastUploadedAsset;
      uploadNotice =
        '<div class="notice-box notice-box--success admin-row-between">' +
        '<span>Berhasil diunggah: <strong>' + esc(up.fileName) + '</strong></span>' +
        '<button type="button" class="btn btn--secondary btn--sm" data-copy-text="' + esc(up.viewUrl) + '">Salin Link Drive</button>' +
        "</div>";
    }

    return (
      '<div class="stack-lg">' +
      uploadNotice +
      '<div class="grid-2">' +
      '<section class="card stack-sm">' +
      '<h2 style="margin:0">1. Unggah Dokumen PDF Publik (Folder 01-07)</h2>' +
      '<p class="form-hint">Dokumen PDF langsung masuk ke Google Drive Publik dan tampil sebagai Embed PDF di portal.</p>' +
      '<form id="form-admin-upload-pdf" class="stack-sm">' +
      '<div class="form-field"><label class="form-label" for="up-pdf-folder">Folder Tujuan</label><select id="up-pdf-folder" name="targetKey" class="form-select">' + folderOpts + "</select></div>" +
      '<div class="form-field"><label class="form-label" for="up-pdf-file">File PDF (maks. 15 MB)</label><input id="up-pdf-file" name="file" type="file" accept=".pdf,application/pdf" class="form-input" required></div>' +
      '<div><button type="submit" class="btn btn--primary' + (adminState.uploadingAsset ? " btn--loading" : "") + '"' + (adminState.uploadingAsset ? " disabled" : "") + ">" +
      (adminState.uploadingAsset ? '<span class="btn__spinner" aria-hidden="true"></span><span>Mengunggah...</span>' : "<span>Unggah PDF ke Drive Publik</span>") +
      "</button></div>" +
      "</form>" +
      "</section>" +
      '<section class="card stack-sm">' +
      '<h2 style="margin:0">2. Unggah Foto Aset Portal (00_Aset_Gambar_Portal)</h2>' +
      '<p class="form-hint">Unggah foto Hero, Kepala BDK, Logo, atau Pejabat (JPG/PNG/WEBP, maks. 5 MB).</p>' +
      '<form id="form-admin-upload-img" class="stack-sm">' +
      '<div class="form-field"><label class="form-label" for="up-img-setting">Pasang Otomatis ke Pengaturan</label><select id="up-img-setting" name="settingKey" class="form-select"><option value="hero_bg_image">Foto Latar Hero Beranda (hero_bg_image)</option><option value="nama_kepala_bdk">Foto Kepala BDK (nama_kepala_bdk)</option><option value="logo_instansi">Logo Instansi (logo_instansi)</option><option value="">Hanya Unggah ke Folder Aset</option></select></div>' +
      '<div class="form-field"><label class="form-label" for="up-img-file">File Gambar</label><input id="up-img-file" name="file" type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" class="form-input" required></div>' +
      '<div><button type="submit" class="btn btn--primary' + (adminState.uploadingAsset ? " btn--loading" : "") + '"' + (adminState.uploadingAsset ? " disabled" : "") + ">" +
      (adminState.uploadingAsset ? '<span class="btn__spinner" aria-hidden="true"></span><span>Mengunggah...</span>' : "<span>Unggah Gambar</span>") +
      "</button></div>" +
      "</form>" +
      "</section>" +
      "</div>" +

      '<section class="card stack-sm">' +
      '<div class="admin-row-between">' +
      '<div><h2 style="margin:0">3. Pengaturan Portal (Pengaturan_Portal)</h2><p class="form-hint">Ubah nama pimpinan, LHKPN, kontak, atau maklumat tanpa menyentuh kode.</p></div>' +
      '<button type="button" class="btn btn--secondary btn--sm" data-admin-action="refresh-cache">Segarkan Cache Portal Publik</button>' +
      "</div>" +
      '<form id="form-admin-settings" class="stack-sm">' +
      '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Kunci Pengaturan</th><th>Nilai Teks</th><th>Link Gambar Drive</th></tr></thead><tbody>' + settingsRowsHtml + "</tbody></table></div>" +
      '<div><button type="submit" class="btn btn--primary' + (adminState.submittingCms ? " btn--loading" : "") + '"' + (adminState.submittingCms ? " disabled" : "") + ">" +
      (adminState.submittingCms ? '<span class="btn__spinner" aria-hidden="true"></span><span>Menyimpan...</span>' : "<span>Simpan Semua Pengaturan</span>") +
      "</button></div>" +
      "</form>" +
      "</section>" +

      '<section class="card stack-md">' +
      '<h2 style="margin:0">4. Struktur Pejabat PPID (Pejabat_PPID)</h2>' +
      '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Urutan</th><th>Jabatan &amp; Nama</th><th>Peran / Tugas</th><th>Foto</th><th>Status</th><th>Aksi</th></tr></thead><tbody>' + officialsHtml + "</tbody></table></div>" +
      '<form id="form-admin-official" class="card card--subtle stack-sm">' +
      '<h3 id="official-form-title" style="margin:0">Tambah / Perbarui Pejabat PPID</h3>' +
      '<input type="hidden" id="off-row" name="rowNumber" value="0">' +
      '<div class="grid-2">' +
      '<div class="form-field"><label class="form-label" for="off-order">Urutan Tampil</label><input id="off-order" name="order" type="number" min="1" class="form-input" value="' + (officials.length + 1) + '"></div>' +
      '<div class="form-field"><label class="form-label" for="off-role">Jabatan PPID</label><input id="off-role" name="role" type="text" class="form-input" required></div>' +
      '<div class="form-field"><label class="form-label" for="off-name">Nama Pejabat</label><input id="off-name" name="name" type="text" class="form-input" required></div>' +
      '<div class="form-field"><label class="form-label" for="off-photo">Link Foto Google Drive (Opsional)</label><input id="off-photo" name="photoLink" type="url" class="form-input"></div>' +
      "</div>" +
      '<div class="form-field"><label class="form-label" for="off-duty">Peran &amp; Tugas</label><input id="off-duty" name="duty" type="text" class="form-input"></div>' +
      '<label class="admin-checkbox-row"><input id="off-active" name="active" type="checkbox" checked><span>Tampilkan di halaman Profil</span></label>' +
      '<div class="action-row"><button type="submit" class="btn btn--primary">Simpan Pejabat</button><button type="button" class="btn btn--secondary" data-admin-action="reset-official">Reset Form</button></div>' +
      "</form>" +
      "</section>" +

      '<section class="card stack-md">' +
      '<h2 style="margin:0">5. Berita Khusus PPID (Berita_Portal)</h2>' +
      '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Tanggal</th><th>Kategori</th><th>Judul</th><th>Status</th><th>Aksi</th></tr></thead><tbody>' + newsHtml + "</tbody></table></div>" +
      '<form id="form-admin-berita" class="card card--subtle stack-sm">' +
      '<h3 id="berita-form-title" style="margin:0">Tambah / Perbarui Berita Khusus</h3>' +
      '<input type="hidden" id="ber-row" name="rowNumber" value="0">' +
      '<div class="grid-2">' +
      '<div class="form-field"><label class="form-label" for="ber-date">Tanggal Tampil</label><input id="ber-date" name="date" type="text" class="form-input" placeholder="30 Des 2026"></div>' +
      '<div class="form-field"><label class="form-label" for="ber-cat">Kategori</label><input id="ber-cat" name="category" type="text" class="form-input" value="Berita"></div>' +
      '<div class="form-field"><label class="form-label" for="ber-title">Judul Berita</label><input id="ber-title" name="title" type="text" class="form-input" required></div>' +
      '<div class="form-field"><label class="form-label" for="ber-link">URL Artikel Berita (https://...)</label><input id="ber-link" name="link" type="url" class="form-input" required></div>' +
      "</div>" +
      '<div class="form-field"><label class="form-label" for="ber-img">Link Gambar Thumbnail (Opsional)</label><input id="ber-img" name="imageLink" type="url" class="form-input"></div>' +
      '<div class="form-field"><label class="form-label" for="ber-excerpt">Ringkasan Singkat</label><textarea id="ber-excerpt" name="excerpt" class="form-textarea"></textarea></div>' +
      '<label class="admin-checkbox-row"><input id="ber-active" name="active" type="checkbox" checked><span>Tampilkan di Beranda</span></label>' +
      '<div class="action-row"><button type="submit" class="btn btn--primary">Simpan Berita</button><button type="button" class="btn btn--secondary" data-admin-action="reset-berita">Reset Form</button></div>' +
      "</form>" +
      "</section>" +

      '<section class="card stack-sm">' +
      '<h2 style="margin:0">6. Keamanan Akun Admin (Ganti Username / Password)</h2>' +
      '<p class="form-hint">Kredensial disimpan sebagai hash SHA-256 terenkripsi di server Apps Script, tidak pernah tampil di kode website.</p>' +
      '<form id="form-admin-creds" class="stack-sm" autocomplete="off">' +
      '<div class="grid-3">' +
      '<div class="form-field"><label class="form-label" for="cred-cur-pass">Password Saat Ini</label><input id="cred-cur-pass" name="currentPassword" type="password" class="form-input" required></div>' +
      '<div class="form-field"><label class="form-label" for="cred-new-user">Username Baru (Opsional)</label><input id="cred-new-user" name="newUsername" type="text" class="form-input" placeholder="Kosongkan jika tetap"></div>' +
      '<div class="form-field"><label class="form-label" for="cred-new-pass">Password Baru (min. 8 karakter)</label><input id="cred-new-pass" name="newPassword" type="password" class="form-input" minlength="8" required></div>' +
      "</div>" +
      '<div><button type="submit" class="btn btn--primary' + (adminState.changingCreds ? " btn--loading" : "") + '"' + (adminState.changingCreds ? " disabled" : "") + ">" +
      (adminState.changingCreds ? '<span class="btn__spinner" aria-hidden="true"></span><span>Memperbarui...</span>' : "<span>Perbarui Kredensial Admin</span>") +
      "</button></div>" +
      "</form>" +
      "</section>" +
      "</div>"
    );
  }

  function renderDashboardView() {
    var d = adminState.data || {};
    var permCount = (d.permohonan || []).length;
    var kebCount = (d.keberatan || []).length;
    var fbCount = (d.feedback || []).length;
    var quotaText = typeof d.remainingMailQuota === "number" ? ("Kuota Email: " + d.remainingMailQuota + "/hari") : "Kuota Email: -";

    var bodyHtml = "";
    if (adminState.loading && !adminState.data) {
      bodyHtml = renderSkeleton();
    } else if (!adminState.data) {
      bodyHtml = '<div class="card"><p style="margin:0;color:var(--color-danger)">Data dashboard belum termuat. Klik tombol <strong>Segarkan Data</strong> di atas.</p></div>';
    } else if (adminState.activeTab === "keberatan") {
      bodyHtml = renderTicketWorkspace("keberatan");
    } else if (adminState.activeTab === "feedback") {
      bodyHtml = renderFeedbackTab();
    } else if (adminState.activeTab === "cms") {
      bodyHtml = renderCmsTab();
    } else {
      bodyHtml = renderTicketWorkspace("permohonan");
    }

    var tabs = [
      { id: "permohonan", label: "Permohonan Informasi", count: permCount },
      { id: "keberatan", label: "Pengajuan Keberatan", count: kebCount },
      { id: "feedback", label: "Feedback & Rekap ZI", count: fbCount },
      { id: "cms", label: "Pengaturan Portal & Media", count: null }
    ];
    var tabsHtml = '<div class="tabs-bar" role="tablist" aria-label="Menu Dashboard Pelaksana PPID">';
    for (var i = 0; i < tabs.length; i++) {
      var t = tabs[i];
      var active = adminState.activeTab === t.id;
      tabsHtml +=
        '<button type="button" role="tab" class="tab-btn' + (active ? " is-active" : "") + '" aria-selected="' + (active ? "true" : "false") + '" data-admin-tab="' + t.id + '">' +
        esc(t.label) +
        (t.count !== null ? ' <span class="badge badge--neutral mono">' + t.count + "</span>" : "") +
        "</button>";
    }
    tabsHtml += "</div>";

    return (
      '<section class="page-header"><div class="container admin-row-between">' +
      '<div><div class="page-header__meta"><span class="pixel-tag">DASHBOARD PELAKSANA</span><span class="badge badge--teal mono">' + esc(adminState.username) + '</span><span class="badge badge--neutral mono">' + esc(quotaText) + "</span></div>" +
      "<h1>Panel Operasional PPID BDK Bandung</h1></div>" +
      '<div class="action-row">' +
      '<button type="button" class="btn btn--secondary btn--sm" data-admin-action="reload">Segarkan Data</button>' +
      '<button type="button" class="btn btn--secondary btn--sm" data-admin-action="logout">Keluar</button>' +
      "</div>" +
      "</div></section>" +
      '<div class="container page-shell stack-md">' +
      tabsHtml +
      '<div id="admin-tab-panel" role="tabpanel">' + bodyHtml + "</div>" +
      "</div>"
    );
  }

  function render(route) {
    loadStoredSession();
    if (route && route.tab) adminState.activeTab = route.tab;
    if (!adminState.token) return renderLoginView();
    return renderDashboardView();
  }

  function exportFeedbackCsv() {
    var fb = (adminState.data && adminState.data.feedback) || [];
    var header = ["Timestamp", "Nomor_Tiket", "Jenis_Layanan", "Skor_Keseluruhan", "Skor_Kecepatan", "Skor_Kemudahan", "Informasi_Sesuai", "Saran_Masukan"];
    var lines = [header.join(",")];
    for (var i = 0; i < fb.length; i++) {
      var r = fb[i];
      lines.push([
        csvCell(r.timestamp), csvCell(r.ticketNumber), csvCell(r.serviceType),
        csvCell(r.scoreOverall), csvCell(r.scoreSpeed), csvCell(r.scoreEase),
        csvCell(r.infoMatch), csvCell(r.suggestion)
      ].join(","));
    }
    var blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "rekap-feedback-ppid-bdk-bandung.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast("success", "CSV Rekap ZI diunduh", "File siap dibuka di Microsoft Excel.");
  }

  function mount(appEl, config, rerenderFn) {
    if (!appEl) return;
    loadStoredSession();

    function fetchBootstrap(showToast) {
      if (!adminState.token) return;
      adminState.loading = true;
      rerenderFn();
      postAdminApi(config, "bootstrap", {}).then(function (res) {
        adminState.loading = false;
        if (!res || !res.ok) {
          toast("error", "Gagal memuat dashboard", (res && res.error) || "Periksa koneksi.");
          rerenderFn();
          return;
        }
        adminState.data = res;
        if (res.username) saveStoredSession(adminState.token, res.username);
        if (showToast) toast("success", "Data disegarkan", "Seluruh data terbaru dari Sheets telah dimuat.");
        rerenderFn();
      }).catch(function (err) {
        adminState.loading = false;
        toast("error", "Koneksi bermasalah", err.message);
        rerenderFn();
      });
    }

    if (adminState.token && !adminState.data && !adminState.loading) {
      fetchBootstrap(false);
    }

    if (appEl.__ppidAdminBound) return;
    appEl.__ppidAdminBound = true;

    appEl.addEventListener("click", function (e) {
      var tabBtn = e.target.closest("[data-admin-tab]");
      if (tabBtn) {
        var nextTab = tabBtn.getAttribute("data-admin-tab") || "permohonan";
        adminState.activeTab = nextTab;
        if (root.location && root.location.hash !== "#admin/" + nextTab) {
          root.location.hash = "#admin/" + nextTab;
        } else {
          rerenderFn();
        }
        return;
      }

      var ticketBtn = e.target.closest("[data-admin-select-ticket]");
      if (ticketBtn) {
        var tType = ticketBtn.getAttribute("data-admin-ticket-type");
        var tNum = ticketBtn.getAttribute("data-admin-select-ticket");
        if (tType === "keberatan") adminState.selectedKeberatan = tNum;
        else adminState.selectedPermohonan = tNum;
        rerenderFn();
        return;
      }

      var editOff = e.target.closest("[data-admin-edit-official]");
      if (editOff && adminState.data) {
        var rowNum = Number(editOff.getAttribute("data-admin-edit-official"));
        var list = adminState.data.officials || [];
        for (var i = 0; i < list.length; i++) {
          if (list[i].rowNumber === rowNum) {
            document.getElementById("off-row").value = String(list[i].rowNumber);
            document.getElementById("off-order").value = String(list[i].order);
            document.getElementById("off-role").value = list[i].role || "";
            document.getElementById("off-name").value = list[i].name || "";
            document.getElementById("off-duty").value = list[i].duty || "";
            document.getElementById("off-photo").value = list[i].photoLink || "";
            document.getElementById("off-active").checked = !!list[i].active;
            document.getElementById("official-form-title").textContent = "Edit Pejabat PPID (Baris " + list[i].rowNumber + ")";
            document.getElementById("off-role").focus();
            break;
          }
        }
        return;
      }

      var editBer = e.target.closest("[data-admin-edit-berita]");
      if (editBer && adminState.data) {
        var bRow = Number(editBer.getAttribute("data-admin-edit-berita"));
        var bList = adminState.data.news || [];
        for (var b = 0; b < bList.length; b++) {
          if (bList[b].rowNumber === bRow) {
            document.getElementById("ber-row").value = String(bList[b].rowNumber);
            document.getElementById("ber-date").value = bList[b].date || "";
            document.getElementById("ber-cat").value = bList[b].category || "";
            document.getElementById("ber-title").value = bList[b].title || "";
            document.getElementById("ber-link").value = bList[b].link || "";
            document.getElementById("ber-img").value = bList[b].imageLink || "";
            document.getElementById("ber-excerpt").value = bList[b].excerpt || "";
            document.getElementById("ber-active").checked = !!bList[b].active;
            document.getElementById("berita-form-title").textContent = "Edit Berita Khusus (Baris " + bList[b].rowNumber + ")";
            document.getElementById("ber-title").focus();
            break;
          }
        }
        return;
      }

      var actBtn = e.target.closest("[data-admin-action]");
      if (!actBtn) return;
      var act = actBtn.getAttribute("data-admin-action");
      if (act === "toggle-pass") {
        var pInp = document.getElementById("admin-login-pass");
        if (pInp) {
          var show = pInp.type === "password";
          pInp.type = show ? "text" : "password";
          actBtn.textContent = show ? "Sembunyikan" : "Lihat";
        }
      } else if (act === "reload") {
        fetchBootstrap(true);
      } else if (act === "logout") {
        postAdminApi(config, "logout", {}).catch(function () {});
        clearSession();
        toast("info", "Sesi diakhiri", "Anda telah keluar dari Dashboard Pelaksana.");
        rerenderFn();
      } else if (act === "export-csv") {
        exportFeedbackCsv();
      } else if (act === "refresh-cache") {
        postAdminApi(config, "refreshPublicPortalCache", {}).then(function () {
          toast("success", "Cache disegarkan", "Portal publik akan menampilkan perubahan terbaru.");
        }).catch(function (err) {
          toast("error", "Gagal menyegarkan cache", err.message);
        });
      } else if (act === "reset-official") {
        document.getElementById("off-row").value = "0";
        document.getElementById("form-admin-official").reset();
        document.getElementById("official-form-title").textContent = "Tambah / Perbarui Pejabat PPID";
      } else if (act === "reset-berita") {
        document.getElementById("ber-row").value = "0";
        document.getElementById("form-admin-berita").reset();
        document.getElementById("berita-form-title").textContent = "Tambah / Perbarui Berita Khusus";
      }
    });

    appEl.addEventListener("input", function (e) {
      var qType = e.target.getAttribute("data-admin-filter-query");
      if (!qType) return;
      if (qType === "keberatan") adminState.kebQuery = e.target.value;
      else adminState.permQuery = e.target.value;
      var listBox = document.getElementById("ticket-list-container");
      if (listBox && adminState.data) {
        var isKeb = qType === "keberatan";
        var allItems = isKeb ? (adminState.data.keberatan || []) : (adminState.data.permohonan || []);
        var fStatus = isKeb ? adminState.kebFilterStatus : adminState.permFilterStatus;
        var filtered = filterTickets(allItems, fStatus, e.target.value);
        var selKey = isKeb ? adminState.selectedKeberatan : adminState.selectedPermohonan;
        var selObj = null;
        for (var k = 0; k < allItems.length; k++) {
          if (allItems[k].ticketNumber === selKey) { selObj = allItems[k]; break; }
        }
        listBox.innerHTML = buildTicketListHtml(qType, filtered, selObj);
      }
    });

    appEl.addEventListener("change", function (e) {
      var sType = e.target.getAttribute("data-admin-filter-status");
      if (!sType) return;
      if (sType === "keberatan") adminState.kebFilterStatus = e.target.value;
      else adminState.permFilterStatus = e.target.value;
      rerenderFn();
    });

    appEl.addEventListener("submit", function (e) {
      var form = e.target;
      if (!form || !form.id || form.id.indexOf("form-admin-") !== 0) return;
      e.preventDefault();

      if (form.id === "form-admin-login") {
        if (adminState.loggingIn) return;
        var uVal = document.getElementById("admin-login-user").value;
        var pVal = document.getElementById("admin-login-pass").value;
        adminState.loggingIn = true;
        adminState.loginError = "";
        rerenderFn();
        postAdminApi(config, "login", { username: uVal, password: pVal }).then(function (res) {
          adminState.loggingIn = false;
          if (!res || !res.ok || !res.token) {
            adminState.loginError = (res && res.error) || "Username atau password salah.";
            rerenderFn();
            return;
          }
          saveStoredSession(res.token, res.username);
          toast("success", "Berhasil masuk", "Selamat datang, " + res.username + ".");
          fetchBootstrap(false);
        }).catch(function (err) {
          adminState.loggingIn = false;
          adminState.loginError = err.message;
          rerenderFn();
        });
        return;
      }

      if (form.id === "form-admin-ticket") {
        if (adminState.submittingTicket) return;
        var tType = form.getAttribute("data-admin-ticket-type");
        var tNum = form.getAttribute("data-admin-ticket-number");
        var nextStatus = document.getElementById("resp-status").value;
        var fileInput = document.getElementById("resp-pdf-file");
        var file = fileInput && fileInput.files && fileInput.files[0];
        if (file && file.size > 15 * 1024 * 1024) {
          toast("error", "PDF terlalu besar", "Ukuran maksimal lampiran PDF adalah 15 MB.");
          return;
        }
        var payload = {
          type: tType,
          ticketNumber: tNum,
          status: nextStatus,
          statusNote: document.getElementById("resp-note").value,
          answerLink: document.getElementById("resp-answer-link").value,
          sendEmail: document.getElementById("resp-send-email").checked
        };

        // Optimistic UI: reflect next status immediately while server confirms
        var listRef = adminState.data && (tType === "keberatan" ? adminState.data.keberatan : adminState.data.permohonan);
        var prevStatus = "";
        if (listRef) {
          for (var oi = 0; oi < listRef.length; oi++) {
            if (listRef[oi].ticketNumber === tNum) {
              prevStatus = listRef[oi].status;
              listRef[oi].status = nextStatus;
              break;
            }
          }
        }

        adminState.submittingTicket = true;
        rerenderFn();

        var filePromise = file
          ? readFileAsBase64(file).then(function (b64) { return { name: file.name, mimeType: file.type || "application/pdf", base64: b64 }; })
          : Promise.resolve(null);

        filePromise.then(function (pdfUpload) {
          if (pdfUpload) payload.pdfUpload = pdfUpload;
          return postAdminApi(config, "updateTicketResponse", payload);
        }).then(function (res) {
          adminState.submittingTicket = false;
          if (!res || !res.ok) {
            if (listRef && prevStatus) {
              for (var rj = 0; rj < listRef.length; rj++) {
                if (listRef[rj].ticketNumber === tNum) { listRef[rj].status = prevStatus; break; }
              }
            }
            toast("error", "Gagal menyimpan tindak lanjut", (res && res.error) || "Coba lagi.");
            rerenderFn();
            return;
          }
          toast(res.emailSent || !payload.sendEmail ? "success" : "error", "Tiket " + res.ticketNumber + " diperbarui", res.notifText || ("Status: " + res.status));
          fetchBootstrap(false);
        }).catch(function (err) {
          adminState.submittingTicket = false;
          toast("error", "Gagal memproses tiket", err.message);
          rerenderFn();
        });
        return;
      }

      if (form.id === "form-admin-upload-pdf" || form.id === "form-admin-upload-img") {
        if (adminState.uploadingAsset) return;
        var isImg = form.id === "form-admin-upload-img";
        var fInput = document.getElementById(isImg ? "up-img-file" : "up-pdf-file");
        var upFile = fInput && fInput.files && fInput.files[0];
        if (!upFile) {
          toast("error", "Berkas belum dipilih", "Pilih file terlebih dahulu.");
          return;
        }
        var maxBytes = isImg ? (5 * 1024 * 1024) : (15 * 1024 * 1024);
        if (upFile.size > maxBytes) {
          toast("error", "File terlalu besar", "Maksimal " + (isImg ? "5 MB" : "15 MB") + ".");
          return;
        }
        adminState.uploadingAsset = true;
        rerenderFn();
        readFileAsBase64(upFile).then(function (b64) {
          return postAdminApi(config, "uploadDriveAsset", {
            targetKey: isImg ? "assets" : document.getElementById("up-pdf-folder").value,
            settingKey: isImg ? document.getElementById("up-img-setting").value : "",
            name: upFile.name,
            mimeType: upFile.type,
            base64: b64
          });
        }).then(function (res) {
          adminState.uploadingAsset = false;
          if (!res || !res.ok) {
            toast("error", "Gagal mengunggah", (res && res.error) || "Coba lagi.");
            rerenderFn();
            return;
          }
          adminState.lastUploadedAsset = res;
          toast("success", "Berkas terunggah", res.fileName + " berhasil disimpan ke Drive Publik.");
          fetchBootstrap(false);
        }).catch(function (err) {
          adminState.uploadingAsset = false;
          toast("error", "Gagal mengunggah", err.message);
          rerenderFn();
        });
        return;
      }

      if (form.id === "form-admin-settings") {
        if (adminState.submittingCms) return;
        var settings = (adminState.data && adminState.data.settings) || [];
        var updates = [];
        for (var si = 0; si < settings.length; si++) {
          var vEl = form.querySelector('[data-setting-val="' + si + '"]');
          var iEl = form.querySelector('[data-setting-img="' + si + '"]');
          updates.push({
            key: settings[si].key,
            value: vEl ? vEl.value : settings[si].value,
            imageLink: iEl ? iEl.value : settings[si].imageLink,
            description: settings[si].description
          });
        }
        adminState.submittingCms = true;
        rerenderFn();
        postAdminApi(config, "savePortalSettings", { updates: updates }).then(function (res) {
          adminState.submittingCms = false;
          if (!res || !res.ok) {
            toast("error", "Gagal menyimpan pengaturan", (res && res.error) || "Coba lagi.");
            rerenderFn();
            return;
          }
          toast("success", "Pengaturan tersimpan", res.updatedCount + " baris diperbarui.");
          fetchBootstrap(false);
        }).catch(function (err) {
          adminState.submittingCms = false;
          toast("error", "Gagal menyimpan", err.message);
          rerenderFn();
        });
        return;
      }

      if (form.id === "form-admin-official") {
        if (adminState.submittingCms) return;
        var offPayload = {
          rowNumber: Number(document.getElementById("off-row").value || 0),
          order: Number(document.getElementById("off-order").value || 1),
          role: document.getElementById("off-role").value,
          name: document.getElementById("off-name").value,
          duty: document.getElementById("off-duty").value,
          photoLink: document.getElementById("off-photo").value,
          active: document.getElementById("off-active").checked
        };
        adminState.submittingCms = true;
        var offBtn = form.querySelector('button[type="submit"]');
        if (offBtn) offBtn.disabled = true;
        postAdminApi(config, "saveOfficialRecord", offPayload).then(function (res) {
          adminState.submittingCms = false;
          if (offBtn) offBtn.disabled = false;
          if (!res || !res.ok) {
            toast("error", "Gagal menyimpan pejabat", (res && res.error) || "Coba lagi.");
            return;
          }
          toast("success", "Pejabat PPID disimpan", "Struktur pejabat telah diperbarui.");
          fetchBootstrap(false);
        }).catch(function (err) {
          adminState.submittingCms = false;
          if (offBtn) offBtn.disabled = false;
          toast("error", "Gagal menyimpan", err.message);
        });
        return;
      }

      if (form.id === "form-admin-berita") {
        if (adminState.submittingCms) return;
        var berPayload = {
          rowNumber: Number(document.getElementById("ber-row").value || 0),
          date: document.getElementById("ber-date").value,
          category: document.getElementById("ber-cat").value,
          title: document.getElementById("ber-title").value,
          link: document.getElementById("ber-link").value,
          imageLink: document.getElementById("ber-img").value,
          excerpt: document.getElementById("ber-excerpt").value,
          active: document.getElementById("ber-active").checked
        };
        adminState.submittingCms = true;
        var berBtn = form.querySelector('button[type="submit"]');
        if (berBtn) berBtn.disabled = true;
        postAdminApi(config, "saveBeritaRecord", berPayload).then(function (res) {
          adminState.submittingCms = false;
          if (berBtn) berBtn.disabled = false;
          if (!res || !res.ok) {
            toast("error", "Gagal menyimpan berita", (res && res.error) || "Coba lagi.");
            return;
          }
          toast("success", "Berita disimpan", "Berita khusus PPID telah diperbarui.");
          fetchBootstrap(false);
        }).catch(function (err) {
          adminState.submittingCms = false;
          if (berBtn) berBtn.disabled = false;
          toast("error", "Gagal menyimpan", err.message);
        });
        return;
      }

      if (form.id === "form-admin-creds") {
        if (adminState.changingCreds) return;
        var credPayload = {
          currentPassword: document.getElementById("cred-cur-pass").value,
          newUsername: document.getElementById("cred-new-user").value,
          newPassword: document.getElementById("cred-new-pass").value
        };
        adminState.changingCreds = true;
        rerenderFn();
        postAdminApi(config, "changeCredentials", credPayload).then(function (res) {
          adminState.changingCreds = false;
          if (!res || !res.ok) {
            toast("error", "Gagal mengubah kredensial", (res && res.error) || "Coba lagi.");
            rerenderFn();
            return;
          }
          saveStoredSession(res.token, res.username);
          toast("success", "Kredensial diperbarui", "Username/password baru aktif sekarang.");
          rerenderFn();
        }).catch(function (err) {
          adminState.changingCreds = false;
          toast("error", "Gagal mengubah kredensial", err.message);
          rerenderFn();
        });
      }
    });
  }

  root.PPIDAdmin = {
    render: render,
    mount: mount,
    csvCell: csvCell
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = root.PPIDAdmin;
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
