(function (root) {
  "use strict";

  function getConfig() {
    return root.PPID_CONFIG || {};
  }

  function getUtils() {
    return root.PPIDUtils || {};
  }

  function safeUrl(url) {
    var s = String(url || "").trim();
    if (/^https?:\/\//i.test(s)) return s;
    return "#";
  }

  function iconSvg(name) {
    var icons = {
      doc: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
      eye: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
      download: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
      search: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
      check: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
      alert: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
      refresh: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>',
      external: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>'
    };
    return icons[name] || "";
  }

  function folderTitleMap(config) {
    var map = {};
    var folders = (config && config.FOLDERS) || [];
    for (var i = 0; i < folders.length; i++) {
      map[folders[i].key] = folders[i].shortTitle || folders[i].title;
    }
    return map;
  }

  function findFolderMeta(config, key) {
    var folders = (config && config.FOLDERS) || [];
    for (var i = 0; i < folders.length; i++) {
      if (folders[i].key === key) return folders[i];
    }
    return { key: key, title: key, shortTitle: key, description: "", emptyMessage: "Belum ada dokumen tersedia." };
  }

  function renderDocumentsList(docs, folderMeta, options) {
    var u = getUtils();
    var esc = u.escapeHtml;
    var opts = options || {};
    var list = Array.isArray(docs) ? docs : [];

    if (list.length === 0) {
      var emptyMsg = (opts.customEmptyMessage) || (folderMeta && folderMeta.emptyMessage) || "Belum ada dokumen pada kategori ini.";
      return (
        '<div class="notice-box notice-box--info" role="status">' +
        "<p style=\"margin:0\"><strong>Status Dokumen:</strong> " + esc(emptyMsg) + "</p>" +
        "</div>"
      );
    }

    var titleMap = opts.folderTitles || {};
    var html = '<ul class="doc-list">';
    for (var i = 0; i < list.length; i++) {
      var d = list[i] || {};
      var docName = esc(d.name || "Dokumen tanpa judul");
      var sizeText = esc(u.formatFileSize(d.sizeBytes || 0));
      var dateText = esc(u.formatDateId(d.updatedAt));
      var vUrl = esc(safeUrl(d.viewUrl));
      var dlUrl = esc(safeUrl(d.downloadUrl || d.viewUrl));
      var catBadge = opts.showFolderBadge && d.folderKey
        ? '<span class="badge badge--teal">' + esc(titleMap[d.folderKey] || d.folderKey) + "</span>"
        : "";

      html +=
        '<li class="doc-item">' +
        '<div class="doc-item__info">' +
        '<p class="doc-item__name">' + iconSvg("doc") + " " + docName + "</p>" +
        '<div class="doc-item__meta">' +
        catBadge +
        "<span>Diperbarui: " + dateText + "</span>" +
        '<span class="mono">Ukuran: ' + sizeText + "</span>" +
        "</div>" +
        "</div>" +
        '<div class="doc-item__actions">' +
        '<a class="btn btn--secondary btn--sm" href="' + vUrl + '" target="_blank" rel="noopener noreferrer">' +
        iconSvg("eye") + ' <span>Lihat</span><span class="sr-only"> ' + docName + "</span></a>" +
        '<a class="btn btn--primary btn--sm" href="' + dlUrl + '" target="_blank" rel="noopener noreferrer">' +
        iconSvg("download") + ' <span>Unduh</span><span class="sr-only"> ' + docName + "</span></a>" +
        "</div>" +
        "</li>";
    }
    html += "</ul>";
    return html;
  }

  function renderPreviewBanner(state) {
    if (!state.previewMode && !state.error) return "";
    if (state.error) {
      return (
        '<div class="notice-box notice-box--error stack-sm" role="alert">' +
        "<p style=\"margin:0\"><strong>Gagal memuat data server:</strong> " + getUtils().escapeHtml(state.error) + "</p>" +
        '<div><button type="button" class="btn btn--secondary btn--sm" data-action="refresh-data">' + iconSvg("refresh") + " Coba Muat Ulang</button></div>" +
        "</div>"
      );
    }
    return (
      '<div class="notice-box notice-box--warning" role="status">' +
      "<p style=\"margin:0\"><strong>Mode Pratinjau Konfigurasi:</strong> <code>API_BASE_URL</code> di <code>frontend/config.js</code> belum diisi URL deployment Apps Script (<code>/exec</code>). Struktur 6 Rumah sudah aktif; dokumen Drive dan pengiriman form akan aktif setelah URL API terpasang.</p>" +
      "</div>"
    );
  }

  function renderBeranda(state, config) {
    var u = getUtils();
    var esc = u.escapeHtml;
    var inst = config.INSTITUTION || {};
    var svc = config.SERVICE_INFO || {};
    var links = config.LINKS || {};
    var titleMap = folderTitleMap(config);
    var query = String(state.searchQuery || "").trim();
    var searchResults = query ? u.filterDocuments(state.folders, query) : [];

    var searchHtml = "";
    if (query) {
      searchHtml =
        '<div class="stack-sm" style="margin-top:16px">' +
        "<p style=\"margin:0;font-weight:700\">Hasil pencarian untuk &ldquo;" + esc(query) + "&rdquo; (" + searchResults.length + " dokumen):</p>" +
        renderDocumentsList(searchResults, null, {
          showFolderBadge: true,
          folderTitles: titleMap,
          customEmptyMessage: "Tidak ditemukan dokumen yang cocok dengan kata kunci tersebut. Coba kata kunci lain seperti SK, DIP, DIPA, SOP, atau Laporan."
        }) +
        "</div>";
    }

    var shortcutKeys = ["dip", "berkala", "sertaMerta", "setiapSaat", "dikecualikan", "laporan"];
    var shortcutsHtml = '<div class="grid-cards">';
    for (var i = 0; i < shortcutKeys.length; i++) {
      var k = shortcutKeys[i];
      if (k === "dikecualikan") {
        shortcutsHtml +=
          '<a class="shortcut-card" href="#informasi/dikecualikan">' +
          '<div class="shortcut-card__head"><strong>Informasi Dikecualikan</strong><span class="badge badge--amber">Pasal 17 UU KIP</span></div>' +
          "<p style=\"margin:0;font-size:0.93rem;color:var(--color-text-muted)\">Penjelasan hukum &amp; daftar jenis informasi yang dikecualikan berdasarkan uji konsekuensi.</p>" +
          "</a>";
        continue;
      }
      var meta = findFolderMeta(config, k);
      var count = Array.isArray(state.folders[k]) ? state.folders[k].length : 0;
      var href = k === "laporan" ? "#laporan" : "#informasi/" + k;
      shortcutsHtml +=
        '<a class="shortcut-card" href="' + href + '">' +
        '<div class="shortcut-card__head"><strong>' + esc(meta.title) + '</strong><span class="badge badge--teal mono">' + count + " file</span></div>" +
        '<p style="margin:0;font-size:0.93rem;color:var(--color-text-muted)">' + esc(meta.description) + "</p>" +
        "</a>";
    }
    shortcutsHtml += "</div>";

    return (
      '<div class="stack-lg">' +
      renderPreviewBanner(state) +
      '<section class="hero">' +
      '<span class="eyebrow">' + esc(inst.ministry) + " &bull; " + esc(inst.unitName) + "</span>" +
      "<h1>" + esc(inst.ppidTitle) + "</h1>" +
      '<p class="prose-measure" style="margin:0;color:var(--color-text-secondary)">' +
      esc(inst.tagline) + ". Portal ini menyediakan akses informasi publik serta layanan permohonan dan keberatan informasi secara daring sesuai UU No. 14 Tahun 2008." +
      "</p>" +
      '<div class="hero__actions">' +
      '<a class="btn btn--primary" href="#permohonan">Ajukan Permohonan Informasi</a>' +
      '<a class="btn btn--secondary" href="#informasi">Jelajahi Daftar Informasi Publik</a>' +
      '<a class="btn btn--secondary" href="#permohonan/status">Cek Status Tiket</a>' +
      "</div>" +
      "</section>" +
      '<section class="card stack-sm" aria-labelledby="search-heading">' +
      '<h2 id="search-heading">Pencarian Dokumen Informasi Publik</h2>' +
      '<form id="global-search-form" class="search-bar" role="search">' +
      '<div class="field search-bar__input-wrap">' +
      '<label class="field__label" for="global-search-input">Cari nama dokumen lintas seluruh kategori PPID</label>' +
      '<input id="global-search-input" class="input" type="search" value="' + esc(state.searchQuery) + '" placeholder="Contoh: SK PPID, DIP, DIPA, LKJiP, SOP, SKM...">' +
      "</div>" +
      '<button type="submit" class="btn btn--primary">' + iconSvg("search") + " <span>Cari Dokumen</span></button>" +
      (query ? '<button type="button" class="btn btn--secondary" data-action="clear-search">Reset</button>' : "") +
      "</form>" +
      searchHtml +
      "</section>" +
      '<section class="stack-sm" aria-labelledby="shortcuts-heading">' +
      '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px">' +
      '<h2 id="shortcuts-heading" style="margin:0">Akses Cepat Kategori Informasi</h2>' +
      '<button type="button" class="btn btn--secondary btn--sm" data-action="refresh-data">' + iconSvg("refresh") + " <span>Segarkan Data Drive</span></button>" +
      "</div>" +
      shortcutsHtml +
      "</section>" +
      '<section class="grid-2" aria-label="Ringkasan standar layanan dan kontak">' +
      '<div class="card stack-sm">' +
      "<h3>Standar Biaya &amp; Jangka Waktu</h3>" +
      '<p style="margin:0"><strong>Biaya Layanan:</strong> ' + esc(svc.cost) + "</p>" +
      '<p style="margin:0"><strong>Waktu Tanggapan Permohonan:</strong> ' + esc(svc.responseSla) + "</p>" +
      '<p style="margin:0"><strong>Waktu Layanan Keberatan:</strong> ' + esc(svc.objectionSla) + "</p>" +
      '<div><a href="#standar-layanan">Lihat Maklumat &amp; Alur Lengkap</a></div>' +
      "</div>" +
      '<div class="card stack-sm">' +
      "<h3>Meja Layanan &amp; Tautan Resmi</h3>" +
      '<p style="margin:0"><strong>Alamat:</strong> ' + esc(svc.address) + "</p>" +
      '<p style="margin:0"><strong>Jam Layanan:</strong> ' + esc(svc.serviceHours) + "</p>" +
      '<p style="margin:0"><strong>Email PPID:</strong> ' + esc(svc.email) + " | <strong>WA/Telp:</strong> " + esc(svc.whatsapp) + "</p>" +
      '<div style="display:flex;flex-wrap:wrap;gap:12px">' +
      '<a href="' + esc(safeUrl(links.mainSite)) + '" target="_blank" rel="noopener noreferrer">Website BDK Bandung ' + iconSvg("external") + "</a>" +
      '<a href="' + esc(safeUrl(links.ppidKemenag)) + '" target="_blank" rel="noopener noreferrer">PPID Utama Kemenag ' + iconSvg("external") + "</a>" +
      "</div>" +
      "</div>" +
      "</section>" +
      "</div>"
    );
  }

  function renderProfil(state, config) {
    var esc = getUtils().escapeHtml;
    var inst = config.INSTITUTION || {};
    var officials = config.OFFICIALS || [];
    var folderMeta = findFolderMeta(config, "profil");
    var docs = (state.folders && state.folders.profil) || [];

    var officialsHtml = '<div class="grid-cards">';
    for (var i = 0; i < officials.length; i++) {
      var o = officials[i];
      officialsHtml +=
        '<div class="card stack-sm">' +
        '<span class="badge badge--teal">' + esc(o.role) + "</span>" +
        '<h3 style="margin:0">' + esc(o.name) + "</h3>" +
        '<p style="margin:0;color:var(--color-text-muted)">' + esc(o.position) + "</p>" +
        "</div>";
    }
    officialsHtml += "</div>";

    return (
      '<div class="stack-lg">' +
      renderPreviewBanner(state) +
      '<section class="card stack-sm">' +
      "<h1>Profil PPID Pelaksana BDK Bandung</h1>" +
      '<p class="prose-measure" style="margin:0">' +
      "PPID Pelaksana " + esc(inst.unitName) + " bertugas mengelola, menyimpan, mendokumentasikan, mengamankan, serta melayani permohonan informasi publik di lingkungan satuan kerja sesuai ketentuan UU No. 14 Tahun 2008 dan regulasi PPID Kementerian Agama RI, selaras dengan budaya kerja " + esc(inst.workCulture) + "." +
      "</p>" +
      "</section>" +
      '<section class="grid-2">' +
      '<div class="card stack-sm">' +
      "<h2>Visi &amp; Misi Layanan Informasi</h2>" +
      '<p style="margin:0"><strong>Visi:</strong> Mewujudkan layanan informasi publik kediklatan keagamaan yang transparan, akuntabel, cepat, dan mudah diakses oleh seluruh masyarakat.</p>' +
      '<ul style="margin:0;padding-left:18px">' +
      "<li>Menyediakan dan memutakhirkan Daftar Informasi Publik (DIP) secara berkala.</li>" +
      "<li>Memberikan pelayanan permohonan informasi yang ramah, tepat waktu, dan bebas biaya layanan.</li>" +
      "<li>Menjaga kerahasiaan data pribadi pemohon dan informasi yang dikecualikan sesuai peraturan perundang-undangan.</li>" +
      "</ul>" +
      "</div>" +
      '<div class="card stack-sm">' +
      "<h2>Tugas &amp; Fungsi Utama</h2>" +
      '<ul style="margin:0;padding-left:18px">' +
      "<li>Menghimpun, mengklasifikasikan, dan mendokumentasikan informasi publik di lingkungan BDK Bandung.</li>" +
      "<li>Menyusun dan memperbarui Daftar Informasi Publik (DIP) serta usulan informasi yang dikecualikan.</li>" +
      "<li>Melayani permohonan informasi publik, pencatatan register, dan koordinasi penyelesaian keberatan dengan Atasan PPID serta PPID Utama Kemenag.</li>" +
      "<li>Menyusun laporan layanan informasi publik secara berkala.</li>" +
      "</ul>" +
      "</div>" +
      "</section>" +
      '<section class="stack-sm">' +
      "<h2>Struktur Organisasi Pengelola PPID</h2>" +
      officialsHtml +
      "</section>" +
      '<section class="card stack-sm">' +
      "<h2>Dokumen Resmi &amp; SK Penetapan PPID</h2>" +
      '<p style="margin:0;color:var(--color-text-muted)">Dokumen di bawah ditarik otomatis dari folder Drive <code>01_Profil_dan_SK_PPID</code>.</p>' +
      renderDocumentsList(docs, folderMeta) +
      "</section>" +
      "</div>"
    );
  }

  function renderInformasiPublik(state, tabKey, config) {
    var u = getUtils();
    var esc = u.escapeHtml;
    var activeTab = tabKey || "dip";
    var tabs = [
      { key: "dip", label: "DIP & DIK" },
      { key: "berkala", label: "Informasi Berkala" },
      { key: "sertaMerta", label: "Informasi Serta-Merta" },
      { key: "setiapSaat", label: "Informasi Setiap Saat" },
      { key: "dikecualikan", label: "Informasi Dikecualikan" }
    ];

    var tabButtons = '<div class="tablist" role="tablist" aria-label="Kategori Informasi Publik">';
    for (var i = 0; i < tabs.length; i++) {
      var t = tabs[i];
      var selected = t.key === activeTab;
      tabButtons +=
        '<button type="button" class="tab-btn" role="tab" id="tab-info-' + t.key + '" aria-selected="' + (selected ? "true" : "false") + '" aria-controls="panel-info" data-route="#informasi/' + t.key + '">' +
        esc(t.label) +
        "</button>";
    }
    tabButtons += "</div>";

    var targetFolderKey = activeTab === "dikecualikan" ? "dip" : activeTab;
    var folderMeta = findFolderMeta(config, targetFolderKey);
    var filterQ = String(state.folderFilterQuery || "");
    var docs = u.filterDocuments(state.folders, filterQ, targetFolderKey);

    var extraBanner = "";
    if (activeTab === "dikecualikan") {
      extraBanner =
        '<div class="notice-box notice-box--warning stack-sm">' +
        "<p style=\"margin:0\"><strong>Ketentuan Informasi Dikecualikan (Pasal 17 UU No. 14 Tahun 2008):</strong></p>" +
        "<p style=\"margin:0\">Informasi yang dikecualikan bersifat rahasia dan tidak dapat diakses umum berdasarkan hasil uji konsekuensi (misalnya data pribadi pegawai/peserta diklat atau materi investigasi internal yang masih berjalan). Yang dipublikasikan pada laman ini adalah <strong>Daftar/SK Informasi yang Dikecualikan (DIK)</strong> beserta dasar hukumnya.</p>" +
        "</div>";
    }

    var headingTitle = activeTab === "dikecualikan" ? "Informasi yang Dikecualikan" : folderMeta.title;
    var headingDesc = activeTab === "dikecualikan"
      ? "Daftar jenis informasi yang dikecualikan beserta penetapan SK dari folder DIP & DIK."
      : folderMeta.description;

    return (
      '<div class="stack-lg">' +
      renderPreviewBanner(state) +
      '<section class="card stack-md">' +
      "<h1>Daftar &amp; Klasifikasi Informasi Publik</h1>" +
      tabButtons +
      '<div id="panel-info" role="tabpanel" aria-labelledby="tab-info-' + activeTab + '" class="stack-md">' +
      "<div>" +
      '<h2 style="margin-bottom:4px">' + esc(headingTitle) + "</h2>" +
      '<p class="prose-measure" style="margin:0;color:var(--color-text-muted)">' + esc(headingDesc) + "</p>" +
      "</div>" +
      extraBanner +
      '<div class="field">' +
      '<label class="field__label" for="folder-search-input">Saring dokumen pada kategori ini</label>' +
      '<input id="folder-search-input" class="input" type="search" value="' + esc(filterQ) + '" placeholder="Ketik kata kunci nama file...">' +
      "</div>" +
      renderDocumentsList(docs, folderMeta, {
        customEmptyMessage: filterQ
          ? "Tidak ada dokumen yang cocok dengan filter \"" + filterQ + "\" pada kategori ini."
          : folderMeta.emptyMessage
      }) +
      "</div>" +
      "</section>" +
      "</div>"
    );
  }

  function renderStandarLayanan(state, config) {
    var esc = getUtils().escapeHtml;
    var svc = config.SERVICE_INFO || {};
    var folderMeta = findFolderMeta(config, "standar");
    var docs = (state.folders && state.folders.standar) || [];

    return (
      '<div class="stack-lg">' +
      renderPreviewBanner(state) +
      '<section class="card stack-md">' +
      "<h1>Standar Layanan &amp; Regulasi PPID</h1>" +
      "<div>" +
      "<h2>Maklumat Pelayanan Informasi Publik</h2>" +
      '<blockquote class="maklumat-quote">' + esc(config.MAKLUMAT) + "</blockquote>" +
      "</div>" +
      "</section>" +
      '<section class="stack-sm">' +
      "<h2>Alur Permohonan &amp; Pengajuan Keberatan (UU KIP)</h2>" +
      '<ol class="steps-grid">' +
      '<li class="step-card"><span class="step-card__num">1</span><h3>Ajukan Permohonan</h3><p style="margin:0">Pemohon mengisi formulir permohonan daring atau di Meja Layanan PPID dengan melampirkan syarat identitas sesuai kategori PERKI.</p></li>' +
      '<li class="step-card"><span class="step-card__num">2</span><h3>Registrasi &amp; Verifikasi</h3><p style="margin:0">Sistem menerbitkan Nomor Tiket Registrasi dan mengirimkan tanda terima ke email pemohon untuk pelacakan proses.</p></li>' +
      '<li class="step-card"><span class="step-card__num">3</span><h3>Jawaban Tertulis</h3><p style="margin:0">PPID menyampaikan pemberitahuan tertulis paling lambat <strong>10 hari kerja</strong> (dapat diperpanjang <strong>1 x 7 hari kerja</strong>).</p></li>' +
      '<li class="step-card"><span class="step-card__num">4</span><h3>Hak Pengajuan Keberatan</h3><p style="margin:0">Jika tidak puas atau lewat batas waktu, pemohon dapat mengajukan keberatan ke Atasan PPID paling lambat <strong>30 hari kerja</strong>.</p></li>' +
      "</ol>" +
      "</section>" +
      '<section class="grid-2">' +
      '<div class="card stack-sm">' +
      "<h2>Jadwal, Lokasi, &amp; Biaya</h2>" +
      '<p style="margin:0"><strong>Alamat Meja Layanan:</strong> ' + esc(svc.address) + "</p>" +
      '<p style="margin:0"><strong>Jam Operasional:</strong> ' + esc(svc.serviceHours) + "</p>" +
      '<p style="margin:0"><strong>Biaya Pelayanan:</strong> ' + esc(svc.cost) + "</p>" +
      "</div>" +
      '<div class="card stack-sm">' +
      "<h2>Dasar Hukum Keterbukaan Informasi</h2>" +
      '<ul style="margin:0;padding-left:18px">' +
      "<li>Undang-Undang Nomor 14 Tahun 2008 tentang Keterbukaan Informasi Publik</li>" +
      "<li>Peraturan Pemerintah Nomor 61 Tahun 2010 tentang Pelaksanaan UU KIP</li>" +
      "<li>Peraturan Komisi Informasi Nomor 1 Tahun 2021 tentang Standar Layanan Informasi Publik</li>" +
      "<li>Keputusan Menteri Agama RI tentang Pejabat Pengelola Informasi dan Dokumentasi</li>" +
      "</ul>" +
      "</div>" +
      "</section>" +
      '<section class="card stack-sm">' +
      "<h2>Dokumen SOP, Maklumat, &amp; Regulasi</h2>" +
      '<p style="margin:0;color:var(--color-text-muted)">Dokumen di bawah ditarik otomatis dari folder Drive <code>06_Standar_Layanan_dan_SOP</code>.</p>' +
      renderDocumentsList(docs, folderMeta) +
      "</section>" +
      "</div>"
    );
  }

  function renderErrorSummary(errors, errorSummaryId) {
    var esc = getUtils().escapeHtml;
    var keys = Object.keys(errors || {});
    if (keys.length === 0) return "";
    var items = "";
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var targetId = k === "_form"
        ? ""
        : k === "kategori_pemohon"
          ? "kategori_pemohon_perorangan"
          : k;
      items += targetId
        ? '<li><a href="#' + esc(targetId) + '" data-focus-field="' + esc(targetId) + '">' + esc(errors[k]) + "</a></li>"
        : "<li>" + esc(errors[k]) + "</li>";
    }
    return (
      '<div id="' + esc(errorSummaryId) + '" class="notice-box notice-box--error stack-sm" role="alert" tabindex="-1">' +
      "<p style=\"margin:0\"><strong>Periksa kembali isian formulir Anda (" + keys.length + " hal perlu diperbaiki):</strong></p>" +
      '<ul style="margin:0;padding-left:18px">' + items + "</ul>" +
      "</div>"
    );
  }

  function fieldErrorHtml(errors, key) {
    if (!errors || !errors[key]) return "";
    return '<p id="err-' + getUtils().escapeHtml(key) + '" class="field__error">' + getUtils().escapeHtml(errors[key]) + "</p>";
  }

  function renderPermohonanForm(state, config) {
    var esc = getUtils().escapeHtml;
    var draft = state.permohonanDraft || {};
    var catKey = state.permohonanCategory || "perorangan";
    var categories = config.PERKI_CATEGORIES || {};
    var activeCat = categories[catKey] || categories.perorangan;
    var errors = state.permohonanErrors || {};
    var filesMeta = state.permohonanFilesMeta || {};

    if (state.permohonanSuccess) {
      var s = state.permohonanSuccess;
      return (
        '<div class="notice-box notice-box--success stack-sm" role="status">' +
        '<h2 style="margin:0;color:#065F46">' + iconSvg("check") + " Permohonan Informasi Berhasil Tercatat</h2>" +
        '<p style="margin:0">Nomor Registrasi Tiket Anda: <strong class="mono">' + esc(s.ticketNumber) + "</strong></p>" +
        '<p style="margin:0">Tanggal Pengajuan: ' + esc(s.submittedAt) + " &bull; " +
        (s.emailSent ? "Tanda terima otomatis telah dikirim ke email Anda." : "Simpan nomor tiket di atas untuk memantau perkembangan layanan.") +
        "</p>" +
        '<div class="hero__actions">' +
        '<a class="btn btn--primary" href="#permohonan/status">Cek Status Tiket Sekarang</a>' +
        '<button type="button" class="btn btn--secondary" data-action="reset-permohonan">Ajukan Permohonan Lain</button>' +
        "</div>" +
        "</div>"
      );
    }

    var catCardsHtml = '<fieldset class="category-group"><legend class="category-group__legend">1. Kategori Pemohon (Sesuai PERKI No. 1 Tahun 2021) <span class="field__req">*</span></legend><div class="category-options">';
    var catKeys = Object.keys(categories);
    for (var i = 0; i < catKeys.length; i++) {
      var ck = catKeys[i];
      var cat = categories[ck];
      var checked = ck === catKey;
      catCardsHtml +=
        '<label class="category-option' + (checked ? " is-selected" : "") + '">' +
        '<input id="kategori_pemohon_' + esc(ck) + '" type="radio" name="kategori_pemohon" value="' + esc(ck) + '"' + (checked ? " checked" : "") + ">" +
        "<span><strong>" + esc(cat.label) + '</strong><br><span style="font-size:0.875rem;color:var(--color-text-muted)">' + esc(cat.description) + "</span></span>" +
        "</label>";
    }
    catCardsHtml += "</div></fieldset>";

    var orgHtml = "";
    if (activeCat && activeCat.requiresOrgName) {
      var orgErr = errors.nama_organisasi;
      orgHtml =
        '<div class="field">' +
        '<label class="field__label" for="nama_organisasi">' + esc(activeCat.orgFieldLabel) + ' <span class="field__req">*</span></label>' +
        '<input id="nama_organisasi" name="nama_organisasi" class="input' + (orgErr ? " is-invalid" : "") + '" type="text" required value="' + esc(draft.nama_organisasi || "") + '"' + (orgErr ? ' aria-invalid="true" aria-describedby="err-nama_organisasi"' : "") + ">" +
        fieldErrorHtml(errors, "nama_organisasi") +
        "</div>";
    }

    var fileSlotsHtml = '<div class="card card--soft stack-sm"><h3 style="margin:0">3. Unggah Dokumen Persyaratan (' + esc(activeCat.label) + ')</h3>';
    var slots = (activeCat && activeCat.fileSlots) || [];
    for (var j = 0; j < slots.length; j++) {
      var slot = slots[j];
      var fKey = "file_" + slot.slot;
      var fErr = errors[fKey];
      var chosen = filesMeta[slot.slot];
      fileSlotsHtml +=
        '<div class="field">' +
        '<label class="field__label" for="' + esc(fKey) + '">' + esc(slot.label) + (slot.required ? ' <span class="field__req">*</span>' : "") + "</label>" +
        '<input id="' + esc(fKey) + '" name="' + esc(fKey) + '" data-file-slot="' + esc(slot.slot) + '" class="input' + (fErr ? " is-invalid" : "") + '" type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"' + (fErr ? ' aria-invalid="true" aria-describedby="err-' + esc(fKey) + '"' : "") + ">" +
        '<p class="field__hint">' + esc(slot.hint) + (chosen ? " — Dipilih: <strong>" + esc(chosen.name) + " (" + esc(getUtils().formatFileSize(chosen.size)) + ")</strong>" : "") + "</p>" +
        (chosen ? '<div><button type="button" class="btn btn--secondary btn--sm" data-clear-file-slot="' + esc(slot.slot) + '">Hapus berkas</button></div>' : "") +
        fieldErrorHtml(errors, fKey) +
        "</div>";
    }
    fileSlotsHtml += "</div>";

    var memOptions = (config.CARA_MEMPEROLEH_OPTIONS || []).map(function (opt) {
      var sel = (draft.cara_memperoleh || "") === opt ? " selected" : "";
      return '<option value="' + esc(opt) + '"' + sel + ">" + esc(opt) + "</option>";
    }).join("");

    var salinanOptions = (config.CARA_SALINAN_OPTIONS || []).map(function (opt) {
      var sel = (draft.cara_salinan || "") === opt ? " selected" : "";
      return '<option value="' + esc(opt) + '"' + sel + ">" + esc(opt) + "</option>";
    }).join("");

    return (
      '<form id="form-permohonan" class="stack-md" novalidate>' +
      renderErrorSummary(errors, "permohonan-error-summary") +
      catCardsHtml +
      '<div class="stack-sm"><h3>2. Identitas &amp; Rincian Informasi</h3>' +
      '<div class="form-grid form-grid--2">' +
      orgHtml +
      '<div class="field"><label class="field__label" for="nama_lengkap">Nama Lengkap Pemohon / Penanggung Jawab <span class="field__req">*</span></label><input id="nama_lengkap" name="nama_lengkap" class="input' + (errors.nama_lengkap ? " is-invalid" : "") + '" type="text" autocomplete="name" value="' + esc(draft.nama_lengkap || "") + '"' + (errors.nama_lengkap ? ' aria-invalid="true" aria-describedby="err-nama_lengkap"' : "") + ">" + fieldErrorHtml(errors, "nama_lengkap") + "</div>" +
      '<div class="field"><label class="field__label" for="pekerjaan">Pekerjaan / Instansi <span class="field__req">*</span></label><input id="pekerjaan" name="pekerjaan" class="input' + (errors.pekerjaan ? " is-invalid" : "") + '" type="text" value="' + esc(draft.pekerjaan || "") + '"' + (errors.pekerjaan ? ' aria-invalid="true" aria-describedby="err-pekerjaan"' : "") + ">" + fieldErrorHtml(errors, "pekerjaan") + "</div>" +
      '<div class="field"><label class="field__label" for="no_identitas">Nomor Identitas (KTP/SIM/Paspor/KTM) <span class="field__req">*</span></label><input id="no_identitas" name="no_identitas" class="input' + (errors.no_identitas ? " is-invalid" : "") + '" type="text" value="' + esc(draft.no_identitas || "") + '"' + (errors.no_identitas ? ' aria-invalid="true" aria-describedby="err-no_identitas"' : "") + ">" + fieldErrorHtml(errors, "no_identitas") + "</div>" +
      '<div class="field"><label class="field__label" for="email">Alamat Email Aktif <span class="field__req">*</span></label><input id="email" name="email" class="input' + (errors.email ? " is-invalid" : "") + '" type="email" autocomplete="email" value="' + esc(draft.email || "") + '"' + (errors.email ? ' aria-invalid="true" aria-describedby="err-email"' : "") + ">" + fieldErrorHtml(errors, "email") + "</div>" +
      '<div class="field"><label class="field__label" for="no_hp">Nomor HP / WhatsApp <span class="field__req">*</span></label><input id="no_hp" name="no_hp" class="input' + (errors.no_hp ? " is-invalid" : "") + '" type="tel" autocomplete="tel" value="' + esc(draft.no_hp || "") + '"' + (errors.no_hp ? ' aria-invalid="true" aria-describedby="err-no_hp"' : "") + ">" + fieldErrorHtml(errors, "no_hp") + "</div>" +
      "</div>" +
      '<div class="field"><label class="field__label" for="alamat">Alamat Lengkap <span class="field__req">*</span></label><textarea id="alamat" name="alamat" class="textarea' + (errors.alamat ? " is-invalid" : "") + '"' + (errors.alamat ? ' aria-invalid="true" aria-describedby="err-alamat"' : "") + ">" + esc(draft.alamat || "") + "</textarea>" + fieldErrorHtml(errors, "alamat") + "</div>" +
      '<div class="field"><label class="field__label" for="rincian_informasi">Rincian Informasi yang Dibutuhkan <span class="field__req">*</span></label><textarea id="rincian_informasi" name="rincian_informasi" class="textarea' + (errors.rincian_informasi ? " is-invalid" : "") + '" placeholder="Jelaskan dokumen atau data yang dimohonkan secara spesifik..."' + (errors.rincian_informasi ? ' aria-invalid="true" aria-describedby="err-rincian_informasi"' : "") + ">" + esc(draft.rincian_informasi || "") + "</textarea>" + fieldErrorHtml(errors, "rincian_informasi") + "</div>" +
      '<div class="field"><label class="field__label" for="tujuan_penggunaan">Tujuan Penggunaan Informasi <span class="field__req">*</span></label><textarea id="tujuan_penggunaan" name="tujuan_penggunaan" class="textarea' + (errors.tujuan_penggunaan ? " is-invalid" : "") + '"' + (errors.tujuan_penggunaan ? ' aria-invalid="true" aria-describedby="err-tujuan_penggunaan"' : "") + ">" + esc(draft.tujuan_penggunaan || "") + "</textarea>" + fieldErrorHtml(errors, "tujuan_penggunaan") + "</div>" +
      '<div class="form-grid form-grid--2">' +
      '<div class="field"><label class="field__label" for="cara_memperoleh">Cara Memperoleh Informasi <span class="field__req">*</span></label><select id="cara_memperoleh" name="cara_memperoleh" class="select' + (errors.cara_memperoleh ? " is-invalid" : "") + '"' + (errors.cara_memperoleh ? ' aria-invalid="true" aria-describedby="err-cara_memperoleh"' : "") + '><option value="">-- Pilih cara memperoleh --</option>' + memOptions + "</select>" + fieldErrorHtml(errors, "cara_memperoleh") + "</div>" +
      '<div class="field"><label class="field__label" for="cara_salinan">Cara Mendapatkan Salinan <span class="field__req">*</span></label><select id="cara_salinan" name="cara_salinan" class="select' + (errors.cara_salinan ? " is-invalid" : "") + '"' + (errors.cara_salinan ? ' aria-invalid="true" aria-describedby="err-cara_salinan"' : "") + '><option value="">-- Pilih cara salinan --</option>' + salinanOptions + "</select>" + fieldErrorHtml(errors, "cara_salinan") + "</div>" +
      "</div>" +
      "</div>" +
      fileSlotsHtml +
      '<div class="honeypot-field" aria-hidden="true"><label for="permohonan_website_url">Website</label><input id="permohonan_website_url" name="website_url" type="text" tabindex="-1" autocomplete="off"></div>' +
      '<div><button type="submit" class="btn btn--primary"' + (state.permohonanSubmitting ? ' disabled aria-busy="true"' : "") + ">" +
      (state.permohonanSubmitting ? "Mengirim Permohonan..." : "Kirim Permohonan Informasi") +
      "</button></div>" +
      "</form>"
    );
  }

  function renderKeberatanForm(state, config) {
    var esc = getUtils().escapeHtml;
    var draft = state.keberatanDraft || {};
    var errors = state.keberatanErrors || {};
    var fileMeta = state.keberatanFileMeta;

    if (state.keberatanSuccess) {
      var s = state.keberatanSuccess;
      return (
        '<div class="notice-box notice-box--success stack-sm" role="status">' +
        '<h2 style="margin:0;color:#065F46">' + iconSvg("check") + " Pengajuan Keberatan Berhasil Tercatat</h2>" +
        '<p style="margin:0">Nomor Tiket Keberatan: <strong class="mono">' + esc(s.ticketNumber) + "</strong></p>" +
        '<p style="margin:0">Tanggal Pengajuan: ' + esc(s.submittedAt) + " &bull; " +
        (s.emailSent ? "Tanda terima otomatis telah dikirim ke email Anda." : "Simpan nomor tiket di atas untuk memantau tindak lanjut Atasan PPID.") +
        "</p>" +
        '<div class="hero__actions">' +
        '<a class="btn btn--primary" href="#permohonan/status">Cek Status Tiket</a>' +
        '<button type="button" class="btn btn--secondary" data-action="reset-keberatan">Kirim Keberatan Lain</button>' +
        "</div>" +
        "</div>"
      );
    }

    var reasonOptions = (config.KEBERATAN_REASONS || []).map(function (r) {
      var sel = (draft.alasan_keberatan || "") === r ? " selected" : "";
      return '<option value="' + esc(r) + '"' + sel + ">" + esc(r) + "</option>";
    }).join("");

    return (
      '<form id="form-keberatan" class="stack-md" novalidate>' +
      renderErrorSummary(errors, "keberatan-error-summary") +
      '<div class="form-grid form-grid--2">' +
      '<div class="field"><label class="field__label" for="nomor_tiket_permohonan">Nomor Tiket Permohonan Sebelumnya (Jika Ada)</label><input id="nomor_tiket_permohonan" name="nomor_tiket_permohonan" class="input' + (errors.nomor_tiket_permohonan ? " is-invalid" : "") + '" type="text" placeholder="Contoh: PPID-2026-0001" value="' + esc(draft.nomor_tiket_permohonan || "") + '"' + (errors.nomor_tiket_permohonan ? ' aria-invalid="true" aria-describedby="err-nomor_tiket_permohonan"' : "") + ">" + fieldErrorHtml(errors, "nomor_tiket_permohonan") + "</div>" +
      '<div class="field"><label class="field__label" for="nama_pemohon">Nama Pemohon / Kuasa <span class="field__req">*</span></label><input id="nama_pemohon" name="nama_pemohon" class="input' + (errors.nama_pemohon ? " is-invalid" : "") + '" type="text" value="' + esc(draft.nama_pemohon || "") + '"' + (errors.nama_pemohon ? ' aria-invalid="true" aria-describedby="err-nama_pemohon"' : "") + ">" + fieldErrorHtml(errors, "nama_pemohon") + "</div>" +
      '<div class="field"><label class="field__label" for="keb_email">Alamat Email Aktif <span class="field__req">*</span></label><input id="keb_email" name="email" class="input' + (errors.email ? " is-invalid" : "") + '" type="email" value="' + esc(draft.email || "") + '"' + (errors.email ? ' aria-invalid="true" aria-describedby="err-email"' : "") + ">" + fieldErrorHtml(errors, "email") + "</div>" +
      '<div class="field"><label class="field__label" for="keb_no_hp">Nomor HP / WhatsApp <span class="field__req">*</span></label><input id="keb_no_hp" name="no_hp" class="input' + (errors.no_hp ? " is-invalid" : "") + '" type="tel" value="' + esc(draft.no_hp || "") + '"' + (errors.no_hp ? ' aria-invalid="true" aria-describedby="err-no_hp"' : "") + ">" + fieldErrorHtml(errors, "no_hp") + "</div>" +
      "</div>" +
      '<div class="field"><label class="field__label" for="alasan_keberatan">Alasan Pengajuan Keberatan (Pasal 35 UU KIP) <span class="field__req">*</span></label><select id="alasan_keberatan" name="alasan_keberatan" class="select' + (errors.alasan_keberatan ? " is-invalid" : "") + '"' + (errors.alasan_keberatan ? ' aria-invalid="true" aria-describedby="err-alasan_keberatan"' : "") + '><option value="">-- Pilih alasan keberatan --</option>' + reasonOptions + "</select>" + fieldErrorHtml(errors, "alasan_keberatan") + "</div>" +
      '<div class="field"><label class="field__label" for="uraian_keberatan">Kasus Posisi / Uraian Keberatan <span class="field__req">*</span></label><textarea id="uraian_keberatan" name="uraian_keberatan" class="textarea' + (errors.uraian_keberatan ? " is-invalid" : "") + '"' + (errors.uraian_keberatan ? ' aria-invalid="true" aria-describedby="err-uraian_keberatan"' : "") + ">" + esc(draft.uraian_keberatan || "") + "</textarea>" + fieldErrorHtml(errors, "uraian_keberatan") + "</div>" +
      '<div class="field"><label class="field__label" for="file_lampiran">Lampiran Pendukung / Surat Kuasa Keberatan (Opsional)</label><input id="file_lampiran" name="file_lampiran" data-keberatan-file="true" class="input' + (errors.file_lampiran ? " is-invalid" : "") + '" type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"' + (errors.file_lampiran ? ' aria-invalid="true" aria-describedby="err-file_lampiran"' : "") + '><p class="field__hint">Format PDF, JPG, atau PNG. Maksimal 2 MB.' + (fileMeta ? " — Dipilih: <strong>" + esc(fileMeta.name) + " (" + esc(getUtils().formatFileSize(fileMeta.size)) + ")</strong>" : "") + "</p>" + (fileMeta ? '<div><button type="button" class="btn btn--secondary btn--sm" data-clear-keberatan-file="true">Hapus berkas</button></div>' : "") + fieldErrorHtml(errors, "file_lampiran") + "</div>" +
      '<div class="honeypot-field" aria-hidden="true"><label for="keb_website_url">Website</label><input id="keb_website_url" name="website_url" type="text" tabindex="-1" autocomplete="off"></div>' +
      '<div><button type="submit" class="btn btn--primary"' + (state.keberatanSubmitting ? ' disabled aria-busy="true"' : "") + ">" +
      (state.keberatanSubmitting ? "Mengirim Keberatan..." : "Kirim Pengajuan Keberatan") +
      "</button></div>" +
      "</form>"
    );
  }

  function statusBadgeClass(status) {
    var s = String(status || "").toLowerCase();
    if (s === "selesai") return "badge--success";
    if (s === "ditolak") return "badge--danger";
    if (s.indexOf("perpanjangan") !== -1) return "badge--amber";
    return "badge--teal";
  }

  function renderStatusLookup(state) {
    var esc = getUtils().escapeHtml;
    var resultHtml = "";

    if (state.statusError) {
      resultHtml = '<div class="notice-box notice-box--error" role="alert"><p style="margin:0">' + esc(state.statusError) + "</p></div>";
    } else if (state.statusResult) {
      if (!state.statusResult.found) {
        resultHtml = '<div class="notice-box notice-box--warning" role="status"><p style="margin:0">Nomor tiket tersebut tidak ditemukan. Periksa kembali penulisan huruf dan angka tiket Anda (contoh: <code>PPID-2026-0001</code>).</p></div>';
      } else {
        var t = state.statusResult.ticket || {};
        resultHtml =
          '<div class="card card--soft stack-sm" role="status">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px">' +
          '<strong class="mono" style="font-size:1.15rem">' + esc(t.ticketNumber) + "</strong>" +
          '<span class="badge ' + statusBadgeClass(t.status) + '">' + esc(t.status) + "</span>" +
          "</div>" +
          '<p style="margin:0"><strong>Jenis Layanan:</strong> ' + esc(t.type) + "</p>" +
          '<p style="margin:0"><strong>Tanggal Masuk:</strong> ' + esc(t.submittedAt) + "</p>" +
          '<p style="margin:0"><strong>Catatan Petugas:</strong> ' + esc(t.statusNote || "-") + "</p>" +
          '<p style="margin:0;color:var(--color-text-muted);font-size:0.9rem">Terakhir diperbarui: ' + esc(t.updatedAt || "-") + "</p>" +
          "</div>";
      }
    }

    return (
      '<div class="stack-md">' +
      '<p class="prose-measure" style="margin:0;color:var(--color-text-muted)">Masukkan nomor registrasi tiket untuk melihat status layanan. Demi perlindungan data pribadi, halaman ini hanya menampilkan progres tiket tanpa memunculkan identitas pemohon.</p>' +
      '<form id="form-cek-status" class="search-bar">' +
      '<div class="field search-bar__input-wrap">' +
      '<label class="field__label" for="status-ticket-input">Nomor Tiket Registrasi</label>' +
      '<input id="status-ticket-input" class="input mono" type="text" value="' + esc(state.statusTicketQuery || "") + '" placeholder="Contoh: PPID-2026-0001 atau KEB-2026-0001" required>' +
      "</div>" +
      '<button type="submit" class="btn btn--primary"' + (state.statusLoading ? ' disabled aria-busy="true"' : "") + ">" +
      (state.statusLoading ? "Memeriksa..." : "Cek Status") +
      "</button>" +
      "</form>" +
      resultHtml +
      "</div>"
    );
  }

  function renderPermohonanSection(state, tabKey, config) {
    var activeTab = tabKey || "permohonan";
    var tabs = [
      { key: "permohonan", label: "Form Permohonan Informasi" },
      { key: "keberatan", label: "Form Pengajuan Keberatan" },
      { key: "status", label: "Cek Status Tiket" }
    ];

    var tabButtons = '<div class="tablist" role="tablist" aria-label="Layanan Permohonan dan Keberatan">';
    for (var i = 0; i < tabs.length; i++) {
      var t = tabs[i];
      var selected = t.key === activeTab;
      tabButtons +=
        '<button type="button" class="tab-btn" role="tab" id="tab-layanan-' + t.key + '" aria-selected="' + (selected ? "true" : "false") + '" aria-controls="panel-layanan" data-route="#permohonan/' + t.key + '">' +
        getUtils().escapeHtml(t.label) +
        "</button>";
    }
    tabButtons += "</div>";

    var bodyHtml = "";
    if (activeTab === "keberatan") bodyHtml = renderKeberatanForm(state, config);
    else if (activeTab === "status") bodyHtml = renderStatusLookup(state);
    else bodyHtml = renderPermohonanForm(state, config);

    return (
      '<div class="stack-lg">' +
      renderPreviewBanner(state) +
      '<section class="card stack-md">' +
      "<h1>Loket Layanan Permohonan &amp; Keberatan Informasi</h1>" +
      tabButtons +
      '<div id="panel-layanan" role="tabpanel" aria-labelledby="tab-layanan-' + activeTab + '">' +
      bodyHtml +
      "</div>" +
      "</section>" +
      "</div>"
    );
  }

  function renderLaporan(state, config) {
    var stats = state.stats || {};
    var folderMeta = findFolderMeta(config, "laporan");
    var docs = (state.folders && state.folders.laporan) || [];

    return (
      '<div class="stack-lg">' +
      renderPreviewBanner(state) +
      '<section class="stack-sm">' +
      "<h1>Laporan Layanan Informasi Publik</h1>" +
      '<div class="grid-4">' +
      '<div class="kpi-card"><div class="kpi-card__value">' + Number(stats.totalPermohonan || 0) + '</div><div class="kpi-card__label">Total Permohonan Masuk</div></div>' +
      '<div class="kpi-card"><div class="kpi-card__value">' + Number(stats.prosesPermohonan || 0) + '</div><div class="kpi-card__label">Sedang Diproses</div></div>' +
      '<div class="kpi-card"><div class="kpi-card__value">' + Number(stats.selesaiPermohonan || 0) + '</div><div class="kpi-card__label">Permohonan Selesai</div></div>' +
      '<div class="kpi-card"><div class="kpi-card__value">' + Number(stats.totalKeberatan || 0) + '</div><div class="kpi-card__label">Total Keberatan</div></div>' +
      "</div>" +
      "</section>" +
      '<section class="card stack-sm">' +
      "<h2>Arsip Laporan Layanan PPID</h2>" +
      '<p style="margin:0;color:var(--color-text-muted)">Dokumen di bawah ditarik otomatis dari folder Drive <code>07_Laporan_Layanan_PPID</code>.</p>' +
      renderDocumentsList(docs, folderMeta) +
      "</section>" +
      "</div>"
    );
  }

  function getPageTitle(route, config) {
    var r = route || { page: "beranda", tab: null };
    var cfg = config || getConfig();
    var base = (cfg.INSTITUTION && cfg.INSTITUTION.ppidTitle) || "PPID Pelaksana BDK Bandung";
    var pageTitles = {
      "beranda": "Beranda",
      "profil": "Profil PPID",
      "standar-layanan": "Standar Layanan & Regulasi",
      "laporan": "Laporan Layanan"
    };
    if (r.page === "informasi") {
      var infoLabels = {
        "dip": "DIP & DIK",
        "berkala": "Informasi Berkala",
        "sertaMerta": "Informasi Serta-Merta",
        "setiapSaat": "Informasi Setiap Saat",
        "dikecualikan": "Informasi Dikecualikan"
      };
      return (infoLabels[r.tab] || "Informasi Publik") + " | " + base;
    }
    if (r.page === "permohonan") {
      var formLabels = {
        "permohonan": "Form Permohonan Informasi",
        "keberatan": "Form Pengajuan Keberatan",
        "status": "Cek Status Tiket"
      };
      return (formLabels[r.tab] || "Permohonan & Keberatan") + " | " + base;
    }
    return (pageTitles[r.page] || "Beranda") + " | " + base;
  }

  function renderAppPage(route, state, config) {
    var page = (route && route.page) || "beranda";
    if (page === "profil") return renderProfil(state, config);
    if (page === "informasi") return renderInformasiPublik(state, route.tab, config);
    if (page === "standar-layanan") return renderStandarLayanan(state, config);
    if (page === "permohonan") return renderPermohonanSection(state, route.tab, config);
    if (page === "laporan") return renderLaporan(state, config);
    return renderBeranda(state, config);
  }

  function inferMimeType(file) {
    var mime = String((file && file.type) || "").toLowerCase().trim();
    if (mime && mime !== "application/octet-stream") return mime;
    var name = String((file && file.name) || "").toLowerCase().trim();
    if (name.endsWith(".pdf")) return "application/pdf";
    if (name.endsWith(".png")) return "image/png";
    if (name.endsWith(".jpg") || name.endsWith(".jpeg")) return "image/jpeg";
    return "application/octet-stream";
  }

  function shouldApplyFatalBootstrapError(state, silent) {
    if (silent) return false;
    if (state && (state.permohonanSuccess || state.keberatanSuccess)) return false;
    return true;
  }

  function shouldRerenderAfterBootstrap(route, silent) {
    if (silent && route && route.page === "permohonan") return false;
    return true;
  }

  function stripDataUrlPrefix(dataUrl) {
    var s = String(dataUrl || "");
    var idx = s.indexOf("base64,");
    return idx !== -1 ? s.slice(idx + 7) : s;
  }

  function buildSubmissionPayload(action, fields, encodedFiles) {
    var files = (encodedFiles || []).map(function (f) {
      return {
        slot: f.slot,
        name: f.name,
        mimeType: f.mimeType,
        sizeBytes: f.sizeBytes,
        base64: stripDataUrlPrefix(f.base64 || f.dataUrl || "")
      };
    });
    return {
      action: action,
      payload: Object.assign({}, fields),
      files: files
    };
  }

  function buildQueryUrl(baseUrl, params) {
    var sep = baseUrl.indexOf("?") === -1 ? "?" : "&";
    var pairs = [];
    var keys = Object.keys(params || {});
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (params[k] !== undefined && params[k] !== null && params[k] !== "") {
        pairs.push(encodeURIComponent(k) + "=" + encodeURIComponent(String(params[k])));
      }
    }
    return baseUrl + (pairs.length ? sep + pairs.join("&") : "");
  }

  function browserJsonp(url) {
    return new Promise(function (resolve, reject) {
      var cbName = "__ppidCb_" + Date.now() + "_" + Math.floor(Math.random() * 10000);
      var script = document.createElement("script");
      var timer = setTimeout(function () {
        cleanup();
        reject(new Error("Waktu tunggu koneksi ke layanan PPID habis."));
      }, 15000);

      function cleanup() {
        clearTimeout(timer);
        if (script.parentNode) script.parentNode.removeChild(script);
        try {
          delete root[cbName];
        } catch (e) {
          root[cbName] = undefined;
        }
      }

      root[cbName] = function (data) {
        cleanup();
        resolve(data);
      };

      script.onerror = function () {
        cleanup();
        reject(new Error("Tidak dapat menghubungi server Apps Script."));
      };

      script.src = buildQueryUrl(url, { callback: cbName });
      document.head.appendChild(script);
    });
  }

  function fetchApiGetWithFallback(baseUrl, params, deps) {
    var url = String(baseUrl || "").trim();
    if (!url) return Promise.reject(new Error("API_BASE_URL belum dikonfigurasi."));

    var fullUrl = buildQueryUrl(url, params);
    var fetchFn = (deps && deps.fetchImpl) || (typeof fetch === "function" ? fetch : null);
    var jsonpFn = (deps && deps.jsonpImpl) || browserJsonp;

    if (!fetchFn) return jsonpFn(fullUrl);

    return fetchFn(fullUrl, { method: "GET", redirect: "follow" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .catch(function () {
        return jsonpFn(fullUrl);
      });
  }

  function postApiJson(baseUrl, bodyObj, deps) {
    var url = String(baseUrl || "").trim();
    if (!url) return Promise.reject(new Error("API_BASE_URL belum dikonfigurasi."));
    var fetchFn = (deps && deps.fetchImpl) || (typeof fetch === "function" ? fetch : null);
    if (!fetchFn) return Promise.reject(new Error("Fetch API tidak tersedia pada browser ini."));

    return fetchFn(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(bodyObj),
      redirect: "follow"
    }).then(function (res) {
      if (!res.ok) throw new Error("Server mengembalikan status HTTP " + res.status);
      return res.text().then(function (txt) {
        try {
          return JSON.parse(txt);
        } catch (parseErr) {
          throw new Error("Respons server Apps Script bukan format JSON yang valid (pastikan akses Web App diset 'Anyone' dan URL /exec benar).");
        }
      });
    });
  }

  function readFileAsDataUrl(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(reader.result); };
      reader.onerror = function () { reject(new Error("Gagal membaca berkas " + file.name)); };
      reader.readAsDataURL(file);
    });
  }

  function initBrowserApp() {
    if (typeof document === "undefined") return;

    var config = getConfig();
    var utils = getUtils();
    var appEl = document.getElementById("app");
    var navEl = document.getElementById("main-nav");
    var navToggle = document.getElementById("nav-toggle");
    var liveStatus = document.getElementById("live-status");
    if (!appEl) return;

    var state = {
      loading: true,
      error: "",
      previewMode: !String(config.API_BASE_URL || "").trim(),
      folders: { profil: [], dip: [], berkala: [], sertaMerta: [], setiapSaat: [], standar: [], laporan: [] },
      stats: { totalPermohonan: 0, prosesPermohonan: 0, selesaiPermohonan: 0, totalKeberatan: 0 },
      searchQuery: "",
      folderFilterQuery: "",
      permohonanCategory: "perorangan",
      permohonanDraft: {},
      permohonanFiles: {},
      permohonanFilesMeta: {},
      permohonanErrors: {},
      permohonanSubmitting: false,
      permohonanSuccess: null,
      keberatanDraft: {},
      keberatanFile: null,
      keberatanFileMeta: null,
      keberatanErrors: {},
      keberatanSubmitting: false,
      keberatanSuccess: null,
      statusTicketQuery: "",
      statusLoading: false,
      statusError: "",
      statusResult: null
    };

    function syncActiveNav(page) {
      if (!navEl) return;
      var links = navEl.querySelectorAll(".nav-link");
      for (var i = 0; i < links.length; i++) {
        var link = links[i];
        var active = link.getAttribute("data-page") === page;
        link.classList.toggle("is-active", active);
        if (active) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
      }
    }

    function announce(msg) {
      if (liveStatus) liveStatus.textContent = msg;
    }

    function render() {
      var route = utils.parseHashRoute(window.location.hash);
      syncActiveNav(route.page);
      document.title = getPageTitle(route, config);
      appEl.innerHTML = renderAppPage(route, state, config);
    }

    function loadBootstrap(forceRefresh, silent) {
      if (state.previewMode) {
        state.loading = false;
        render();
        return;
      }
      if (!silent) {
        state.loading = true;
        state.error = "";
      }
      var params = { action: "bootstrap" };
      if (forceRefresh) params.refresh = "1";

      fetchApiGetWithFallback(config.API_BASE_URL, params)
        .then(function (data) {
          if (!data || !data.ok) throw new Error((data && data.error) || "Respons server tidak valid.");
          state.folders = data.folders || state.folders;
          state.stats = data.stats || state.stats;
          state.loading = false;
          var currentRoute = utils.parseHashRoute(window.location.hash);
          if (shouldRerenderAfterBootstrap(currentRoute, !!silent)) {
            render();
          }
          if (!silent) announce("Data dokumen PPID berhasil dimuat.");
        })
        .catch(function (err) {
          state.loading = false;
          if (shouldApplyFatalBootstrapError(state, !!silent)) {
            state.error = err.message || "Gagal memuat data dari Apps Script.";
            var currentRoute = utils.parseHashRoute(window.location.hash);
            if (shouldRerenderAfterBootstrap(currentRoute, !!silent)) render();
          }
        });
    }

    function capturePermohonanDraft(form) {
      var fields = {};
      var fd = new FormData(form);
      fd.forEach(function (val, key) {
        if (typeof val === "string") fields[key] = val;
      });
      state.permohonanDraft = fields;
      return fields;
    }

    function captureKeberatanDraft(form) {
      var fields = {};
      var fd = new FormData(form);
      fd.forEach(function (val, key) {
        if (typeof val === "string") fields[key] = val;
      });
      state.keberatanDraft = fields;
      return fields;
    }

    if (navToggle && navEl) {
      navToggle.addEventListener("click", function () {
        var open = navEl.classList.toggle("is-open");
        navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
      navEl.addEventListener("click", function (e) {
        if (e.target.closest(".nav-link") && navEl.classList.contains("is-open")) {
          navEl.classList.remove("is-open");
          navToggle.setAttribute("aria-expanded", "false");
        }
      });
    }

    window.addEventListener("hashchange", function () {
      state.folderFilterQuery = "";
      render();
      var main = document.getElementById("main-content");
      if (main) main.focus({ preventScroll: true });
    });

    appEl.addEventListener("click", function (e) {
      var tabBtn = e.target.closest("[data-route]");
      if (tabBtn) {
        window.location.hash = tabBtn.getAttribute("data-route");
        return;
      }

      var actionBtn = e.target.closest("[data-action]");
      if (actionBtn) {
        var act = actionBtn.getAttribute("data-action");
        if (act === "clear-search") {
          state.searchQuery = "";
          render();
        } else if (act === "refresh-data") {
          loadBootstrap(true);
        } else if (act === "reset-permohonan") {
          state.permohonanSuccess = null;
          state.permohonanDraft = {};
          state.permohonanFiles = {};
          state.permohonanFilesMeta = {};
          state.permohonanErrors = {};
          render();
        } else if (act === "reset-keberatan") {
          state.keberatanSuccess = null;
          state.keberatanDraft = {};
          state.keberatanFile = null;
          state.keberatanFileMeta = null;
          state.keberatanErrors = {};
          render();
        }
        return;
      }

      var clearSlot = e.target.closest("[data-clear-file-slot]");
      if (clearSlot) {
        var pForm = document.getElementById("form-permohonan");
        if (pForm) capturePermohonanDraft(pForm);
        var slotToClear = clearSlot.getAttribute("data-clear-file-slot");
        delete state.permohonanFiles[slotToClear];
        delete state.permohonanFilesMeta[slotToClear];
        delete state.permohonanErrors["file_" + slotToClear];
        render();
        return;
      }

      var clearKeb = e.target.closest("[data-clear-keberatan-file]");
      if (clearKeb) {
        var kForm = document.getElementById("form-keberatan");
        if (kForm) captureKeberatanDraft(kForm);
        state.keberatanFile = null;
        state.keberatanFileMeta = null;
        delete state.keberatanErrors.file_lampiran;
        render();
        return;
      }

      var focusLink = e.target.closest("[data-focus-field]");
      if (focusLink) {
        e.preventDefault();
        var targetId = focusLink.getAttribute("data-focus-field");
        var el = document.getElementById(targetId) || document.getElementById("file_" + targetId) || document.getElementById("keb_" + targetId);
        if (el) el.focus();
      }
    });

    appEl.addEventListener("change", function (e) {
      if (e.target.name === "kategori_pemohon") {
        var form = document.getElementById("form-permohonan");
        if (form) capturePermohonanDraft(form);
        state.permohonanCategory = e.target.value;
        state.permohonanFiles = {};
        state.permohonanFilesMeta = {};
        state.permohonanErrors = {};
        render();
        var radio = document.getElementById("kategori_pemohon_" + state.permohonanCategory);
        if (radio) radio.focus();
        return;
      }

      var slot = e.target.getAttribute("data-file-slot");
      if (slot) {
        var pForm = document.getElementById("form-permohonan");
        if (pForm) capturePermohonanDraft(pForm);
        var file = e.target.files && e.target.files[0];
        if (file) {
          state.permohonanFiles[slot] = file;
          state.permohonanFilesMeta[slot] = { name: file.name, size: file.size, type: inferMimeType(file) };
          delete state.permohonanErrors["file_" + slot];
        } else {
          delete state.permohonanFiles[slot];
          delete state.permohonanFilesMeta[slot];
        }
        render();
        return;
      }

      if (e.target.getAttribute("data-keberatan-file")) {
        var kForm = document.getElementById("form-keberatan");
        if (kForm) captureKeberatanDraft(kForm);
        var kebFile = e.target.files && e.target.files[0];
        state.keberatanFile = kebFile || null;
        state.keberatanFileMeta = kebFile ? { name: kebFile.name, size: kebFile.size, type: inferMimeType(kebFile) } : null;
        delete state.keberatanErrors.file_lampiran;
        render();
      }
    });

    appEl.addEventListener("input", function (e) {
      if (e.target.id === "folder-search-input") {
        var pos = e.target.selectionStart;
        state.folderFilterQuery = e.target.value;
        render();
        var reInput = document.getElementById("folder-search-input");
        if (reInput) {
          reInput.focus();
          if (typeof pos === "number") reInput.setSelectionRange(pos, pos);
        }
      }
    });

    appEl.addEventListener("submit", function (e) {
      e.preventDefault();
      var form = e.target;

      if (form.id === "global-search-form") {
        var searchInput = document.getElementById("global-search-input");
        state.searchQuery = searchInput ? searchInput.value : "";
        render();
        return;
      }

      if (form.id === "form-cek-status") {
        var ticketInput = document.getElementById("status-ticket-input");
        var ticket = ticketInput ? ticketInput.value.trim().toUpperCase() : "";
        state.statusTicketQuery = ticket;
        state.statusError = "";
        state.statusResult = null;

        if (!utils.isTicketFormatValid(ticket)) {
          state.statusError = "Format nomor tiket tidak valid. Gunakan format seperti PPID-2026-0001.";
          render();
          return;
        }
        if (state.previewMode) {
          state.statusError = "API_BASE_URL belum diisi pada config.js sehingga pengecekan server belum aktif.";
          render();
          return;
        }

        state.statusLoading = true;
        render();
        fetchApiGetWithFallback(config.API_BASE_URL, { action: "status", ticket: ticket })
          .then(function (res) {
            state.statusLoading = false;
            if (!res || !res.ok) throw new Error((res && res.error) || "Gagal mengecek status tiket.");
            state.statusResult = res;
            render();
          })
          .catch(function (err) {
            state.statusLoading = false;
            state.statusError = err.message || "Terjadi kesalahan saat memeriksa tiket.";
            render();
          });
        return;
      }

      if (form.id === "form-permohonan") {
        var pFields = capturePermohonanDraft(form);
        pFields.kategori_pemohon = state.permohonanCategory;
        var pCheck = utils.validatePermohonanForm(pFields, state.permohonanFiles, config);
        if (!pCheck.valid) {
          state.permohonanErrors = pCheck.errors;
          render();
          var sum = document.getElementById("permohonan-error-summary");
          if (sum) sum.focus();
          return;
        }
        if (state.previewMode) {
          state.permohonanErrors = { _form: "API_BASE_URL belum diisi pada config.js. Silakan deploy Code.gs terlebih dahulu." };
          render();
          return;
        }

        state.permohonanErrors = {};
        state.permohonanSubmitting = true;
        render();

        var slotKeys = Object.keys(state.permohonanFiles);
        Promise.all(slotKeys.map(function (sk) {
          var f = state.permohonanFiles[sk];
          return readFileAsDataUrl(f).then(function (dataUrl) {
            return { slot: sk, name: f.name, mimeType: inferMimeType(f), sizeBytes: f.size, dataUrl: dataUrl };
          });
        }))
          .then(function (encoded) {
            return postApiJson(config.API_BASE_URL, buildSubmissionPayload("submitPermohonan", pFields, encoded));
          })
          .then(function (res) {
            state.permohonanSubmitting = false;
            if (!res || !res.ok) throw new Error((res && res.error) || "Pengiriman permohonan gagal.");
            state.permohonanSuccess = res;
            state.permohonanFiles = {};
            state.permohonanFilesMeta = {};
            loadBootstrap(true, true);
            render();
          })
          .catch(function (err) {
            state.permohonanSubmitting = false;
            state.permohonanErrors = { _form: err.message || "Gagal mengirim permohonan ke server." };
            render();
            var sum = document.getElementById("permohonan-error-summary");
            if (sum) sum.focus();
          });
        return;
      }

      if (form.id === "form-keberatan") {
        var kFields = captureKeberatanDraft(form);
        var kCheck = utils.validateKeberatanForm(kFields, state.keberatanFile, config);
        if (!kCheck.valid) {
          state.keberatanErrors = kCheck.errors;
          render();
          var kSum = document.getElementById("keberatan-error-summary");
          if (kSum) kSum.focus();
          return;
        }
        if (state.previewMode) {
          state.keberatanErrors = { _form: "API_BASE_URL belum diisi pada config.js. Silakan deploy Code.gs terlebih dahulu." };
          render();
          return;
        }

        state.keberatanErrors = {};
        state.keberatanSubmitting = true;
        render();

        var filePromise = state.keberatanFile
          ? readFileAsDataUrl(state.keberatanFile).then(function (dataUrl) {
              return [{ slot: "lampiran", name: state.keberatanFile.name, mimeType: inferMimeType(state.keberatanFile), sizeBytes: state.keberatanFile.size, dataUrl: dataUrl }];
            })
          : Promise.resolve([]);

        filePromise
          .then(function (encoded) {
            return postApiJson(config.API_BASE_URL, buildSubmissionPayload("submitKeberatan", kFields, encoded));
          })
          .then(function (res) {
            state.keberatanSubmitting = false;
            if (!res || !res.ok) throw new Error((res && res.error) || "Pengiriman keberatan gagal.");
            state.keberatanSuccess = res;
            state.keberatanFile = null;
            state.keberatanFileMeta = null;
            loadBootstrap(true, true);
            render();
          })
          .catch(function (err) {
            state.keberatanSubmitting = false;
            state.keberatanErrors = { _form: err.message || "Gagal mengirim keberatan ke server." };
            render();
            var kSum = document.getElementById("keberatan-error-summary");
            if (kSum) kSum.focus();
          });
      }
    });

    render();
    loadBootstrap(false);
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initBrowserApp);
    } else {
      initBrowserApp();
    }
  }

  var api = {
    renderDocumentsList: renderDocumentsList,
    renderAppPage: renderAppPage,
    getPageTitle: getPageTitle,
    buildSubmissionPayload: buildSubmissionPayload,
    fetchApiGetWithFallback: fetchApiGetWithFallback,
    postApiJson: postApiJson,
    inferMimeType: inferMimeType,
    shouldApplyFatalBootstrapError: shouldApplyFatalBootstrapError,
    shouldRerenderAfterBootstrap: shouldRerenderAfterBootstrap
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.PPIDApp = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
