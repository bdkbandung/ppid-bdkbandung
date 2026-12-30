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

  function getLogoSrc() {
    if (typeof document !== "undefined") {
      var img = document.querySelector(".brand__logo");
      if (img && img.getAttribute("src")) return img.getAttribute("src");
    }
    return "./assets/" + "logo-kemenag.png";
  }

  function countTotalDocs(folders) {
    var total = 0;
    var map = folders || {};
    var keys = Object.keys(map);
    for (var i = 0; i < keys.length; i++) {
      if (Array.isArray(map[keys[i]])) total += map[keys[i]].length;
    }
    return total;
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
      external: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
      shield: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
      clock: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
      building: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/><path d="M9 9h1"/><path d="M9 13h1"/><path d="M9 17h1"/></svg>',
      folder: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>',
      calendar: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
      bolt: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
      layers: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
      lock: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
      chart: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
      user: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
      arrowUp: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>',
      arrowRight: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
      pause: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>',
      play: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
      star: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>'
    };
    return icons[name] || "";
  }

  function renderPdfEmbedFrame(doc, options) {
    var u = getUtils();
    var esc = u.escapeHtml;
    var opts = options || {};
    var item = doc || {};
    var previewUrl = typeof u.buildDrivePreviewUrl === "function" ? u.buildDrivePreviewUrl(item) : "";
    var titleText = esc(item.name || "Dokumen PDF PPID");
    var viewUrl = esc(safeUrl(item.viewUrl || previewUrl));
    var downloadUrl = esc(safeUrl(item.downloadUrl || item.viewUrl || previewUrl));

    if (!previewUrl) {
      return (
        '<div class="notice-box notice-box--warning" role="status">' +
        '<p style="margin:0"><strong>Pratinjau tidak tersedia:</strong> Tautan pratinjau Google Drive untuk dokumen ini belum valid.</p>' +
        "</div>"
      );
    }

    var showHeader = opts.showHeader !== false;
    var headerHtml = showHeader
      ? '<div class="pdf-embed-shell__bar">' +
        '<p class="pdf-embed-shell__name">' + iconSvg("doc") + " " + titleText + "</p>" +
        '<div class="pdf-embed-shell__links">' +
        '<a class="btn btn--secondary btn--sm" href="' + viewUrl + '" target="_blank" rel="noopener noreferrer">' + iconSvg("external") + " <span>Buka di Tab Baru</span></a>" +
        '<a class="btn btn--primary btn--sm" href="' + downloadUrl + '" target="_blank" rel="noopener noreferrer">' + iconSvg("download") + " <span>Unduh</span></a>" +
        "</div>" +
        "</div>"
      : "";

    var iframeLoadingAttr = opts.eager ? "" : ' loading="lazy"';
    return (
      '<div class="pdf-embed-shell">' +
      headerHtml +
      '<iframe class="pdf-embed-frame" src="' + esc(previewUrl) + '" title="Pratinjau PDF ' + titleText + '" width="100%" height="640"' + iframeLoadingAttr + ' referrerpolicy="no-referrer-when-downgrade"></iframe>' +
      "</div>"
    );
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

    if (opts.isLoading) {
      return (
        '<div class="card card--soft" role="status" aria-live="polite">' +
        '<p style="margin:0 0 12px 0;color:var(--color-text-muted)">Memuat dokumen terbaru dari Google Drive...</p>' +
        '<div class="skeleton-line skeleton-line--lg"></div>' +
        '<div class="skeleton-line skeleton-line--md"></div>' +
        '<div class="skeleton-line skeleton-line--sm"></div>' +
        "</div>"
      );
    }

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
      var previewUrl = typeof u.buildDrivePreviewUrl === "function" ? u.buildDrivePreviewUrl(d) : "";
      var folderAttr = d.folderKey || (folderMeta && folderMeta.key) || "";
      var catBadge = opts.showFolderBadge && d.folderKey
        ? '<span class="badge badge--teal">' + esc(titleMap[d.folderKey] || d.folderKey) + "</span>"
        : "";
      var embedBtn = previewUrl && d.id
        ? '<button type="button" class="btn btn--secondary btn--sm" data-preview-doc-id="' + esc(d.id) + '" data-preview-folder="' + esc(folderAttr) + '">' +
          iconSvg("eye") + ' <span>Baca (Embed)</span><span class="sr-only"> ' + docName + "</span></button>"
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
        embedBtn +
        '<a class="btn btn--secondary btn--sm" href="' + vUrl + '" target="_blank" rel="noopener noreferrer">' +
        iconSvg("external") + ' <span>Tab Baru</span><span class="sr-only"> ' + docName + "</span></a>" +
        '<a class="btn btn--primary btn--sm" href="' + dlUrl + '" target="_blank" rel="noopener noreferrer">' +
        iconSvg("download") + ' <span>Unduh</span><span class="sr-only"> ' + docName + "</span></a>" +
        "</div>" +
        "</li>";
    }
    html += "</ul>";
    return html;
  }

  function renderErrorBanner(state) {
    if (!state.error) return "";
    return (
      '<div class="notice-box notice-box--error stack-sm" role="alert">' +
      "<p style=\"margin:0\"><strong>Gagal memuat data server:</strong> " + getUtils().escapeHtml(state.error) + "</p>" +
      '<div><button type="button" class="btn btn--secondary btn--sm" data-action="refresh-data">' + iconSvg("refresh") + " Coba Muat Ulang</button></div>" +
      "</div>"
    );
  }

  function renderPreviewBanner(state) {
    if (!state.previewMode) return "";
    return (
      '<div class="preview-status" role="status">' +
      '<span class="badge badge--neutral">Mode Pratinjau</span>' +
      "<span><code>API_BASE_URL</code> di <code>frontend/config.js</code> belum diisi URL Web App Apps Script (<code>/exec</code>). Tampilan portal siap; sinkronisasi dokumen Drive dan kirim formulir akan aktif setelah backend terpasang.</span>" +
      "</div>"
    );
  }

  function mergeDynamicConfig(baseConfig, cms) {
    var base = baseConfig || getConfig();
    if (!cms || typeof cms !== "object") return base;
    var s = cms.settings || {};
    var imgs = cms.images || {};
    var merged = Object.assign({}, base);

    merged.SERVICE_INFO = Object.assign({}, base.SERVICE_INFO || {});
    if (s.alamat_layanan) merged.SERVICE_INFO.address = s.alamat_layanan;
    if (s.jam_layanan) merged.SERVICE_INFO.serviceHours = s.jam_layanan;
    if (s.email_resmi) merged.SERVICE_INFO.email = s.email_resmi;
    if (s.whatsapp_resmi) merged.SERVICE_INFO.whatsapp = s.whatsapp_resmi;
    if (s.biaya_layanan) merged.SERVICE_INFO.cost = s.biaya_layanan;

    merged.LEADERSHIP = Object.assign({}, base.LEADERSHIP || {});
    if (s.nama_kepala_bdk) merged.LEADERSHIP.headName = s.nama_kepala_bdk;
    if (s.jabatan_kepala_bdk) merged.LEADERSHIP.headPosition = s.jabatan_kepala_bdk;
    if (s.lhkpn_label) merged.LEADERSHIP.lhkpnLabel = s.lhkpn_label;
    if (s.lhkpn_url) merged.LEADERSHIP.lhkpnUrl = s.lhkpn_url;
    if (s.profil_ringkas) merged.LEADERSHIP.profileSummary = s.profil_ringkas;
    if (imgs.nama_kepala_bdk) merged.LEADERSHIP.headPhotoUrl = imgs.nama_kepala_bdk;

    if (s.maklumat_pelayanan) merged.MAKLUMAT = s.maklumat_pelayanan;
    if (imgs.hero_bg_image) merged.HERO_BG_IMAGE_URL = imgs.hero_bg_image;
    if (imgs.logo_instansi) merged.LOGO_URL = imgs.logo_instansi;

    if (Array.isArray(cms.officials) && cms.officials.length > 0) {
      merged.OFFICIALS = cms.officials.map(function (o) {
        return {
          role: o.role || "",
          name: o.name || "",
          position: o.duty || o.position || "",
          photoUrl: o.photoUrl || ""
        };
      });
    }
    return merged;
  }

  function renderNewsSection(state, config) {
    var esc = getUtils().escapeHtml;
    var links = config.LINKS || {};
    var newsState = state.news || {};
    var items = Array.isArray(newsState.items) ? newsState.items : [];
    var sourceUrl = safeUrl(newsState.sourceUrl || ((links.mainSite || "https://bdkbandung.kemenag.go.id/").replace(/\/+$/, "") + "/berita"));

    var contentHtml = "";
    if (state.loading && !state.previewMode && items.length === 0) {
      contentHtml =
        '<div class="card card--soft" role="status">' +
        '<p style="margin:0 0 12px 0;color:var(--color-text-muted)">Memuat berita terbaru dari website utama BDK Bandung...</p>' +
        '<div class="skeleton-line skeleton-line--lg"></div>' +
        '<div class="skeleton-line skeleton-line--md"></div>' +
        "</div>";
    } else if (items.length === 0) {
      contentHtml =
        '<div class="notice-box notice-box--info stack-xs">' +
        '<p style="margin:0"><strong>Berita Website Utama BDK Bandung:</strong> Daftar berita bergambar akan tampil otomatis setelah koneksi backend Apps Script aktif.</p>' +
        '<div><a class="btn btn--secondary btn--sm" href="' + esc(sourceUrl) + '" target="_blank" rel="noopener noreferrer">' + iconSvg("external") + " Buka Berita di bdkbandung.kemenag.go.id</a></div>" +
        "</div>";
    } else {
      contentHtml = '<div class="news-grid">';
      for (var i = 0; i < items.length; i++) {
        var n = items[i] || {};
        var nUrl = esc(safeUrl(n.url || sourceUrl));
        var imgSrc = safeUrl(n.imageUrl);
        var mediaHtml = imgSrc && imgSrc !== "#"
          ? '<div class="news-card__media"><img class="news-card__img" src="' + esc(imgSrc) + '" alt="' + esc(n.title || "Berita BDK Bandung") + '" width="640" height="360" loading="lazy" referrerpolicy="no-referrer"></div>'
          : "";
        contentHtml +=
          '<article class="news-card">' +
          '<a class="news-card__link" href="' + nUrl + '" target="_blank" rel="noopener noreferrer">' +
          mediaHtml +
          '<div class="news-card__body">' +
          '<div class="news-card__meta">' +
          '<span class="badge badge--teal">' + esc(n.category || "Berita") + "</span>" +
          (n.date ? '<span class="news-card__date">' + esc(n.date) + "</span>" : "") +
          "</div>" +
          '<h3 class="news-card__title">' + esc(n.title || "Berita BDK Bandung") + "</h3>" +
          (n.excerpt ? '<p class="news-card__excerpt">' + esc(n.excerpt) + "</p>" : "") +
          '<span class="news-card__cta">Baca di Website BDK Bandung ' + iconSvg("external") + "</span>" +
          "</div>" +
          "</a>" +
          "</article>";
      }
      contentHtml += "</div>";
    }

    return (
      '<section aria-labelledby="news-heading">' +
      '<div class="section-heading">' +
      '<div><h2 id="news-heading" style="margin:0">Berita Terbaru BDK Bandung</h2><p class="section-heading__sub">Disinkronkan otomatis beserta gambar dari website utama Balai Diklat Keagamaan Bandung.</p></div>' +
      '<a class="btn btn--secondary btn--sm" href="' + esc(sourceUrl) + '" target="_blank" rel="noopener noreferrer">' + iconSvg("external") + " Semua Berita</a>" +
      "</div>" +
      contentHtml +
      "</section>"
    );
  }

  function renderBeranda(state, config) {
    var u = getUtils();
    var esc = u.escapeHtml;
    var inst = config.INSTITUTION || {};
    var svc = config.SERVICE_INFO || {};
    var links = config.LINKS || {};
    var stats = state.stats || {};
    var titleMap = folderTitleMap(config);
    var query = String(state.searchQuery || "").trim();
    var searchResults = query ? u.filterDocuments(state.folders, query) : [];
    var totalDocs = typeof stats.totalDocuments === "number" && stats.totalDocuments > 0
      ? stats.totalDocuments
      : countTotalDocs(state.folders);

    var chips = Array.isArray(config.HERO_SEARCH_CHIPS) ? config.HERO_SEARCH_CHIPS : [];
    var chipsHtml = '<div class="hero-chips" aria-label="Pintasan pencarian populer">';
    for (var c = 0; c < chips.length; c++) {
      var ch = chips[c];
      if (ch.route) {
        chipsHtml += '<a class="hero-chip" href="' + esc(ch.route) + '">' + esc(ch.label) + "</a>";
      } else {
        chipsHtml += '<button type="button" class="hero-chip" data-hero-chip-query="' + esc(ch.query || ch.label) + '">' + esc(ch.label) + "</button>";
      }
    }
    chipsHtml += "</div>";

    var hasHeroPhoto = !!String(config.HERO_BG_IMAGE_URL || "").trim();
    var heroPhotoHtml = hasHeroPhoto
      ? '<img class="nimbus-hero__photo" src="' + esc(safeUrl(config.HERO_BG_IMAGE_URL)) + '" alt="" width="1600" height="900" fetchpriority="high" referrerpolicy="no-referrer">'
      : "";

    var searchBandHtml = "";
    if (query) {
      searchBandHtml =
        '<section id="search-results-band" class="search-results-band" aria-label="Hasil pencarian dokumen">' +
        '<div class="container stack-sm">' +
        '<div class="section-heading">' +
        '<div><h2 style="margin:0">Hasil Pencarian Dokumen</h2><p class="section-heading__sub">Menampilkan ' + searchResults.length + ' dokumen untuk kata kunci &ldquo;' + esc(query) + '&rdquo;.</p></div>' +
        '<button type="button" class="btn btn--secondary btn--sm" data-action="clear-search">Tutup Hasil</button>' +
        "</div>" +
        renderDocumentsList(searchResults, null, {
          showFolderBadge: true,
          folderTitles: titleMap,
          customEmptyMessage: "Tidak ditemukan dokumen yang cocok dengan kata kunci tersebut. Coba kata kunci lain seperti SK, DIP, DIPA, SOP, atau Laporan."
        }) +
        "</div>" +
        "</section>";
    }

    var quickActions = [
      { code: "01", icon: "doc", title: "Permohonan Informasi", desc: "Ajukan permintaan data publik daring sesuai 3 kategori PERKI SLIP.", href: "#permohonan/permohonan", cta: "Isi Formulir" },
      { code: "02", icon: "alert", title: "Pengajuan Keberatan", desc: "Sampaikan keberatan tertulis kepada Atasan PPID sesuai Pasal 35 UU KIP.", href: "#permohonan/keberatan", cta: "Ajukan Keberatan" },
      { code: "03", icon: "clock", title: "Cek Status Tiket", desc: "Pantau progres verifikasi hingga penyelesaian tiket tanpa menampilkan data pribadi.", href: "#permohonan/status", cta: "Lacak Tiket" },
      { code: "04", icon: "star", title: "Feedback Layanan", desc: "Berikan penilaian kecepatan, kemudahan, dan kesesuaian informasi pasca-layanan.", href: "#permohonan/feedback", cta: "Isi Feedback" }
    ];
    var quickHtml = '<div class="quick-services">';
    for (var qa = 0; qa < quickActions.length; qa++) {
      var item = quickActions[qa];
      quickHtml +=
        '<a class="quick-service-card" href="' + item.href + '">' +
        '<div class="quick-service-card__top">' +
        '<span class="quick-service-card__icon">' + iconSvg(item.icon) + "</span>" +
        '<span class="pixel-tag">' + item.code + "</span>" +
        "</div>" +
        '<div class="stack-xs">' +
        '<h3 class="quick-service-card__title">' + esc(item.title) + "</h3>" +
        '<p class="quick-service-card__desc">' + esc(item.desc) + "</p>" +
        "</div>" +
        '<span class="quick-service-card__cta">' + esc(item.cta) + " " + iconSvg("arrowRight") + "</span>" +
        "</a>";
    }
    quickHtml += "</div>";

    var fbCount = Number(stats.feedbackCount || 0);
    var fbDisplay = fbCount > 0 && stats.feedbackAvgScore !== null && stats.feedbackAvgScore !== undefined
      ? '<div class="metric-tile__value">' + esc(String(stats.feedbackAvgScore)) + ' / 5.0</div><div class="metric-tile__label">Rata-Rata Kepuasan (' + fbCount + " responden)</div>"
      : '<div class="metric-tile__value metric-tile__value--muted">Belum ada penilaian</div><div class="metric-tile__label">Evaluasi Kepuasan Layanan</div>';

    var dirKeys = ["dip", "berkala", "sertaMerta", "setiapSaat", "dikecualikan", "standar", "laporan"];
    var dirHtml = '<ul class="category-directory">';
    for (var d = 0; d < dirKeys.length; d++) {
      var dk = dirKeys[d];
      if (dk === "dikecualikan") {
        dirHtml +=
          '<li class="directory-row"><a class="directory-row__link" href="#informasi/dikecualikan">' +
          '<div class="directory-row__main"><span class="pixel-tag">DIK</span><div class="directory-row__text">' +
          '<span class="directory-row__title">Informasi yang Dikecualikan</span>' +
          '<span class="directory-row__desc">Ketentuan Pasal 17 UU KIP dan daftar SK informasi yang dikecualikan berdasarkan uji konsekuensi.</span>' +
          '</div></div><span class="badge badge--amber">Pasal 17 UU KIP</span></a></li>';
        continue;
      }
      var fMeta = findFolderMeta(config, dk);
      var count = Array.isArray(state.folders[dk]) ? state.folders[dk].length : 0;
      var href = dk === "laporan" ? "#laporan" : dk === "standar" ? "#standar-layanan" : "#informasi/" + dk;
      dirHtml +=
        '<li class="directory-row"><a class="directory-row__link" href="' + href + '">' +
        '<div class="directory-row__main"><span class="pixel-tag">' + esc(fMeta.code || "00") + '</span><div class="directory-row__text">' +
        '<span class="directory-row__title">' + esc(fMeta.title) + "</span>" +
        '<span class="directory-row__desc">' + esc(fMeta.description) + "</span>" +
        '</div></div><span class="badge badge--teal mono">' + count + " file</span></a></li>";
    }
    dirHtml += "</ul>";

    var paused = !!state.heroMotionPaused;
    var heroCanvasHtml = hasHeroPhoto
      ? ""
      : '<canvas id="hero-dither-canvas" class="nimbus-hero__canvas" aria-hidden="true"></canvas>';
    var motionToggleHtml = (state.prefersReducedMotion || hasHeroPhoto)
      ? ""
      : '<button id="hero-motion-toggle" type="button" class="hero-motion-btn" data-action="toggle-hero-motion" aria-pressed="' + (paused ? "true" : "false") + '" aria-label="' + (paused ? "Jalankan animasi latar hero" : "Jeda animasi latar hero") + '">' +
        iconSvg(paused ? "play" : "pause") +
        "</button>";
    return (
      '<div>' +
      '<section class="nimbus-hero' + (hasHeroPhoto ? " nimbus-hero--has-photo" : "") + '" aria-label="Pencarian dan pengantar PPID BDK Bandung">' +
      heroPhotoHtml +
      heroCanvasHtml +
      '<div class="nimbus-hero__scrim" aria-hidden="true"></div>' +
      '<div class="container nimbus-hero__stage">' +
      '<p class="nimbus-hero__org">' + esc(inst.ministry) + " &bull; " + esc(inst.unitName) + "</p>" +
      '<h1 class="nimbus-hero__title">Layanan Keterbukaan Informasi Publik</h1>' +
      '<p class="nimbus-hero__subtitle">' + esc(inst.tagline) + ". Temukan dokumen publik, baca PDF langsung di portal, atau ajukan permohonan informasi secara daring.</p>" +
      '<form id="global-search-form" class="hero-composer" role="search">' +
      '<div class="hero-composer__input-row">' +
      '<label class="sr-only" for="global-search-input">Cari dokumen publik lintas 7 folder PPID BDK Bandung</label>' +
      '<input id="global-search-input" class="hero-composer__input" type="search" value="' + esc(state.searchQuery) + '" placeholder="Cari SK PPID, DIP, DIPA, LKJiP, SOP, Alur Layanan...">' +
      "</div>" +
      '<div class="hero-composer__bar">' +
      chipsHtml +
      '<div class="hero-composer__controls">' +
      (query ? '<button type="button" class="hero-composer__reset" data-action="clear-search">Reset</button>' : "") +
      '<button type="submit" class="hero-composer__submit" aria-label="Cari dokumen PPID">' + iconSvg("arrowUp") + "</button>" +
      "</div>" +
      "</div>" +
      "</form>" +
      "</div>" +
      motionToggleHtml +
      "</section>" +
      searchBandHtml +
      '<div class="container home-content stack-xl">' +
      renderErrorBanner(state) +
      '<section aria-labelledby="quick-services-heading">' +
      '<div class="section-heading">' +
      '<div><h2 id="quick-services-heading" style="margin:0">Layanan Informasi End-to-End</h2><p class="section-heading__sub">Akses langsung loket permohonan, pengajuan keberatan, pelacakan status tiket, hingga feedback pasca-layanan.</p></div>' +
      "</div>" +
      quickHtml +
      "</section>" +
      '<section class="stats-split" aria-labelledby="stats-heading">' +
      '<div class="stack-sm">' +
      '<span class="pixel-tag">DATA NYATA PPID</span>' +
      '<h2 id="stats-heading" style="margin:0">Transparansi Layanan &amp; Arsip Terbuka</h2>' +
      '<p class="prose-measure" style="margin:0;color:var(--color-text-secondary)">Seluruh jumlah dokumen dan statistik permohonan di samping ditarik langsung dari Google Drive publik dan register Google Sheets PPID Pelaksana BDK Bandung.</p>' +
      '<div style="display:flex;flex-wrap:wrap;gap:10px;padding-top:4px">' +
      '<a class="btn btn--primary" href="#laporan">Lihat Laporan Lengkap</a>' +
      '<button type="button" class="btn btn--secondary" data-action="refresh-data">' + iconSvg("refresh") + " <span>Segarkan Data Drive</span></button>" +
      "</div>" +
      "</div>" +
      '<div class="stats-split__grid">' +
      '<div class="metric-tile"><div class="metric-tile__value">' + totalDocs + '</div><div class="metric-tile__label">Dokumen Publik Tersedia</div></div>' +
      '<div class="metric-tile"><div class="metric-tile__value">' + Number(stats.totalPermohonan || 0) + '</div><div class="metric-tile__label">Total Permohonan Masuk</div></div>' +
      '<div class="metric-tile"><div class="metric-tile__value">' + Number(stats.selesaiPermohonan || 0) + '</div><div class="metric-tile__label">Permohonan Selesai</div></div>' +
      '<div class="metric-tile">' + fbDisplay + "</div>" +
      "</div>" +
      "</section>" +
      '<section aria-labelledby="directory-heading">' +
      '<div class="section-heading">' +
      '<div><h2 id="directory-heading" style="margin:0">Direktori Informasi Publik &amp; Standar Layanan</h2><p class="section-heading__sub">Setiap dokumen PDF yang diunggah ke Google Drive otomatis tampil dan dapat dibaca langsung melalui Embed PDF di portal ini.</p></div>' +
      "</div>" +
      dirHtml +
      "</section>" +
      renderNewsSection(state, config) +
      '<section class="grid-2" aria-label="Standar waktu biaya dan meja layanan">' +
      '<div class="card stack-sm">' +
      '<h3 style="margin:0">Waktu, Biaya, &amp; Dasar Layanan</h3>' +
      '<p style="margin:0"><strong>Biaya:</strong> ' + esc(svc.cost) + "</p>" +
      '<p style="margin:0"><strong>Tanggapan Permohonan:</strong> ' + esc(svc.responseSla) + "</p>" +
      '<p style="margin:0"><strong>Layanan Keberatan:</strong> ' + esc(svc.objectionSla) + "</p>" +
      '<div><a href="#standar-layanan">Buka Maklumat, SOP, &amp; FAQ PPID</a></div>' +
      "</div>" +
      '<div class="card stack-sm">' +
      '<h3 style="margin:0">Meja Layanan PPID BDK Bandung</h3>' +
      '<p style="margin:0"><strong>Alamat:</strong> ' + esc(svc.address) + "</p>" +
      '<p style="margin:0"><strong>Jam Layanan:</strong> ' + esc(svc.serviceHours) + "</p>" +
      '<p style="margin:0"><strong>Kontak:</strong> ' + esc(svc.email) + " | " + esc(svc.whatsapp) + "</p>" +
      '<div style="display:flex;flex-wrap:wrap;gap:14px">' +
      '<a href="' + esc(safeUrl(links.mainSite)) + '" target="_blank" rel="noopener noreferrer">Website BDK Bandung</a>' +
      '<a href="' + esc(safeUrl(links.ppidKemenag)) + '" target="_blank" rel="noopener noreferrer">PPID Utama Kemenag</a>' +
      "</div>" +
      "</div>" +
      "</section>" +
      renderPreviewBanner(state) +
      "</div>" +
      "</div>"
    );
  }

  function renderProfil(state, config) {
    var esc = getUtils().escapeHtml;
    var inst = config.INSTITUTION || {};
    var lead = config.LEADERSHIP || {};
    var officials = config.OFFICIALS || [];
    var folderMeta = findFolderMeta(config, "profil");
    var docs = (state.folders && state.folders.profil) || [];

    var officialsHtml = '<div class="grid-3">';
    for (var i = 0; i < officials.length; i++) {
      var o = officials[i];
      var oPhoto = safeUrl(o.photoUrl);
      var oPhotoHtml = oPhoto && oPhoto !== "#"
        ? '<img class="official-photo" src="' + esc(oPhoto) + '" alt="Foto ' + esc(o.name || o.role) + '" width="64" height="64" loading="lazy" referrerpolicy="no-referrer">'
        : "";
      officialsHtml +=
        '<div class="card stack-xs">' +
        '<div class="official-header">' +
        oPhotoHtml +
        '<div class="stack-xs" style="min-width:0">' +
        '<span class="badge badge--teal">' + esc(o.role) + "</span>" +
        '<h3 style="margin:4px 0 0 0">' + esc(o.name) + "</h3>" +
        "</div>" +
        "</div>" +
        '<p style="margin:0;color:var(--color-text-muted)">' + esc(o.position || o.duty || "") + "</p>" +
        "</div>";
    }
    officialsHtml += "</div>";

    var headPhoto = safeUrl(lead.headPhotoUrl);
    var headPhotoHtml = headPhoto && headPhoto !== "#"
      ? '<img class="official-photo official-photo--lg" src="' + esc(headPhoto) + '" alt="Foto ' + esc(lead.headName || "Kepala BDK Bandung") + '" width="72" height="72" loading="lazy" referrerpolicy="no-referrer">'
      : "";

    var lhkpnAction = lead.lhkpnUrl
      ? '<a class="btn btn--secondary btn--sm" href="' + esc(safeUrl(lead.lhkpnUrl)) + '" target="_blank" rel="noopener noreferrer">' + iconSvg("external") + " Buka Dokumen LHKPN</a>"
      : '<p class="field__hint">Tautan LHKPN dapat diisi langsung pada tab <code>Pengaturan_Portal</code> (kunci <code>lhkpn_url</code>) di Google Sheets atau diunggah sebagai PDF pada folder Drive <code>01_Profil_dan_SK_PPID</code>.</p>';

    return (
      '<div>' +
      '<section class="page-header"><div class="container">' +
      '<div class="page-header__meta"><span class="pixel-tag">01 PROFIL</span></div>' +
      "<h1>Profil PPID &amp; Instansi BDK Bandung</h1>" +
      '<p class="page-header__lead">Profil kelembagaan PPID Pelaksana, profil pimpinan dan LHKPN, struktur organisasi, serta arsip SK Penetapan PPID BDK Bandung.</p>' +
      "</div></section>" +
      '<div class="container page-shell stack-lg">' +
      renderErrorBanner(state) +
      renderPreviewBanner(state) +
      '<section class="grid-2">' +
      '<div class="card stack-sm">' +
      '<h2 style="margin:0">Visi &amp; Misi Layanan Informasi</h2>' +
      '<p style="margin:0"><strong>Visi:</strong> Mewujudkan layanan informasi publik kediklatan keagamaan yang transparan, akuntabel, cepat, dan mudah diakses oleh seluruh masyarakat.</p>' +
      '<ul style="margin:0;padding-left:18px">' +
      "<li>Menyediakan dan memutakhirkan Daftar Informasi Publik (DIP) secara berkala.</li>" +
      "<li>Memberikan pelayanan permohonan informasi yang ramah, tepat waktu, dan bebas biaya layanan.</li>" +
      "<li>Menjaga kerahasiaan data pribadi pemohon dan informasi yang dikecualikan sesuai peraturan perundang-undangan.</li>" +
      "</ul>" +
      "</div>" +
      '<div class="card stack-sm">' +
      '<h2 style="margin:0">Tugas &amp; Fungsi Utama PPID</h2>' +
      '<ul style="margin:0;padding-left:18px">' +
      "<li>Menghimpun, mengklasifikasikan, dan mendokumentasikan informasi publik di lingkungan BDK Bandung.</li>" +
      "<li>Menyusun dan memperbarui Daftar Informasi Publik (DIP) serta usulan informasi yang dikecualikan.</li>" +
      "<li>Melayani permohonan informasi publik, pencatatan register, dan koordinasi penyelesaian keberatan dengan Atasan PPID serta PPID Utama Kemenag.</li>" +
      "<li>Menyusun laporan layanan informasi publik secara berkala.</li>" +
      "</ul>" +
      "</div>" +
      "</section>" +
      '<section class="grid-2" aria-label="Profil Instansi dan Pimpinan">' +
      '<div class="card stack-sm">' +
      '<h2 style="margin:0">Profil Instansi &amp; Budaya Kerja</h2>' +
      '<p style="margin:0">' + esc(lead.profileSummary || "") + "</p>" +
      '<p style="margin:0"><strong>Budaya Kerja Zona Integritas:</strong> ' + esc(inst.workCulture) + "</p>" +
      "</div>" +
      '<div class="card stack-sm">' +
      '<h2 style="margin:0">Profil Pimpinan &amp; LHKPN</h2>' +
      '<div class="official-header">' +
      headPhotoHtml +
      '<div class="stack-xs" style="min-width:0">' +
      '<p style="margin:0"><strong>' + esc(lead.headName || "[Isi Nama Kepala BDK Bandung]") + "</strong></p>" +
      '<p style="margin:0;color:var(--color-text-muted)">' + esc(lead.headPosition || "Kepala Balai Diklat Keagamaan Bandung") + "</p>" +
      "</div>" +
      "</div>" +
      '<p style="margin:0"><strong>' + esc(lead.lhkpnLabel || "LHKPN") + "</strong></p>" +
      lhkpnAction +
      "</div>" +
      "</section>" +
      '<section class="stack-sm">' +
      "<h2>Struktur Organisasi Pengelola PPID</h2>" +
      officialsHtml +
      "</section>" +
      '<section class="card stack-sm">' +
      "<h2>Dokumen Resmi, SK PPID, &amp; Profil (Embed PDF)</h2>" +
      '<p style="margin:0;color:var(--color-text-muted)">Dokumen di bawah ditarik otomatis dari folder Drive <code>01_Profil_dan_SK_PPID</code>. Klik <strong>Baca (Embed)</strong> untuk membaca PDF langsung di portal.</p>' +
      renderDocumentsList(docs, folderMeta, { isLoading: !!state.loading && !state.previewMode }) +
      "</section>" +
      "</div>" +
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
        '<button type="button" class="tab-btn" role="tab" id="tab-info-' + t.key + '" tabindex="' + (selected ? "0" : "-1") + '" aria-selected="' + (selected ? "true" : "false") + '" aria-controls="panel-info" data-route="#informasi/' + t.key + '">' +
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
        '<div class="notice-box notice-box--warning stack-xs">' +
        '<p style="margin:0"><strong>Ketentuan Informasi Dikecualikan (Pasal 17 UU No. 14 Tahun 2008):</strong></p>' +
        '<p style="margin:0">Informasi yang dikecualikan bersifat rahasia dan tidak dapat diakses umum berdasarkan hasil uji konsekuensi (misalnya data pribadi pegawai/peserta diklat atau materi investigasi internal yang masih berjalan). Yang dipublikasikan pada laman ini adalah <strong>Daftar/SK Informasi yang Dikecualikan (DIK)</strong> beserta dasar hukumnya.</p>' +
        "</div>";
    }

    var headingTitle = activeTab === "dikecualikan" ? "Informasi yang Dikecualikan" : folderMeta.title;
    var headingDesc = activeTab === "dikecualikan"
      ? "Daftar jenis informasi yang dikecualikan beserta penetapan SK dari folder DIP & DIK."
      : folderMeta.description;

    return (
      '<div>' +
      '<section class="page-header"><div class="container">' +
      '<div class="page-header__meta"><span class="pixel-tag">02-05 ARSIP</span></div>' +
      "<h1>Daftar &amp; Klasifikasi Informasi Publik</h1>" +
      '<p class="page-header__lead">Telusuri Daftar Informasi Publik (DIP), Informasi Berkala, Serta-Merta, Setiap Saat, dan Daftar Informasi yang Dikecualikan.</p>' +
      "</div></section>" +
      '<div class="container page-shell stack-lg">' +
      renderErrorBanner(state) +
      renderPreviewBanner(state) +
      '<section class="card stack-md">' +
      tabButtons +
      '<div id="panel-info" role="tabpanel" aria-labelledby="tab-info-' + activeTab + '" class="stack-md">' +
      '<div class="section-heading">' +
      "<div>" +
      '<h2 style="margin-bottom:4px">' + esc(headingTitle) + "</h2>" +
      '<p class="prose-measure" style="margin:0;color:var(--color-text-muted)">' + esc(headingDesc) + "</p>" +
      "</div>" +
      '<span class="badge badge--teal mono">' + docs.length + " dokumen</span>" +
      "</div>" +
      extraBanner +
      '<div class="field">' +
      '<label class="field__label" for="folder-search-input">Saring dokumen pada kategori ini</label>' +
      '<input id="folder-search-input" class="input" type="search" value="' + esc(filterQ) + '" placeholder="Ketik kata kunci nama file...">' +
      "</div>" +
      renderDocumentsList(docs, folderMeta, {
        isLoading: !!state.loading && !state.previewMode,
        customEmptyMessage: filterQ
          ? "Tidak ada dokumen yang cocok dengan filter \"" + filterQ + "\" pada kategori ini."
          : folderMeta.emptyMessage
      }) +
      "</div>" +
      "</section>" +
      "</div>" +
      "</div>"
    );
  }

  function renderStandarLayanan(state, config) {
    var u = getUtils();
    var esc = u.escapeHtml;
    var svc = config.SERVICE_INFO || {};
    var links = config.LINKS || {};
    var procedures = Array.isArray(config.SERVICE_PROCEDURES) ? config.SERVICE_PROCEDURES : [];
    var faqs = Array.isArray(config.FAQ_ITEMS) ? config.FAQ_ITEMS : [];
    var folderMeta = findFolderMeta(config, "standar");
    var docs = (state.folders && state.folders.standar) || [];

    var procHtml = '<div class="grid-2">';
    for (var p = 0; p < procedures.length; p++) {
      var proc = procedures[p];
      procHtml +=
        '<article class="card stack-xs">' +
        '<span class="pixel-tag">' + esc(proc.code || "0" + (p + 1)) + "</span>" +
        '<h3 style="margin:4px 0 0 0">' + esc(proc.title) + "</h3>" +
        '<p style="margin:0;color:var(--color-text-secondary)">' + esc(proc.summary) + "</p>" +
        "</article>";
    }
    procHtml += "</div>";

    var pdfWorkspaceHtml = "";
    if (state.loading && !state.previewMode && docs.length === 0) {
      pdfWorkspaceHtml = renderDocumentsList([], folderMeta, { isLoading: true });
    } else if (docs.length === 0) {
      pdfWorkspaceHtml =
        '<div class="notice-box notice-box--info" role="status">' +
        '<p style="margin:0"><strong>Status Dokumen SOP &amp; Alur:</strong> ' + esc(folderMeta.emptyMessage) + " Unggah file PDF (SOP PPID, Alur Layanan, Tata Cara Sengketa, Maklumat bertanda tangan) ke folder Drive <code>06_Standar_Layanan_dan_SOP</code> agar otomatis tampil dalam penampil Embed PDF di sini.</p>" +
        "</div>";
    } else {
      var selectedDoc = docs[0];
      if (state.selectedStandarDocId) {
        for (var sd = 0; sd < docs.length; sd++) {
          if (docs[sd].id === state.selectedStandarDocId) {
            selectedDoc = docs[sd];
            break;
          }
        }
      }
      var listButtons = '<ul class="pdf-workspace__list" aria-label="Daftar PDF Standar Layanan dan SOP">';
      for (var di = 0; di < docs.length; di++) {
        var docItem = docs[di];
        var isCurrent = selectedDoc && docItem.id === selectedDoc.id;
        listButtons +=
          '<li><button type="button" class="pdf-workspace__item-btn" data-select-standar-doc="' + esc(docItem.id) + '"' + (isCurrent ? ' aria-current="true"' : "") + ">" +
          "<strong>" + esc(docItem.name) + "</strong>" +
          '<span class="pdf-workspace__item-meta">' + esc(u.formatDateId(docItem.updatedAt)) + " &bull; " + esc(u.formatFileSize(docItem.sizeBytes || 0)) + "</span>" +
          "</button></li>";
      }
      listButtons += "</ul>";

      pdfWorkspaceHtml =
        '<div class="pdf-workspace">' +
        listButtons +
        renderPdfEmbedFrame(selectedDoc) +
        "</div>";
    }

    var faqHtml = '<div class="faq-list">';
    for (var fi = 0; fi < faqs.length; fi++) {
      var fq = faqs[fi];
      faqHtml +=
        '<details class="faq-item">' +
        '<summary class="faq-item__summary">' + esc(fq.question) + "</summary>" +
        '<p class="faq-item__body">' + esc(fq.answer) + "</p>" +
        "</details>";
    }
    faqHtml += "</div>";

    return (
      '<div>' +
      '<section class="page-header"><div class="container">' +
      '<div class="page-header__meta"><span class="pixel-tag">06 STANDAR LAYANAN</span></div>' +
      "<h1>Standar Layanan, SOP, &amp; Regulasi PPID</h1>" +
      '<p class="page-header__lead">Maklumat pelayanan, waktu dan biaya, tata cara permohonan, keberatan, sengketa informasi, pengaduan wewenang, serta dokumen SOP berbasis Embed PDF Google Drive.</p>' +
      "</div></section>" +
      '<div class="container page-shell stack-lg">' +
      renderErrorBanner(state) +
      renderPreviewBanner(state) +
      '<section class="card stack-sm">' +
      '<h2 style="margin:0">Maklumat Pelayanan Informasi Publik</h2>' +
      '<blockquote class="maklumat-quote">' + esc(config.MAKLUMAT) + "</blockquote>" +
      "</section>" +
      '<section class="stack-sm">' +
      "<h2>Cakupan 4 Prosedur Standar Layanan</h2>" +
      procHtml +
      "</section>" +
      '<section class="card stack-md" aria-labelledby="sop-embed-heading">' +
      '<div class="section-heading">' +
      "<div>" +
      '<h2 id="sop-embed-heading" style="margin:0">Dokumen SOP, Alur Layanan, Tata Cara, &amp; Regulasi (Embed PDF)</h2>' +
      '<p class="section-heading__sub">Seluruh file PDF yang diunggah ke folder Drive <code>06_Standar_Layanan_dan_SOP</code> otomatis tampil dan dapat dibaca langsung di bawah ini.</p>' +
      "</div>" +
      '<span class="badge badge--teal mono">' + docs.length + " PDF</span>" +
      "</div>" +
      pdfWorkspaceHtml +
      "</section>" +
      '<section class="grid-2">' +
      '<div class="card stack-sm">' +
      '<h2 style="margin:0">Jadwal, Lokasi, &amp; Biaya</h2>' +
      '<p style="margin:0"><strong>Alamat Meja Layanan:</strong> ' + esc(svc.address) + "</p>" +
      '<p style="margin:0"><strong>Jam Operasional:</strong> ' + esc(svc.serviceHours) + "</p>" +
      '<p style="margin:0"><strong>Biaya Pelayanan:</strong> ' + esc(svc.cost) + "</p>" +
      "</div>" +
      '<div class="card stack-sm">' +
      '<h2 style="margin:0">Dasar Hukum &amp; Kanal Nasional</h2>' +
      '<ul style="margin:0;padding-left:18px">' +
      "<li>Undang-Undang Nomor 14 Tahun 2008 tentang Keterbukaan Informasi Publik</li>" +
      "<li>Peraturan Pemerintah Nomor 61 Tahun 2010 tentang Pelaksanaan UU KIP</li>" +
      "<li>Peraturan Komisi Informasi Nomor 1 Tahun 2021 tentang Standar Layanan Informasi Publik</li>" +
      "<li>Keputusan Menteri Agama RI tentang Pejabat Pengelola Informasi dan Dokumentasi</li>" +
      "</ul>" +
      '<div style="display:flex;flex-wrap:wrap;gap:12px;padding-top:4px">' +
      '<a class="btn btn--secondary btn--sm" href="' + esc(safeUrl(links.lapor)) + '" target="_blank" rel="noopener noreferrer">' + iconSvg("external") + " Kanal SP4N-LAPOR!</a>" +
      '<a class="btn btn--secondary btn--sm" href="' + esc(safeUrl(links.komisiInformasi)) + '" target="_blank" rel="noopener noreferrer">' + iconSvg("external") + " Komisi Informasi</a>" +
      "</div>" +
      "</div>" +
      "</section>" +
      '<section class="stack-sm" aria-labelledby="faq-heading">' +
      '<h2 id="faq-heading" style="margin:0">Pertanyaan Umum (FAQ PPID BDK Bandung)</h2>' +
      faqHtml +
      "</section>" +
      "</div>" +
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
        '<div class="action-row">' +
        '<a class="btn btn--primary" href="#permohonan/status?tiket=' + encodeURIComponent(s.ticketNumber || "") + '">Cek Status Tiket Sekarang</a>' +
        '<button type="button" class="btn btn--secondary" data-copy-text="' + esc(s.ticketNumber) + '">Salin Nomor Tiket</button>' +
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
        '<p class="field__hint">' + esc(slot.hint) + (chosen ? ". Dipilih: <strong>" + esc(chosen.name) + " (" + esc(getUtils().formatFileSize(chosen.size)) + ")</strong>" : "") + "</p>" +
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

  function renderKeberatanForm(state, config, routeParams) {
    var esc = getUtils().escapeHtml;
    var draft = state.keberatanDraft || {};
    var errors = state.keberatanErrors || {};
    var fileMeta = state.keberatanFileMeta;
    var prefillTicket = draft.nomor_tiket_permohonan !== undefined
      ? draft.nomor_tiket_permohonan
      : ((routeParams && routeParams.tiket) || "");

    if (state.keberatanSuccess) {
      var s = state.keberatanSuccess;
      return (
        '<div class="notice-box notice-box--success stack-sm" role="status">' +
        '<h2 style="margin:0;color:#065F46">' + iconSvg("check") + " Pengajuan Keberatan Berhasil Tercatat</h2>" +
        '<p style="margin:0">Nomor Tiket Keberatan: <strong class="mono">' + esc(s.ticketNumber) + "</strong></p>" +
        '<p style="margin:0">Tanggal Pengajuan: ' + esc(s.submittedAt) + " &bull; " +
        (s.emailSent ? "Tanda terima otomatis telah dikirim ke email Anda." : "Simpan nomor tiket di atas untuk memantau tindak lanjut Atasan PPID.") +
        "</p>" +
        '<div class="action-row">' +
        '<a class="btn btn--primary" href="#permohonan/status?tiket=' + encodeURIComponent(s.ticketNumber || "") + '">Cek Status Tiket</a>' +
        '<button type="button" class="btn btn--secondary" data-copy-text="' + esc(s.ticketNumber) + '">Salin Nomor Tiket</button>' +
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
      '<div class="field"><label class="field__label" for="nomor_tiket_permohonan">Nomor Tiket Permohonan Sebelumnya (Jika Ada)</label><input id="nomor_tiket_permohonan" name="nomor_tiket_permohonan" class="input' + (errors.nomor_tiket_permohonan ? " is-invalid" : "") + '" type="text" placeholder="Contoh: PPID-2026-0001" value="' + esc(prefillTicket) + '"' + (errors.nomor_tiket_permohonan ? ' aria-invalid="true" aria-describedby="err-nomor_tiket_permohonan"' : "") + ">" + fieldErrorHtml(errors, "nomor_tiket_permohonan") + "</div>" +
      '<div class="field"><label class="field__label" for="nama_pemohon">Nama Pemohon / Kuasa <span class="field__req">*</span></label><input id="nama_pemohon" name="nama_pemohon" class="input' + (errors.nama_pemohon ? " is-invalid" : "") + '" type="text" value="' + esc(draft.nama_pemohon || "") + '"' + (errors.nama_pemohon ? ' aria-invalid="true" aria-describedby="err-nama_pemohon"' : "") + ">" + fieldErrorHtml(errors, "nama_pemohon") + "</div>" +
      '<div class="field"><label class="field__label" for="keb_email">Alamat Email Aktif <span class="field__req">*</span></label><input id="keb_email" name="email" class="input' + (errors.email ? " is-invalid" : "") + '" type="email" value="' + esc(draft.email || "") + '"' + (errors.email ? ' aria-invalid="true" aria-describedby="err-email"' : "") + ">" + fieldErrorHtml(errors, "email") + "</div>" +
      '<div class="field"><label class="field__label" for="keb_no_hp">Nomor HP / WhatsApp <span class="field__req">*</span></label><input id="keb_no_hp" name="no_hp" class="input' + (errors.no_hp ? " is-invalid" : "") + '" type="tel" value="' + esc(draft.no_hp || "") + '"' + (errors.no_hp ? ' aria-invalid="true" aria-describedby="err-no_hp"' : "") + ">" + fieldErrorHtml(errors, "no_hp") + "</div>" +
      "</div>" +
      '<div class="field"><label class="field__label" for="alasan_keberatan">Alasan Pengajuan Keberatan (Pasal 35 UU KIP) <span class="field__req">*</span></label><select id="alasan_keberatan" name="alasan_keberatan" class="select' + (errors.alasan_keberatan ? " is-invalid" : "") + '"' + (errors.alasan_keberatan ? ' aria-invalid="true" aria-describedby="err-alasan_keberatan"' : "") + '><option value="">-- Pilih alasan keberatan --</option>' + reasonOptions + "</select>" + fieldErrorHtml(errors, "alasan_keberatan") + "</div>" +
      '<div class="field"><label class="field__label" for="uraian_keberatan">Kasus Posisi / Uraian Keberatan <span class="field__req">*</span></label><textarea id="uraian_keberatan" name="uraian_keberatan" class="textarea' + (errors.uraian_keberatan ? " is-invalid" : "") + '"' + (errors.uraian_keberatan ? ' aria-invalid="true" aria-describedby="err-uraian_keberatan"' : "") + ">" + esc(draft.uraian_keberatan || "") + "</textarea>" + fieldErrorHtml(errors, "uraian_keberatan") + "</div>" +
      '<div class="field"><label class="field__label" for="file_lampiran">Lampiran Pendukung / Surat Kuasa Keberatan (Opsional)</label><input id="file_lampiran" name="file_lampiran" data-keberatan-file="true" class="input' + (errors.file_lampiran ? " is-invalid" : "") + '" type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"' + (errors.file_lampiran ? ' aria-invalid="true" aria-describedby="err-file_lampiran"' : "") + '><p class="field__hint">Format PDF, JPG, atau PNG. Maksimal 2 MB.' + (fileMeta ? ". Dipilih: <strong>" + esc(fileMeta.name) + " (" + esc(getUtils().formatFileSize(fileMeta.size)) + ")</strong>" : "") + "</p>" + (fileMeta ? '<div><button type="button" class="btn btn--secondary btn--sm" data-clear-keberatan-file="true">Hapus berkas</button></div>' : "") + fieldErrorHtml(errors, "file_lampiran") + "</div>" +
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
    if (s.indexOf("perpanjangan") !== -1 || s.indexOf("perbaikan") !== -1) return "badge--amber";
    return "badge--teal";
  }

  function renderTicketTimeline(ticket) {
    var esc = getUtils().escapeHtml;
    var isKeberatan = String((ticket && ticket.type) || "").toLowerCase().indexOf("keberatan") !== -1 ||
      String((ticket && ticket.ticketNumber) || "").toUpperCase().indexOf("KEB-") === 0;
    var baseSteps = isKeberatan
      ? ["Diterima", "Diteruskan ke Atasan PPID", "Diproses", "Selesai"]
      : ["Diterima", "Verifikasi", "Diproses", "Selesai"];

    var currentStatus = String((ticket && ticket.status) || "Diterima").trim();
    var activeIdx = -1;
    var activeVariant = "current";

    if (!isKeberatan && currentStatus === "Perlu Perbaikan") {
      baseSteps.splice(2, 0, "Perlu Perbaikan");
      activeIdx = 2;
      activeVariant = "alert";
    } else if (!isKeberatan && currentStatus === "Perlu Perpanjangan") {
      baseSteps.splice(3, 0, "Perlu Perpanjangan");
      activeIdx = 3;
      activeVariant = "alert";
    } else if (currentStatus === "Ditolak") {
      baseSteps[baseSteps.length - 1] = "Ditolak";
      activeIdx = baseSteps.length - 1;
      activeVariant = "rejected";
    } else {
      activeIdx = baseSteps.indexOf(currentStatus);
      if (activeIdx === -1) activeIdx = 0;
    }

    var html = '<ol class="ticket-timeline" aria-label="Progres tahapan layanan">';
    for (var i = 0; i < baseSteps.length; i++) {
      var stepLabel = baseSteps[i];
      var cls = "timeline-step";
      var marker = String(i + 1);
      var stateNote = "";

      if (i < activeIdx) {
        cls += " timeline-step--done";
        marker = "OK";
        stateNote = "Tuntas";
      } else if (i === activeIdx) {
        if (activeVariant === "alert") {
          cls += " timeline-step--alert is-current";
          marker = "!";
          stateNote = "Memerlukan perhatian";
        } else if (activeVariant === "rejected") {
          cls += " timeline-step--rejected is-current";
          marker = "X";
          stateNote = "Keputusan akhir";
        } else if (stepLabel === "Selesai") {
          cls += " timeline-step--done timeline-step--current is-current";
          marker = "OK";
          stateNote = "Tahap akhir";
        } else {
          cls += " timeline-step--current is-current";
          stateNote = "Tahap saat ini";
        }
      } else {
        stateNote = "Menunggu";
      }

      html +=
        '<li class="' + cls + '"' + (i === activeIdx ? ' aria-current="step"' : "") + ">" +
        '<span class="timeline-step__marker" aria-hidden="true">' + esc(marker) + "</span>" +
        '<span><strong style="display:block">' + esc(stepLabel) + '</strong><span style="font-size:0.82rem;color:var(--color-text-muted)">' + esc(stateNote) + "</span></span>" +
        "</li>";
    }
    html += "</ol>";
    return html;
  }

  function renderStatusLookup(state, config, routeParams) {
    var esc = getUtils().escapeHtml;
    var queryVal = state.statusTicketQuery || (routeParams && routeParams.tiket) || "";
    var resultHtml = "";

    if (state.statusError) {
      resultHtml = '<div class="notice-box notice-box--error" role="alert"><p style="margin:0">' + esc(state.statusError) + "</p></div>";
    } else if (state.statusResult) {
      if (!state.statusResult.found) {
        resultHtml = '<div class="notice-box notice-box--warning" role="status"><p style="margin:0">Nomor tiket tersebut tidak ditemukan. Periksa kembali penulisan huruf dan angka tiket Anda (contoh: <code>PPID-2026-0001</code>).</p></div>';
      } else {
        var t = state.statusResult.ticket || {};
        var isFinal = t.status === "Selesai" || t.status === "Ditolak";
        var actionsHtml = "";

        if (t.canSubmitFeedback) {
          actionsHtml += '<a class="btn btn--primary btn--sm" href="#permohonan/feedback?tiket=' + encodeURIComponent(t.ticketNumber || "") + '">Isi Feedback Layanan</a>';
        } else if (t.feedbackSubmitted) {
          actionsHtml += '<span class="badge badge--success">Feedback telah dikirim</span>';
        }

        if (t.canFileObjection) {
          actionsHtml += '<a class="btn btn--secondary btn--sm" href="#permohonan/keberatan?tiket=' + encodeURIComponent(t.ticketNumber || "") + '">Ajukan Keberatan atas Tiket Ini</a>';
        }

        resultHtml =
          '<div class="card card--soft stack-md" role="status">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px">' +
          '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px"><strong class="mono" style="font-size:1.15rem">' + esc(t.ticketNumber) + '</strong><button type="button" class="btn btn--secondary btn--sm" data-copy-text="' + esc(t.ticketNumber) + '">Salin</button></div>' +
          '<span class="badge ' + statusBadgeClass(t.status) + '">' + esc(t.status) + "</span>" +
          "</div>" +
          renderTicketTimeline(t, config) +
          '<div class="stack-sm">' +
          '<p style="margin:0"><strong>Jenis Layanan:</strong> ' + esc(t.type) + "</p>" +
          '<p style="margin:0"><strong>Tanggal Masuk:</strong> ' + esc(t.submittedAt) + "</p>" +
          '<p style="margin:0"><strong>Catatan Petugas:</strong> ' + esc(t.statusNote || "-") + "</p>" +
          (isFinal ? '<p style="margin:0;color:var(--color-primary)"><strong>Pengiriman Jawaban:</strong> Jawaban atau tanggapan resmi dikirimkan ke alamat email terdaftar demi keamanan data pribadi.</p>' : "") +
          '<p style="margin:0;color:var(--color-text-muted);font-size:0.9rem">Terakhir diperbarui: ' + esc(t.updatedAt || "-") + "</p>" +
          "</div>" +
          (actionsHtml ? '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding-top:4px">' + actionsHtml + "</div>" : "") +
          "</div>";
      }
    }

    return (
      '<div class="stack-md">' +
      '<p class="prose-measure" style="margin:0;color:var(--color-text-muted)">Masukkan nomor registrasi tiket untuk melihat progres layanan. Demi perlindungan data pribadi, halaman ini hanya menampilkan status tiket tanpa memunculkan identitas pemohon maupun tautan dokumen jawaban.</p>' +
      '<form id="form-cek-status" class="search-bar">' +
      '<div class="field search-bar__input-wrap">' +
      '<label class="field__label" for="status-ticket-input">Nomor Tiket Registrasi</label>' +
      '<input id="status-ticket-input" class="input mono" type="text" value="' + esc(queryVal) + '" placeholder="Contoh: PPID-2026-0001 atau KEB-2026-0001" required>' +
      "</div>" +
      '<button type="submit" class="btn btn--primary"' + (state.statusLoading ? ' disabled aria-busy="true"' : "") + ">" +
      (state.statusLoading ? "Memeriksa..." : "Cek Status") +
      "</button>" +
      "</form>" +
      resultHtml +
      "</div>"
    );
  }

  function renderRatingScaleField(name, label, selectedVal, errors) {
    var esc = getUtils().escapeHtml;
    var err = errors && errors[name];
    var scaleLabels = ["Sangat Kurang", "Kurang", "Cukup", "Puas", "Sangat Puas"];
    var optionsHtml = '<div class="rating-scale">';
    for (var s = 1; s <= 5; s++) {
      var valStr = String(s);
      var checked = String(selectedVal || "") === valStr;
      optionsHtml +=
        '<label class="rating-option' + (checked ? " is-selected" : "") + '" title="' + esc(scaleLabels[s - 1]) + '">' +
        '<input id="' + esc(name) + "_" + valStr + '" type="radio" name="' + esc(name) + '" value="' + valStr + '"' + (checked ? " checked" : "") + ">" +
        "<span>" + valStr + "</span>" +
        "</label>";
    }
    optionsHtml += "</div>";
    return (
      '<fieldset class="category-group">' +
      '<legend class="category-group__legend">' + esc(label) + ' <span class="field__req">*</span></legend>' +
      optionsHtml +
      '<p class="field__hint">Skala 1 (Sangat Kurang) sampai 5 (Sangat Puas).</p>' +
      (err ? fieldErrorHtml(errors, name) : "") +
      "</fieldset>"
    );
  }

  function renderFeedbackForm(state, config, routeParams) {
    var esc = getUtils().escapeHtml;
    var draft = state.feedbackDraft || {};
    var errors = state.feedbackErrors || {};
    var prefillTicket = draft.nomor_tiket !== undefined
      ? draft.nomor_tiket
      : ((routeParams && routeParams.tiket) || "");

    if (state.feedbackSuccess) {
      var s = state.feedbackSuccess;
      return (
        '<div class="notice-box notice-box--success stack-sm" role="status">' +
        '<h2 style="margin:0;color:#065F46">' + iconSvg("check") + " Terima Kasih atas Penilaian Anda</h2>" +
        '<p style="margin:0">Penilaian untuk tiket <strong class="mono">' + esc(s.ticketNumber || prefillTicket) + "</strong> telah tercatat pada sistem evaluasi kualitas layanan PPID Pelaksana BDK Bandung.</p>" +
        '<div style="display:flex;flex-wrap:wrap;gap:10px">' +
        '<a class="btn btn--primary" href="#laporan">Lihat Rekap Laporan &amp; Evaluasi</a>' +
        '<button type="button" class="btn btn--secondary" data-action="reset-feedback">Kirim Penilaian Tiket Lain</button>' +
        "</div>" +
        "</div>"
      );
    }

    var matchOptions = (config.FEEDBACK_MATCH_OPTIONS || ["Ya", "Sebagian", "Tidak"]).map(function (opt) {
      var sel = (draft.informasi_sesuai || "") === opt ? " selected" : "";
      return '<option value="' + esc(opt) + '"' + sel + ">" + esc(opt) + "</option>";
    }).join("");

    return (
      '<form id="form-feedback" class="stack-md" novalidate>' +
      '<p class="prose-measure" style="margin:0;color:var(--color-text-muted)">Formulir ini khusus bagi pemohon yang tiketnya telah berstatus <strong>Selesai</strong> atau <strong>Ditolak</strong>. Sistem memverifikasi kecocokan Nomor Tiket dan Email terdaftar serta membatasi 1 penilaian per tiket.</p>' +
      renderErrorSummary(errors, "feedback-error-summary") +
      '<div class="form-grid form-grid--2">' +
      '<div class="field"><label class="field__label" for="fb_nomor_tiket">Nomor Tiket Registrasi <span class="field__req">*</span></label><input id="fb_nomor_tiket" name="nomor_tiket" class="input mono' + (errors.nomor_tiket ? " is-invalid" : "") + '" type="text" placeholder="Contoh: PPID-2026-0001" value="' + esc(prefillTicket) + '"' + (errors.nomor_tiket ? ' aria-invalid="true" aria-describedby="err-nomor_tiket"' : "") + ">" + fieldErrorHtml(errors, "nomor_tiket") + "</div>" +
      '<div class="field"><label class="field__label" for="fb_email">Email Terdaftar Saat Pengajuan <span class="field__req">*</span></label><input id="fb_email" name="email" class="input' + (errors.email ? " is-invalid" : "") + '" type="email" autocomplete="email" value="' + esc(draft.email || "") + '"' + (errors.email ? ' aria-invalid="true" aria-describedby="err-email"' : "") + ">" + fieldErrorHtml(errors, "email") + "</div>" +
      "</div>" +
      '<div class="card card--soft stack-md">' +
      renderRatingScaleField("skor_keseluruhan", "1. Kepuasan Keseluruhan Layanan PPID", draft.skor_keseluruhan, errors) +
      renderRatingScaleField("skor_kecepatan", "2. Kecepatan Tanggapan Petugas", draft.skor_kecepatan, errors) +
      renderRatingScaleField("skor_kemudahan", "3. Kemudahan Prosedur & Portal", draft.skor_kemudahan, errors) +
      "</div>" +
      '<div class="field"><label class="field__label" for="informasi_sesuai">Apakah informasi atau tanggapan yang diterima sesuai kebutuhan Anda? <span class="field__req">*</span></label><select id="informasi_sesuai" name="informasi_sesuai" class="select' + (errors.informasi_sesuai ? " is-invalid" : "") + '"' + (errors.informasi_sesuai ? ' aria-invalid="true" aria-describedby="err-informasi_sesuai"' : "") + '><option value="">-- Pilih kesesuaian informasi --</option>' + matchOptions + "</select>" + fieldErrorHtml(errors, "informasi_sesuai") + "</div>" +
      '<div class="field"><label class="field__label" for="saran_masukan">Saran / Masukan Perbaikan Layanan (Opsional)</label><textarea id="saran_masukan" name="saran_masukan" class="textarea' + (errors.saran_masukan ? " is-invalid" : "") + '" maxlength="1000" placeholder="Tuliskan masukan Anda untuk peningkatan mutu layanan PPID BDK Bandung...">' + esc(draft.saran_masukan || "") + "</textarea>" + fieldErrorHtml(errors, "saran_masukan") + "</div>" +
      '<div class="honeypot-field" aria-hidden="true"><label for="fb_website_url">Website</label><input id="fb_website_url" name="website_url" type="text" tabindex="-1" autocomplete="off"></div>' +
      '<div><button type="submit" class="btn btn--primary"' + (state.feedbackSubmitting ? ' disabled aria-busy="true"' : "") + ">" +
      (state.feedbackSubmitting ? "Mengirim Penilaian..." : "Kirim Penilaian Layanan") +
      "</button></div>" +
      "</form>"
    );
  }

  function renderPermohonanSection(state, tabKey, config, routeParams) {
    var activeTab = tabKey || "permohonan";
    var tabs = [
      { key: "permohonan", label: "Form Permohonan Informasi" },
      { key: "keberatan", label: "Form Pengajuan Keberatan" },
      { key: "status", label: "Cek Status Tiket" },
      { key: "feedback", label: "Feedback Layanan" }
    ];

    var tabButtons = '<div class="tablist" role="tablist" aria-label="Layanan Permohonan, Keberatan, Status, dan Feedback">';
    for (var i = 0; i < tabs.length; i++) {
      var t = tabs[i];
      var selected = t.key === activeTab;
      tabButtons +=
        '<button type="button" class="tab-btn" role="tab" id="tab-layanan-' + t.key + '" tabindex="' + (selected ? "0" : "-1") + '" aria-selected="' + (selected ? "true" : "false") + '" aria-controls="panel-layanan" data-route="#permohonan/' + t.key + '">' +
        getUtils().escapeHtml(t.label) +
        "</button>";
    }
    tabButtons += "</div>";

    var bodyHtml = "";
    if (activeTab === "keberatan") bodyHtml = renderKeberatanForm(state, config, routeParams);
    else if (activeTab === "status") bodyHtml = renderStatusLookup(state, config, routeParams);
    else if (activeTab === "feedback") bodyHtml = renderFeedbackForm(state, config, routeParams);
    else bodyHtml = renderPermohonanForm(state, config);

    return (
      '<div>' +
      '<section class="page-header"><div class="container">' +
      '<div class="page-header__meta"><span class="pixel-tag">LAYANAN ONLINE</span></div>' +
      "<h1>Loket Layanan Permohonan, Keberatan, &amp; Feedback</h1>" +
      '<p class="page-header__lead">Alur end-to-end sesuai PERKI No. 1 Tahun 2021: ajukan permohonan, pantau progres tiket, sampaikan keberatan, hingga berikan penilaian layanan pasca-jawaban.</p>' +
      "</div></section>" +
      '<div class="container page-shell stack-lg">' +
      renderErrorBanner(state) +
      renderPreviewBanner(state) +
      '<section class="card stack-md">' +
      tabButtons +
      '<div id="panel-layanan" role="tabpanel" aria-labelledby="tab-layanan-' + activeTab + '">' +
      bodyHtml +
      "</div>" +
      "</section>" +
      "</div>" +
      "</div>"
    );
  }

  function renderLaporan(state, config) {
    var stats = state.stats || {};
    var folderMeta = findFolderMeta(config, "laporan");
    var docs = (state.folders && state.folders.laporan) || [];
    var fbCount = Number(stats.feedbackCount || 0);

    function fmtScore(val) {
      return typeof val === "number" && !isNaN(val) ? val.toFixed(1) + " / 5" : "-";
    }

    var feedbackSectionHtml = "";
    if (fbCount === 0) {
      feedbackSectionHtml =
        '<div class="notice-box stack-sm">' +
        '<p style="margin:0"><strong>Belum ada penilaian kepuasan layanan yang tercatat.</strong></p>' +
        '<p style="margin:0;color:var(--color-text-muted)">Rekap indeks kepuasan (Skor Keseluruhan, Kecepatan, Kemudahan, dan Persentase Informasi Sesuai Penuh) akan muncul otomatis dari data nyata setelah pemohon mengisi formulir Feedback Layanan pada tiket berstatus Selesai atau Ditolak.</p>' +
        '<div><a class="btn btn--secondary btn--sm" href="#permohonan/feedback">Buka Formulir Feedback Layanan</a></div>' +
        "</div>";
    } else {
      var matchDisplay = typeof stats.feedbackMatchPct === "number" && !isNaN(stats.feedbackMatchPct)
        ? Math.round(stats.feedbackMatchPct) + "%"
        : "-";
      feedbackSectionHtml =
        '<div class="grid-4">' +
        '<div class="metric-tile"><div class="metric-tile__value">' + fmtScore(stats.feedbackAvgScore) + '</div><div class="metric-tile__label">Skor Keseluruhan</div></div>' +
        '<div class="metric-tile"><div class="metric-tile__value">' + fmtScore(stats.feedbackAvgSpeed) + '</div><div class="metric-tile__label">Kecepatan Tanggapan</div></div>' +
        '<div class="metric-tile"><div class="metric-tile__value">' + fmtScore(stats.feedbackAvgEase) + '</div><div class="metric-tile__label">Kemudahan Prosedur</div></div>' +
        '<div class="metric-tile"><div class="metric-tile__value">' + matchDisplay + '</div><div class="metric-tile__label">Informasi Sesuai Penuh (Ya)</div></div>' +
        "</div>";
    }

    return (
      '<div>' +
      '<section class="page-header"><div class="container">' +
      '<div class="page-header__meta"><span class="pixel-tag">07 LAPORAN &amp; EVALUASI</span></div>' +
      "<h1>Laporan Layanan &amp; Evaluasi Kepuasan PPID</h1>" +
      '<p class="page-header__lead">Rekapitulasi statistik pelayanan permohonan informasi, agregasi feedback pemohon untuk audit Zona Integritas, dan arsip laporan tahunan PPID Pelaksana BDK Bandung.</p>' +
      "</div></section>" +
      '<div class="container page-shell stack-lg">' +
      renderErrorBanner(state) +
      renderPreviewBanner(state) +
      '<section class="stack-sm">' +
      '<div class="grid-4">' +
      '<div class="metric-tile"><div class="metric-tile__value">' + Number(stats.totalPermohonan || 0) + '</div><div class="metric-tile__label">Total Permohonan Masuk</div></div>' +
      '<div class="metric-tile"><div class="metric-tile__value">' + Number(stats.prosesPermohonan || 0) + '</div><div class="metric-tile__label">Sedang Diproses</div></div>' +
      '<div class="metric-tile"><div class="metric-tile__value">' + Number(stats.selesaiPermohonan || 0) + '</div><div class="metric-tile__label">Permohonan Selesai</div></div>' +
      '<div class="metric-tile"><div class="metric-tile__value">' + Number(stats.totalKeberatan || 0) + '</div><div class="metric-tile__label">Total Keberatan</div></div>' +
      "</div>" +
      "</section>" +
      '<section class="card stack-md" aria-labelledby="feedback-report-heading">' +
      '<div class="section-heading">' +
      "<div>" +
      '<h2 id="feedback-report-heading" style="margin:0">Evaluasi Kepuasan Layanan (Feedback Pemohon)</h2>' +
      '<p class="section-heading__sub">Data teragregasi langsung dari sheet <code>Feedback</code> (hanya tiket berstatus Selesai atau Ditolak yang terverifikasi).</p>' +
      "</div>" +
      '<span class="badge badge--teal mono">' + fbCount + " Responden</span>" +
      "</div>" +
      feedbackSectionHtml +
      "</section>" +
      '<section class="card stack-sm">' +
      '<h2 style="margin:0">Arsip Laporan Layanan PPID</h2>' +
      '<p style="margin:0;color:var(--color-text-muted)">Dokumen di bawah ditarik otomatis dari folder Drive <code>07_Laporan_Layanan_PPID</code> dan dapat dibaca melalui pratinjau Embed PDF.</p>' +
      renderDocumentsList(docs, folderMeta, { isLoading: !!state.loading && !state.previewMode }) +
      "</section>" +
      "</div>" +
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
      "laporan": "Laporan Layanan",
      "admin": "Masuk & Dashboard Pelaksana"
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
        "status": "Cek Status Tiket",
        "feedback": "Feedback Layanan"
      };
      return (formLabels[r.tab] || "Permohonan & Keberatan") + " | " + base;
    }
    return (pageTitles[r.page] || "Beranda") + " | " + base;
  }

  function renderAppPage(route, state, config) {
    var page = (route && route.page) || "beranda";
    var params = (route && route.params) || {};
    if (page === "profil") return renderProfil(state, config);
    if (page === "informasi") return renderInformasiPublik(state, route.tab, config);
    if (page === "standar-layanan") return renderStandarLayanan(state, config);
    if (page === "permohonan") return renderPermohonanSection(state, route.tab, config, params);
    if (page === "laporan") return renderLaporan(state, config);
    if (page === "admin") return root.PPIDAdmin ? root.PPIDAdmin.render(route) : "";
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
    if (state && (state.permohonanSuccess || state.keberatanSuccess || state.feedbackSuccess)) return false;
    return true;
  }

  function shouldRerenderAfterBootstrap(route) {
    if (route && route.page === "permohonan") return false;
    return true;
  }

  function applyRoutePrefillToState(stateObj, route) {
    var tiket = route && route.params && route.params.tiket;
    if (!tiket || !stateObj || route.page !== "permohonan") return false;
    if (!stateObj.lastAppliedTicketByTab) stateObj.lastAppliedTicketByTab = {};
    var tab = route.tab || "permohonan";
    if (stateObj.lastAppliedTicketByTab[tab] === tiket) return false;

    if (tab === "status") {
      stateObj.statusTicketQuery = tiket;
      stateObj.statusResult = null;
      stateObj.statusError = "";
      stateObj.lastAppliedTicketByTab.status = tiket;
      return true;
    }
    if (tab === "keberatan") {
      stateObj.keberatanDraft = Object.assign({}, stateObj.keberatanDraft, { nomor_tiket_permohonan: tiket });
      stateObj.keberatanSuccess = null;
      stateObj.keberatanErrors = {};
      stateObj.lastAppliedTicketByTab.keberatan = tiket;
      return true;
    }
    if (tab === "feedback") {
      stateObj.feedbackDraft = Object.assign({}, stateObj.feedbackDraft, { nomor_tiket: tiket });
      stateObj.feedbackSuccess = null;
      stateObj.feedbackErrors = {};
      stateObj.lastAppliedTicketByTab.feedback = tiket;
      return true;
    }
    return false;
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

    return fetchFn(fullUrl, { method: "GET", redirect: "follow", credentials: "omit" })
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
      redirect: "follow",
      credentials: "omit"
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

    var baseConfig = getConfig();
    var config = baseConfig;
    var utils = getUtils();
    var appEl = document.getElementById("app");
    var headerEl = document.getElementById("site-header");
    var navEl = document.getElementById("main-nav");
    var navToggle = document.getElementById("nav-toggle");
    var liveStatus = document.getElementById("live-status");
    var pdfModal = document.getElementById("pdf-preview-modal");
    var pdfModalTitle = document.getElementById("pdf-modal-title");
    var pdfModalBody = document.getElementById("pdf-modal-body");
    var pdfModalViewLink = document.getElementById("pdf-modal-view-link");
    var pdfModalDownloadLink = document.getElementById("pdf-modal-download-link");
    var pdfModalCloseBtn = document.getElementById("pdf-modal-close");
    if (!appEl) return;

    var footerContactEl = document.getElementById("footer-contact");
    if (footerContactEl && config.SERVICE_INFO) {
      footerContactEl.textContent = config.SERVICE_INFO.serviceHours + " | Email: " + config.SERVICE_INFO.email;
    }

    var prefersReducedMotion = typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var ditherFrameId = null;
    var lastPdfTrigger = null;

    var state = {
      loading: true,
      error: "",
      previewMode: !String(config.API_BASE_URL || "").trim(),
      prefersReducedMotion: prefersReducedMotion,
      heroMotionPaused: prefersReducedMotion,
      selectedStandarDocId: "",
      lastAppliedTicketByTab: {},
      folders: { profil: [], dip: [], berkala: [], sertaMerta: [], setiapSaat: [], standar: [], laporan: [] },
      cms: null,
      news: { sourceUrl: "", items: [] },
      stats: {
        totalDocuments: 0,
        totalPermohonan: 0,
        prosesPermohonan: 0,
        selesaiPermohonan: 0,
        totalKeberatan: 0,
        feedbackCount: 0,
        feedbackAvgScore: null,
        feedbackAvgSpeed: null,
        feedbackAvgEase: null,
        feedbackMatchPct: null
      },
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
      feedbackDraft: {},
      feedbackErrors: {},
      feedbackSubmitting: false,
      feedbackSuccess: null,
      statusTicketQuery: "",
      statusLoading: false,
      statusError: "",
      statusResult: null
    };

    var typingTimerId = null;
    var progressTimerId = null;
    var topProgressEl = document.getElementById("top-progress-bar");
    var toastRegionEl = document.getElementById("toast-region");

    function showToast(type, title, desc) {
      if (!toastRegionEl) return;
      var item = document.createElement("div");
      item.className = "toast toast--" + (type || "info");
      item.setAttribute("role", type === "error" ? "alert" : "status");
      var escFn = utils.escapeHtml;
      item.innerHTML =
        '<div class="toast__body">' +
        '<strong class="toast__title">' + escFn(title || "") + "</strong>" +
        (desc ? '<span class="toast__desc">' + escFn(desc) + "</span>" : "") +
        "</div>" +
        '<button type="button" class="toast__close" aria-label="Tutup notifikasi">&times;</button>' +
        '<span class="toast__bar" aria-hidden="true"></span>';
      item.querySelector(".toast__close").addEventListener("click", function () {
        if (item.parentNode) item.parentNode.removeChild(item);
      });
      toastRegionEl.appendChild(item);
      setTimeout(function () {
        item.classList.add("is-leaving");
        setTimeout(function () {
          if (item.parentNode) item.parentNode.removeChild(item);
        }, 220);
      }, 4200);
    }

    root.PPIDToast = { show: showToast };

    function triggerTopProgress() {
      if (!topProgressEl) return;
      if (progressTimerId) clearTimeout(progressTimerId);
      topProgressEl.classList.remove("is-done");
      topProgressEl.classList.remove("is-active");
      void topProgressEl.offsetWidth;
      topProgressEl.classList.add("is-active");
      progressTimerId = setTimeout(function () {
        topProgressEl.classList.add("is-done");
        progressTimerId = setTimeout(function () {
          topProgressEl.classList.remove("is-active", "is-done");
        }, 260);
      }, 280);
    }

    function stopHeroTypingEffect() {
      if (typingTimerId !== null) {
        clearTimeout(typingTimerId);
        typingTimerId = null;
      }
    }

    function initHeroTypingEffect() {
      stopHeroTypingEffect();
      if (prefersReducedMotion) return;
      var inputEl = document.getElementById("global-search-input");
      if (!inputEl) return;
      var prompts = Array.isArray(config.HERO_TYPING_PROMPTS) && config.HERO_TYPING_PROMPTS.length > 0
        ? config.HERO_TYPING_PROMPTS
        : [
            "Cari SK PPID, DIP, atau SOP layanan...",
            "Cari DIPA, LKJiP, atau laporan keuangan BDK...",
            "Cari alur permohonan & keberatan informasi..."
          ];
      var pIdx = 0;
      var cIdx = 0;
      var deleting = false;

      function tick() {
        var cur = document.getElementById("global-search-input");
        if (!cur) {
          stopHeroTypingEffect();
          return;
        }
        if (document.activeElement === cur || String(cur.value || "").trim() !== "") {
          typingTimerId = setTimeout(tick, 600);
          return;
        }
        var text = prompts[pIdx];
        if (!deleting) {
          cIdx++;
          cur.setAttribute("placeholder", text.slice(0, cIdx) + (cIdx < text.length ? "|" : ""));
          if (cIdx >= text.length) {
            deleting = true;
            typingTimerId = setTimeout(tick, 1850);
          } else {
            typingTimerId = setTimeout(tick, 44);
          }
        } else {
          cIdx--;
          cur.setAttribute("placeholder", text.slice(0, Math.max(0, cIdx)) + "|");
          if (cIdx <= 0) {
            deleting = false;
            pIdx = (pIdx + 1) % prompts.length;
            typingTimerId = setTimeout(tick, 320);
          } else {
            typingTimerId = setTimeout(tick, 22);
          }
        }
      }
      typingTimerId = setTimeout(tick, 400);
    }

    function syncHeaderStyle(page) {
      if (!headerEl) return;
      var isHome = page === "beranda";
      headerEl.classList.toggle("site-header--home", isHome);
      if (!isHome) {
        headerEl.classList.remove("site-header--over-hero", "site-header--hero-scrolled");
        return;
      }
      var heroEl = document.querySelector(".nimbus-hero");
      if (!heroEl) {
        headerEl.classList.toggle("site-header--over-hero", (window.scrollY || 0) < 48);
        headerEl.classList.remove("site-header--hero-scrolled");
        return;
      }
      var heroBottom = heroEl.getBoundingClientRect().bottom;
      var headerHeight = headerEl.offsetHeight || 68;
      var overHero = heroBottom > headerHeight + 4;
      headerEl.classList.toggle("site-header--over-hero", overHero);
      headerEl.classList.toggle("site-header--hero-scrolled", overHero && (window.scrollY || 0) > 24);
    }

    function stopHeroDither() {
      if (ditherFrameId !== null && typeof cancelAnimationFrame === "function") {
        cancelAnimationFrame(ditherFrameId);
        ditherFrameId = null;
      }
    }

    function initHeroDitherCanvas() {
      stopHeroDither();
      var canvas = document.getElementById("hero-dither-canvas");
      if (!canvas || typeof canvas.getContext !== "function") return;
      var ctx = canvas.getContext("2d");
      if (!ctx) return;

      var w = 160;
      var h = 96;
      canvas.width = w;
      canvas.height = h;
      var bayer = [
        [0, 8, 2, 10],
        [12, 4, 14, 6],
        [3, 11, 1, 9],
        [15, 7, 13, 5]
      ];
      var phase = 0;

      function drawFrame() {
        var imgData = ctx.createImageData(w, h);
        var data = imgData.data;
        for (var y = 0; y < h; y++) {
          for (var x = 0; x < w; x++) {
            var nx = x / w;
            var ny = y / h;
            var wave = Math.sin(nx * 5.2 + phase) * 0.14 + Math.cos(ny * 4.4 - phase * 0.7) * 0.12;
            var glow = Math.exp(-((nx - 0.5) * (nx - 0.5) * 4.5 + (ny - 0.35) * (ny - 0.35) * 5.2));
            var t = Math.max(0, Math.min(1, 0.25 + ny * 0.45 + wave + glow * 0.32));
            var threshold = bayer[y & 3][x & 3] / 16;
            var q = t + (threshold - 0.5) * 0.16;
            var idx = (y * w + x) * 4;
            if (q > 0.62) {
              data[idx] = 16; data[idx + 1] = 112; data[idx + 2] = 104; data[idx + 3] = 255;
            } else if (q > 0.38) {
              data[idx] = 10; data[idx + 1] = 58; data[idx + 2] = 66; data[idx + 3] = 255;
            } else {
              data[idx] = 11; data[idx + 1] = 22; data[idx + 2] = 38; data[idx + 3] = 255;
            }
          }
        }
        ctx.putImageData(imgData, 0, 0);
        if (!state.heroMotionPaused && !prefersReducedMotion && typeof requestAnimationFrame === "function") {
          phase += 0.012;
          ditherFrameId = requestAnimationFrame(drawFrame);
        }
      }
      drawFrame();
    }

    function findDocById(docId, folderHint) {
      var keys = folderHint && state.folders[folderHint] ? [folderHint] : Object.keys(state.folders || {});
      for (var i = 0; i < keys.length; i++) {
        var list = state.folders[keys[i]] || [];
        for (var j = 0; j < list.length; j++) {
          if (list[j] && list[j].id === docId) return list[j];
        }
      }
      return null;
    }

    function openPdfModal(doc, triggerEl) {
      if (!pdfModal || !pdfModalBody || !doc) return;
      lastPdfTrigger = triggerEl || document.activeElement;
      if (pdfModalTitle) pdfModalTitle.textContent = doc.name || "Pratinjau Dokumen PDF";
      if (pdfModalViewLink) pdfModalViewLink.href = safeUrl(doc.viewUrl || doc.previewUrl);
      if (pdfModalDownloadLink) pdfModalDownloadLink.href = safeUrl(doc.downloadUrl || doc.viewUrl);
      pdfModal.hidden = false;
      document.body.style.overflow = "hidden";
      pdfModalBody.innerHTML = renderPdfEmbedFrame(doc, { showHeader: false, eager: true });
      if (pdfModalCloseBtn) pdfModalCloseBtn.focus();
    }

    function closePdfModal() {
      if (!pdfModal || pdfModal.hidden) return;
      pdfModal.hidden = true;
      document.body.style.overflow = "";
      if (pdfModalBody) pdfModalBody.innerHTML = "";
      if (lastPdfTrigger && typeof lastPdfTrigger.focus === "function") {
        lastPdfTrigger.focus();
      }
      lastPdfTrigger = null;
    }

    function syncActiveNav(page) {
      if (!navEl) return;
      var links = navEl.querySelectorAll(".nav-link, .nav-login-pill");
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

    function syncDynamicChrome() {
      config = mergeDynamicConfig(baseConfig, state.cms);
      if (footerContactEl && config.SERVICE_INFO) {
        footerContactEl.textContent = config.SERVICE_INFO.serviceHours + " | Email: " + config.SERVICE_INFO.email;
      }
      if (config.LOGO_URL) {
        var safeLogo = safeUrl(config.LOGO_URL);
        if (safeLogo && safeLogo !== "#") {
          var logos = document.querySelectorAll(".brand__logo, .site-footer__logo");
          for (var li = 0; li < logos.length; li++) {
            logos[li].src = safeLogo;
          }
        }
      }
    }

    function render(animatePage) {
      syncDynamicChrome();
      var route = utils.parseHashRoute(window.location.hash);
      applyRoutePrefillToState(state, route);
      syncActiveNav(route.page);
      document.title = getPageTitle(route, config);
      appEl.innerHTML = renderAppPage(route, state, config);
      if (animatePage && !prefersReducedMotion) {
        appEl.classList.remove("page-enter");
        void appEl.offsetWidth;
        appEl.classList.add("page-enter");
      }
      syncHeaderStyle(route.page);
      if (route.page === "beranda") {
        initHeroDitherCanvas();
        initHeroTypingEffect();
      } else {
        stopHeroDither();
        stopHeroTypingEffect();
      }
      if (route.page === "admin" && root.PPIDAdmin && typeof root.PPIDAdmin.mount === "function") {
        root.PPIDAdmin.mount(appEl, config, function () { render(false); });
      }
    }

    window.addEventListener("scroll", function () {
      var route = utils.parseHashRoute(window.location.hash);
      syncHeaderStyle(route.page);
    }, { passive: true });
    window.addEventListener("resize", function () {
      var route = utils.parseHashRoute(window.location.hash);
      syncHeaderStyle(route.page);
    }, { passive: true });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Tab" && pdfModal && !pdfModal.hidden) {
        var focusables = Array.prototype.slice.call(
          pdfModal.querySelectorAll('a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])')
        );
        if (focusables.length > 0) {
          var first = focusables[0];
          var last = focusables[focusables.length - 1];
          if (e.shiftKey && (document.activeElement === first || !pdfModal.contains(document.activeElement))) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
        return;
      }
      if (e.key === "Escape") {
        if (pdfModal && !pdfModal.hidden) {
          closePdfModal();
          return;
        }
        if (navEl && navEl.classList.contains("is-open")) {
          navEl.classList.remove("is-open");
          if (navToggle) {
            navToggle.setAttribute("aria-expanded", "false");
            navToggle.focus();
          }
        }
      }
    });

    if (pdfModal) {
      pdfModal.addEventListener("click", function (e) {
        if (e.target.closest("[data-close-pdf-modal]")) {
          closePdfModal();
        }
      });
    }

    function loadStaticNews() {
      if (typeof fetch !== "function") return;
      fetch("./data/news.json", { method: "GET" })
        .then(function (res) {
          if (!res.ok) return null;
          return res.json();
        })
        .then(function (data) {
          if (!data || !Array.isArray(data.items) || data.items.length === 0) return;
          if (!state.news || !Array.isArray(state.news.items) || state.news.items.length === 0) {
            state.news = data;
            var currentRoute = utils.parseHashRoute(window.location.hash);
            if (currentRoute.page === "beranda") render();
          }
        })
        .catch(function () {});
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
          if (data.cms) state.cms = data.cms;
          if (data.news && Array.isArray(data.news.items) && data.news.items.length > 0) {
            state.news = data.news;
          } else if (data.news && data.news.sourceUrl && (!state.news || !state.news.sourceUrl)) {
            state.news = Object.assign({}, state.news || { items: [] }, { sourceUrl: data.news.sourceUrl });
          }
          state.loading = false;
          syncDynamicChrome();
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

    function captureFeedbackDraft(form) {
      var fields = {};
      var fd = new FormData(form);
      fd.forEach(function (val, key) {
        if (typeof val === "string") fields[key] = val;
      });
      state.feedbackDraft = fields;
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

    var lastRenderedPage = utils.parseHashRoute(window.location.hash).page;
    window.addEventListener("hashchange", function () {
      state.folderFilterQuery = "";
      var nextRoute = utils.parseHashRoute(window.location.hash);
      var pageChanged = nextRoute.page !== lastRenderedPage;
      lastRenderedPage = nextRoute.page;
      triggerTopProgress();
      render(pageChanged);
      if (pageChanged && typeof window.scrollTo === "function") {
        window.scrollTo(0, 0);
      }
      var main = document.getElementById("main-content");
      if (main) main.focus({ preventScroll: true });
    });

    appEl.addEventListener("click", function (e) {
      var copyBtn = e.target.closest("[data-copy-text]");
      if (copyBtn) {
        var textToCopy = copyBtn.getAttribute("data-copy-text") || "";
        if (!textToCopy) return;
        var origText = copyBtn.getAttribute("data-orig-label") || copyBtn.textContent;
        copyBtn.setAttribute("data-orig-label", origText);
        var doneCopy = function () {
          copyBtn.classList.add("btn--copied");
          copyBtn.textContent = "Tersalin!";
          showToast("success", "Disalin ke clipboard", textToCopy);
          setTimeout(function () {
            copyBtn.classList.remove("btn--copied");
            copyBtn.textContent = origText;
          }, 2000);
        };
        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          navigator.clipboard.writeText(textToCopy).then(doneCopy).catch(doneCopy);
        } else {
          doneCopy();
        }
        return;
      }

      var previewBtn = e.target.closest("[data-preview-doc-id]");
      if (previewBtn) {
        var docObj = findDocById(
          previewBtn.getAttribute("data-preview-doc-id"),
          previewBtn.getAttribute("data-preview-folder")
        );
        if (docObj) openPdfModal(docObj, previewBtn);
        return;
      }

      var selectStandarBtn = e.target.closest("[data-select-standar-doc]");
      if (selectStandarBtn) {
        var nextDocId = selectStandarBtn.getAttribute("data-select-standar-doc") || "";
        state.selectedStandarDocId = nextDocId;
        render();
        var reSelect = appEl.querySelector('[data-select-standar-doc="' + nextDocId.replace(/"/g, "") + '"]');
        if (reSelect) reSelect.focus();
        return;
      }

      var heroChipBtn = e.target.closest("[data-hero-chip-query]");
      if (heroChipBtn) {
        state.searchQuery = heroChipBtn.getAttribute("data-hero-chip-query") || "";
        render();
        var chipResults = utils.filterDocuments(state.folders, state.searchQuery, null);
        announce("Menampilkan " + chipResults.length + " dokumen untuk kata kunci " + state.searchQuery + ".");
        var chipBand = document.getElementById("search-results-band");
        if (chipBand && typeof chipBand.scrollIntoView === "function") {
          chipBand.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
        }
        return;
      }

      var tabBtn = e.target.closest("[data-route]");
      if (tabBtn) {
        window.location.hash = tabBtn.getAttribute("data-route");
        return;
      }

      var actionBtn = e.target.closest("[data-action]");
      if (actionBtn) {
        var act = actionBtn.getAttribute("data-action");
        if (act === "toggle-hero-motion") {
          if (prefersReducedMotion) return;
          state.heroMotionPaused = !state.heroMotionPaused;
          render();
          var toggleEl = document.getElementById("hero-motion-toggle");
          if (toggleEl) toggleEl.focus();
        } else if (act === "clear-search") {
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
        } else if (act === "reset-feedback") {
          state.feedbackSuccess = null;
          state.feedbackDraft = {};
          state.feedbackErrors = {};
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
        var el =
          document.getElementById(targetId) ||
          document.getElementById("file_" + targetId) ||
          document.getElementById("keb_" + targetId) ||
          document.getElementById("fb_" + targetId) ||
          document.getElementById(targetId + "_1");
        if (el) el.focus();
      }
    });

    appEl.addEventListener("keydown", function (e) {
      var currentTab = e.target.closest('[role="tab"]');
      if (!currentTab) return;
      var list = currentTab.closest('[role="tablist"]');
      if (!list) return;
      var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
      var idx = tabs.indexOf(currentTab);
      if (idx === -1) return;
      var nextIdx = -1;
      if (e.key === "ArrowRight") nextIdx = (idx + 1) % tabs.length;
      else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") nextIdx = 0;
      else if (e.key === "End") nextIdx = tabs.length - 1;
      if (nextIdx === -1) return;
      e.preventDefault();
      var nextTab = tabs[nextIdx];
      var nextId = nextTab.id;
      var nextRoute = nextTab.getAttribute("data-route");
      if (nextRoute) {
        window.location.hash = nextRoute;
        setTimeout(function () {
          var el = document.getElementById(nextId);
          if (el) el.focus();
        }, 0);
      } else {
        nextTab.focus();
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
        return;
      }

      if (e.target.name === "skor_keseluruhan" || e.target.name === "skor_kecepatan" || e.target.name === "skor_kemudahan") {
        var fbForm = document.getElementById("form-feedback");
        if (fbForm) captureFeedbackDraft(fbForm);
        var group = e.target.closest(".rating-scale");
        if (group) {
          var labels = group.querySelectorAll(".rating-option");
          for (var li = 0; li < labels.length; li++) {
            labels[li].classList.toggle("is-selected", labels[li].contains(e.target));
          }
        }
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
        if (String(state.searchQuery || "").trim()) {
          var foundDocs = utils.filterDocuments(state.folders, state.searchQuery, null);
          announce("Menampilkan " + foundDocs.length + " dokumen untuk kata kunci " + state.searchQuery.trim() + ".");
          var resBand = document.getElementById("search-results-band");
          if (resBand && typeof resBand.scrollIntoView === "function") {
            resBand.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
          }
        }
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
        return;
      }

      if (form.id === "form-feedback") {
        var fbFields = captureFeedbackDraft(form);
        var fbCheck = utils.validateFeedbackForm(fbFields);
        if (!fbCheck.valid) {
          state.feedbackErrors = fbCheck.errors;
          render();
          var fbSum = document.getElementById("feedback-error-summary");
          if (fbSum) fbSum.focus();
          return;
        }
        if (state.previewMode) {
          state.feedbackErrors = { _form: "API_BASE_URL belum diisi pada config.js. Silakan deploy Code.gs terlebih dahulu." };
          render();
          return;
        }

        state.feedbackErrors = {};
        state.feedbackSubmitting = true;
        render();

        postApiJson(config.API_BASE_URL, { action: "submitFeedback", payload: fbFields })
          .then(function (res) {
            state.feedbackSubmitting = false;
            if (!res || !res.ok) throw new Error((res && res.error) || "Pengiriman penilaian layanan gagal.");
            state.feedbackSuccess = res;
            state.feedbackDraft = {};
            loadBootstrap(true, true);
            render();
          })
          .catch(function (err) {
            state.feedbackSubmitting = false;
            state.feedbackErrors = { _form: err.message || "Gagal mengirim penilaian ke server." };
            render();
            var fbSum = document.getElementById("feedback-error-summary");
            if (fbSum) fbSum.focus();
          });
      }
    });

    render();
    loadStaticNews();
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
    mergeDynamicConfig: mergeDynamicConfig,
    renderPdfEmbedFrame: renderPdfEmbedFrame,
    renderTicketTimeline: renderTicketTimeline,
    renderDocumentsList: renderDocumentsList,
    renderAppPage: renderAppPage,
    getPageTitle: getPageTitle,
    buildSubmissionPayload: buildSubmissionPayload,
    fetchApiGetWithFallback: fetchApiGetWithFallback,
    postApiJson: postApiJson,
    inferMimeType: inferMimeType,
    shouldApplyFatalBootstrapError: shouldApplyFatalBootstrapError,
    shouldRerenderAfterBootstrap: shouldRerenderAfterBootstrap,
    applyRoutePrefillToState: applyRoutePrefillToState
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.PPIDApp = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
