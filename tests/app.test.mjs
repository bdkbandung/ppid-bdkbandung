import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const config = require("../frontend/config.js");
const utils = require("../frontend/utils.js");

globalThis.PPID_CONFIG = config;
globalThis.PPIDUtils = utils;

const app = require("../frontend/app.js");

test("renderDocumentsList menampilkan kotak status resmi saat folder Serta-Merta kosong", () => {
  const sertaMertaFolder = config.FOLDERS.find((f) => f.key === "sertaMerta");
  const html = app.renderDocumentsList([], sertaMertaFolder);
  assert.ok(html.includes(sertaMertaFolder.emptyMessage));
  assert.ok(html.includes("notice-box"));
});

test("renderDocumentsList men-escape nama file Drive berbahaya dari XSS", () => {
  const profilFolder = config.FOLDERS.find((f) => f.key === "profil");
  const html = app.renderDocumentsList(
    [
      {
        id: "abc123",
        name: `<img src=x onerror=alert(1)>.pdf`,
        sizeBytes: 2048,
        updatedAt: "2026-12-28T01:00:00Z",
        viewUrl: "https://drive.google.com/file/d/abc123/view",
        downloadUrl: "https://drive.google.com/uc?export=download&id=abc123"
      }
    ],
    profilFolder
  );
  assert.equal(html.includes("<img"), false);
  assert.ok(html.includes("&lt;img src=x onerror=alert(1)&gt;.pdf"));
  assert.ok(html.includes("2 KB"));
});

test("buildSubmissionPayload membersihkan prefix data URL base64", () => {
  const payload = app.buildSubmissionPayload(
    "submitPermohonan",
    { nama_lengkap: "Ani", email: "ani@example.com" },
    [{ slot: "ktp", name: "ktp.png", mimeType: "image/png", sizeBytes: 1200, dataUrl: "data:image/png;base64,QUJD" }]
  );
  assert.equal(payload.action, "submitPermohonan");
  assert.equal(payload.payload.nama_lengkap, "Ani");
  assert.equal(payload.files[0].base64, "QUJD");
});

test("fetchApiGetWithFallback otomatis memakai JSONP saat fetch gagal CORS/jaringan", async () => {
  const okResult = await app.fetchApiGetWithFallback(
    "https://script.google.com/macros/s/demo/exec",
    { action: "bootstrap" },
    {
      fetchImpl: async () => {
        throw new TypeError("Failed to fetch");
      },
      jsonpImpl: async (url) => {
        assert.ok(url.includes("action=bootstrap"));
        return { ok: true, folders: {}, stats: {} };
      }
    }
  );
  assert.equal(okResult.ok, true);
});

test("renderAppPage merender seluruh 6 Rumah tanpa error walau API_BASE_URL kosong", () => {
  const emptyState = {
    loading: false,
    error: "",
    previewMode: true,
    folders: { profil: [], dip: [], berkala: [], sertaMerta: [], setiapSaat: [], standar: [], laporan: [] },
    stats: { totalPermohonan: 0, prosesPermohonan: 0, selesaiPermohonan: 0, totalKeberatan: 0 },
    searchQuery: "",
    folderFilterQuery: "",
    permohonanCategory: "perorangan",
    permohonanErrors: {},
    permohonanSubmitting: false,
    permohonanSuccess: null,
    keberatanErrors: {},
    keberatanSubmitting: false,
    keberatanSuccess: null,
    statusTicketQuery: "",
    statusLoading: false,
    statusError: "",
    statusResult: null
  };

  const routes = [
    { page: "beranda", tab: null },
    { page: "profil", tab: null },
    { page: "informasi", tab: "dikecualikan" },
    { page: "standar-layanan", tab: null },
    { page: "permohonan", tab: "permohonan" },
    { page: "permohonan", tab: "keberatan" },
    { page: "permohonan", tab: "status" },
    { page: "laporan", tab: null }
  ];

  for (const r of routes) {
    const html = app.renderAppPage(r, emptyState, config);
    assert.ok(typeof html === "string" && html.length > 200, `Halaman ${r.page}/${r.tab} harus terender`);
  }
});

test("XSS escaping pada pencarian global Beranda dan catatan status tiket", () => {
  const state = {
    loading: false,
    error: "",
    previewMode: false,
    folders: {
      profil: [{ id: "1", name: `<svg onload=alert(1)>.pdf`, sizeBytes: 1024, updatedAt: "2026-12-28T00:00:00Z", viewUrl: "https://drive.google.com/file/d/1/view" }],
      dip: [], berkala: [], sertaMerta: [], setiapSaat: [], standar: [], laporan: []
    },
    stats: {},
    searchQuery: "onload",
    statusResult: {
      found: true,
      ticket: {
        ticketNumber: "PPID-2026-0001",
        type: "Permohonan Informasi",
        submittedAt: "2026-12-28 09:00:00",
        status: "Diproses",
        statusNote: `<img src=x onerror=alert(2)>`,
        updatedAt: "2026-12-28 09:30:00"
      }
    }
  };
  const homeHtml = app.renderAppPage({ page: "beranda", tab: null }, state, config);
  assert.equal(homeHtml.includes("<svg onload"), false);
  assert.ok(homeHtml.includes("&lt;svg onload=alert(1)&gt;.pdf"));

  const statusHtml = app.renderAppPage({ page: "permohonan", tab: "status" }, state, config);
  assert.equal(statusHtml.includes("<img src=x"), false);
  assert.ok(statusHtml.includes("&lt;img src=x onerror=alert(2)&gt;"));
});

test("inferMimeType mengenali ekstensi PDF/JPG/PNG saat MIME kosong atau octet-stream", () => {
  assert.equal(app.inferMimeType({ name: "berkas.PDF", type: "" }), "application/pdf");
  assert.equal(app.inferMimeType({ name: "foto.jpeg", type: "application/octet-stream" }), "image/jpeg");
  assert.equal(app.inferMimeType({ name: "scan.png", type: "image/png" }), "image/png");
});

test("Aksesibilitas form: tidak pakai inputmode=numeric di no_identitas, aria-invalid pada select/lampiran, focus kategori, dan tombol hapus berkas", () => {
  const state = {
    loading: false,
    error: "",
    previewMode: false,
    folders: { profil: [], dip: [], berkala: [], sertaMerta: [], setiapSaat: [], standar: [], laporan: [] },
    stats: {},
    permohonanCategory: "badan_hukum",
    permohonanDraft: {},
    permohonanFilesMeta: { surat_kuasa: { name: "kuasa.pdf", size: 2048 } },
    permohonanErrors: {
      kategori_pemohon: "Pilih kategori",
      cara_memperoleh: "Wajib dipilih",
      cara_salinan: "Wajib dipilih"
    },
    keberatanDraft: {},
    keberatanFileMeta: { name: "lamp.pdf", size: 4096 },
    keberatanErrors: {
      alasan_keberatan: "Wajib dipilih",
      file_lampiran: "File bermasalah"
    }
  };

  const pHtml = app.renderAppPage({ page: "permohonan", tab: "permohonan" }, state, config);
  assert.equal(pHtml.includes('id="no_identitas" name="no_identitas" class="input" type="text" inputmode="numeric"'), false);
  assert.equal(pHtml.includes('inputmode="numeric"'), false, "No identitas termasuk Paspor (alfanumerik)");
  assert.ok(pHtml.includes('id="kategori_pemohon_perorangan"'));
  assert.ok(pHtml.includes('data-focus-field="kategori_pemohon_perorangan"'));
  assert.ok(pHtml.includes('id="cara_memperoleh"') && pHtml.includes('aria-describedby="err-cara_memperoleh"'));
  assert.ok(pHtml.includes('id="cara_salinan"') && pHtml.includes('aria-describedby="err-cara_salinan"'));
  assert.ok(pHtml.includes('data-clear-file-slot="surat_kuasa"'));

  const kHtml = app.renderAppPage({ page: "permohonan", tab: "keberatan" }, state, config);
  assert.ok(kHtml.includes('id="alasan_keberatan"') && kHtml.includes('aria-describedby="err-alasan_keberatan"'));
  assert.ok(kHtml.includes('id="file_lampiran"') && kHtml.includes('aria-describedby="err-file_lampiran"'));
  assert.ok(kHtml.includes('data-clear-keberatan-file="true"'));
});

test("shouldRenderBootstrapUpdate mencegah overwrite input form aktif dan error banner pasca-submit", () => {
  assert.equal(app.shouldApplyFatalBootstrapError({ permohonanSuccess: { ticketNumber: "PPID-2026-0001" } }, true), false);
  assert.equal(app.shouldApplyFatalBootstrapError({ permohonanSuccess: null, keberatanSuccess: null }, false), true);
  assert.equal(app.shouldRerenderAfterBootstrap({ page: "permohonan", tab: "permohonan" }, true), false);
  assert.equal(app.shouldRerenderAfterBootstrap({ page: "beranda", tab: null }, true), true);
});

test("Beranda memakai Nimbus Atmospheric Hero dengan Liquid Glass Search, chips, 4 kartu aksi cepat, dan status pratinjau non-intrusif", () => {
  const previewState = {
    loading: false,
    error: "",
    previewMode: true,
    folders: { profil: [], dip: [], berkala: [], sertaMerta: [], setiapSaat: [], standar: [], laporan: [] },
    stats: { totalDocuments: 0, totalPermohonan: 3, prosesPermohonan: 1, selesaiPermohonan: 2, totalKeberatan: 0, feedbackCount: 0, feedbackAvgScore: null },
    searchQuery: "",
    folderFilterQuery: ""
  };

  const berandaHtml = app.renderAppPage({ page: "beranda", tab: null, params: {} }, previewState, config);
  assert.ok(berandaHtml.includes("nimbus-hero") && berandaHtml.includes("hero-dither-canvas"), "Beranda memakai Nimbus Atmospheric Hero + kanvas dither");
  assert.ok(berandaHtml.includes("hero-composer") && berandaHtml.includes("global-search-form"), "Beranda menyertakan Liquid Glass Search Composer");
  assert.ok(berandaHtml.includes("hero-motion-toggle"), "Hero menyediakan tombol Pause/Play animasi");
  assert.ok(berandaHtml.includes("quick-services"), "Beranda menyediakan strip 4 kartu aksi cepat");
  assert.ok(berandaHtml.includes("#permohonan/feedback"), "Strip aksi cepat menyediakan pintasan Feedback Layanan");
  assert.ok(berandaHtml.includes("preview-status"), "Mode pratinjau memakai strip status halus");
  assert.ok(
    berandaHtml.indexOf("nimbus-hero") < berandaHtml.indexOf("preview-status"),
    "Hero harus tampil paling atas sebelum catatan mode pratinjau"
  );
  assert.equal(berandaHtml.includes("NOW IN BETA"), false, "R-09: tidak boleh ada pill beta dekoratif");
  assert.equal(berandaHtml.includes("\u2014"), false, "R-02: tidak boleh ada em dash di Beranda");

  for (const r of [
    { page: "profil", tab: null, params: {} },
    { page: "informasi", tab: "dip", params: {} },
    { page: "standar-layanan", tab: null, params: {} },
    { page: "permohonan", tab: "permohonan", params: {} },
    { page: "laporan", tab: null, params: {} }
  ]) {
    const subHtml = app.renderAppPage(r, previewState, config);
    assert.ok(subHtml.includes("page-header"), `Halaman ${r.page} harus memakai page-header`);
    assert.equal(subHtml.includes("\u2014"), false, `R-02: tidak boleh ada em dash di halaman ${r.page}`);
  }
});

test("renderPdfEmbedFrame memvalidasi URL Drive, men-escape judul XSS, dan menyediakan fallback Tab Baru serta Unduh", () => {
  const safeHtml = app.renderPdfEmbedFrame({
    id: "file123",
    name: "<script>x</script>SOP_PPID.pdf",
    previewUrl: "https://drive.google.com/file/d/file123/preview",
    viewUrl: "https://drive.google.com/file/d/file123/view",
    downloadUrl: "https://drive.google.com/uc?export=download&id=file123"
  });
  assert.ok(safeHtml.includes("<iframe") && safeHtml.includes("https://drive.google.com/file/d/file123/preview"));
  assert.equal(safeHtml.includes("<script>x</script>"), false);
  assert.ok(safeHtml.includes("&lt;script&gt;x&lt;/script&gt;SOP_PPID.pdf"));
  assert.ok(safeHtml.includes("Buka di Tab Baru") && safeHtml.includes("Unduh"));

  const badHtml = app.renderPdfEmbedFrame({ name: "Bad", previewUrl: "javascript:alert(1)" });
  assert.equal(badHtml.includes("<iframe"), false);
});

test("Standar Layanan menampilkan 4 prosedur termasuk Sengketa dan Pengaduan, inline Embed PDF folder 06, dan FAQ PPID", () => {
  const stateWithSop = {
    loading: false,
    error: "",
    previewMode: false,
    folders: {
      profil: [], dip: [], berkala: [], sertaMerta: [], setiapSaat: [], laporan: [],
      standar: [{
        id: "sop01",
        name: "01_SOP_Layanan_PPID.pdf",
        sizeBytes: 120000,
        updatedAt: "2026-12-28T00:00:00Z",
        previewUrl: "https://drive.google.com/file/d/sop01/preview",
        viewUrl: "https://drive.google.com/file/d/sop01/view",
        downloadUrl: "https://drive.google.com/uc?export=download&id=sop01"
      }]
    },
    stats: {},
    searchQuery: "",
    folderFilterQuery: ""
  };
  const html = app.renderAppPage({ page: "standar-layanan", tab: null, params: {} }, stateWithSop, config);
  assert.ok(html.includes("Sengketa Informasi") && html.includes("Penyalahgunaan Wewenang"));
  assert.ok(html.includes("pdf-workspace") && html.includes("https://drive.google.com/file/d/sop01/preview"));
  assert.ok(html.includes("faq-list"));
});

test("Profil menyertakan slot Profil Pimpinan dan LHKPN serta tombol Baca (Embed) pada daftar dokumen", () => {
  const stateWithProfil = {
    loading: false,
    error: "",
    previewMode: false,
    folders: {
      profil: [{
        id: "sk01",
        name: "SK_PPID_2026.pdf",
        sizeBytes: 90000,
        updatedAt: "2026-12-28T00:00:00Z",
        previewUrl: "https://drive.google.com/file/d/sk01/preview",
        viewUrl: "https://drive.google.com/file/d/sk01/view",
        downloadUrl: "https://drive.google.com/uc?export=download&id=sk01"
      }],
      dip: [], berkala: [], sertaMerta: [], setiapSaat: [], standar: [], laporan: []
    },
    stats: {},
    searchQuery: "",
    folderFilterQuery: ""
  };
  const html = app.renderAppPage({ page: "profil", tab: null, params: {} }, stateWithProfil, config);
  assert.ok(html.includes("LHKPN") && html.includes("JUARA"));
  assert.ok(html.includes('data-preview-doc-id="sk01"'), "Daftar dokumen menyediakan tombol Baca (Embed)");
});

test("renderTicketTimeline dan Cek Status menampilkan progres end-to-end serta tombol kontekstual Feedback dan Keberatan", () => {
  assert.equal(typeof app.renderTicketTimeline, "function");

  const statusState = {
    loading: false,
    error: "",
    previewMode: false,
    folders: { profil: [], dip: [], berkala: [], sertaMerta: [], setiapSaat: [], standar: [], laporan: [] },
    stats: {},
    statusTicketQuery: "PPID-2026-0001",
    statusResult: {
      found: true,
      ticket: {
        ticketNumber: "PPID-2026-0001",
        type: "Permohonan Informasi",
        submittedAt: "2026-12-28 09:00:00",
        status: "Selesai",
        statusNote: "Jawaban resmi telah dikirim melalui email.",
        updatedAt: "2026-12-29 10:00:00",
        canSubmitFeedback: true,
        feedbackSubmitted: false,
        canFileObjection: true
      }
    }
  };
  const html = app.renderAppPage({ page: "permohonan", tab: "status", params: {} }, statusState, config);
  assert.ok(html.includes("ticket-timeline"));
  assert.ok(html.includes("#permohonan/feedback?tiket=PPID-2026-0001"));
  assert.ok(html.includes("#permohonan/keberatan?tiket=PPID-2026-0001"));
  assert.equal(html.includes("\u2014"), false, "R-02: nol em dash pada tampilan Cek Status");

  const perbaikanTimeline = app.renderTicketTimeline(
    { ticketNumber: "PPID-2026-0002", type: "Permohonan Informasi", status: "Perlu Perbaikan" },
    config
  );
  assert.ok(perbaikanTimeline.includes("Perlu Perbaikan") && perbaikanTimeline.includes("is-current"));

  const submittedState = {
    ...statusState,
    statusResult: {
      found: true,
      ticket: {
        ...statusState.statusResult.ticket,
        canSubmitFeedback: false,
        feedbackSubmitted: true
      }
    }
  };
  const submittedHtml = app.renderAppPage({ page: "permohonan", tab: "status", params: {} }, submittedState, config);
  assert.ok(submittedHtml.includes("Feedback telah dikirim"));
});

test("Tab Feedback Layanan merender form terverifikasi tiket+email dengan prefill dari hash params", () => {
  const previewState = {
    loading: false,
    error: "",
    previewMode: true,
    folders: { profil: [], dip: [], berkala: [], sertaMerta: [], setiapSaat: [], standar: [], laporan: [] },
    stats: {}
  };
  const html = app.renderAppPage(
    { page: "permohonan", tab: "feedback", params: { tiket: "PPID-2026-0007" } },
    previewState,
    config
  );
  assert.ok(html.includes('id="form-feedback"'));
  assert.ok(html.includes('value="PPID-2026-0007"'));
  assert.ok(
    html.includes('name="skor_keseluruhan"') &&
    html.includes('name="skor_kecepatan"') &&
    html.includes('name="skor_kemudahan"')
  );
  assert.ok(html.includes('name="informasi_sesuai"'));
  assert.equal(html.includes("\u2014"), false, "R-02: nol em dash pada Tab Feedback");
});

test("Halaman Laporan menampilkan status jujur saat responden 0 dan rincian dimensi saat data nyata tersedia", () => {
  const emptyState = {
    loading: false,
    error: "",
    previewMode: true,
    folders: { profil: [], dip: [], berkala: [], sertaMerta: [], setiapSaat: [], standar: [], laporan: [] },
    stats: {
      totalPermohonan: 0,
      prosesPermohonan: 0,
      selesaiPermohonan: 0,
      totalKeberatan: 0,
      feedbackCount: 0,
      feedbackAvgScore: null,
      feedbackAvgSpeed: null,
      feedbackAvgEase: null,
      feedbackMatchPct: null
    }
  };
  const emptyHtml = app.renderAppPage({ page: "laporan", tab: null, params: {} }, emptyState, config);
  assert.ok(emptyHtml.includes("Belum ada penilaian"));

  const populatedState = {
    ...emptyState,
    previewMode: false,
    stats: {
      totalPermohonan: 4,
      prosesPermohonan: 1,
      selesaiPermohonan: 3,
      totalKeberatan: 1,
      feedbackCount: 2,
      feedbackAvgScore: 4.5,
      feedbackAvgSpeed: 4.0,
      feedbackAvgEase: 5.0,
      feedbackMatchPct: 100
    }
  };
  const popHtml = app.renderAppPage({ page: "laporan", tab: null, params: {} }, populatedState, config);
  assert.ok(popHtml.includes("4.5") && popHtml.includes("4.0") && popHtml.includes("5.0"));
  assert.ok(popHtml.includes("100%") && popHtml.includes("Informasi Sesuai Penuh"));
  assert.equal(popHtml.includes("\u2014"), false, "R-02: nol em dash pada Halaman Laporan");
});

test("Fix #1: renderTicketTimeline tidak menduplikasi cabang dan tidak menampilkan Ditolak/Perlu Perbaikan pada tiket Selesai", () => {
  const doneHtml = app.renderTicketTimeline({ ticketNumber: "PPID-2026-0001", type: "Permohonan Informasi", status: "Selesai" }, config);
  assert.equal((doneHtml.match(/<li class="timeline-step/g) || []).length, 4, "Alur Selesai harus tepat 4 tahap");
  assert.equal(doneHtml.includes("Perlu Perbaikan"), false, "Tiket Selesai tidak boleh menampilkan Perlu Perbaikan");
  assert.equal(doneHtml.includes("Perlu Perpanjangan"), false, "Tiket Selesai tidak boleh menampilkan Perlu Perpanjangan");
  assert.equal(doneHtml.includes("Ditolak"), false, "Tiket Selesai tidak boleh menampilkan Ditolak");

  const repairHtml = app.renderTicketTimeline({ ticketNumber: "PPID-2026-0002", type: "Permohonan Informasi", status: "Perlu Perbaikan" }, config);
  assert.equal((repairHtml.match(/Perlu Perbaikan/g) || []).length, 1, "Perlu Perbaikan hanya muncul 1 kali");
  assert.equal((repairHtml.match(/<li class="timeline-step/g) || []).length, 5, "Alur Perlu Perbaikan memiliki 5 tahap");
  assert.equal(repairHtml.includes("Ditolak"), false);

  const extHtml = app.renderTicketTimeline({ ticketNumber: "PPID-2026-0003", type: "Permohonan Informasi", status: "Perlu Perpanjangan" }, config);
  assert.equal((extHtml.match(/Perlu Perpanjangan/g) || []).length, 1, "Perlu Perpanjangan hanya muncul 1 kali");
  assert.equal(extHtml.includes("Perlu Perbaikan"), false, "Perlu Perpanjangan tidak boleh menandai Perlu Perbaikan selesai");

  const rejHtml = app.renderTicketTimeline({ ticketNumber: "PPID-2026-0004", type: "Permohonan Informasi", status: "Ditolak" }, config);
  assert.equal((rejHtml.match(/<li class="timeline-step/g) || []).length, 4, "Alur Ditolak memiliki 4 tahap");
  assert.equal(rejHtml.includes(">Selesai<"), false, "Alur Ditolak mengganti tahap akhir Selesai dengan Ditolak");

  const kebDone = app.renderTicketTimeline({ ticketNumber: "KEB-2026-0001", type: "Pengajuan Keberatan", status: "Selesai" }, config);
  assert.equal((kebDone.match(/<li class="timeline-step/g) || []).length, 4);
  assert.equal(kebDone.includes("Ditolak"), false);
});

test("Fix #6, #8, #9, #10: prefill tiket baru membersihkan state lama, .action-row dipakai, reduced motion menyembunyikan tombol hero, dan bootstrap tidak menimpa form aktif", () => {
  // #6: applyRoutePrefill exported helper updates when new ?tiket= arrives and clears stale state
  assert.equal(typeof app.applyRoutePrefillToState, "function");
  const s = {
    lastAppliedTicketByTab: { status: "PPID-2026-0001", feedback: "PPID-2026-0001" },
    statusTicketQuery: "PPID-2026-0001",
    statusResult: { found: true, ticket: { ticketNumber: "PPID-2026-0001" } },
    statusError: "old",
    feedbackDraft: { nomor_tiket: "PPID-2026-0001" },
    feedbackSuccess: { ticketNumber: "PPID-2026-0001" },
    keberatanDraft: {},
    keberatanSuccess: null
  };
  app.applyRoutePrefillToState(s, { page: "permohonan", tab: "feedback", params: { tiket: "PPID-2026-0002" } });
  assert.equal(s.feedbackDraft.nomor_tiket, "PPID-2026-0002");
  assert.equal(s.feedbackSuccess, null);
  app.applyRoutePrefillToState(s, { page: "permohonan", tab: "status", params: { tiket: "PPID-2026-0003" } });
  assert.equal(s.statusTicketQuery, "PPID-2026-0003");
  assert.equal(s.statusResult, null);
  assert.equal(s.statusError, "");

  // #8: Success banners use .action-row instead of orphaned .hero__actions
  const baseState = { loading: false, error: "", previewMode: false, folders: { profil: [], dip: [], berkala: [], sertaMerta: [], setiapSaat: [], standar: [], laporan: [] }, stats: {} };
  const pSuccessHtml = app.renderAppPage(
    { page: "permohonan", tab: "permohonan", params: {} },
    { ...baseState, permohonanSuccess: { ticketNumber: "PPID-2026-0009", submittedAt: "2026-12-29", emailSent: true } },
    config
  );
  assert.ok(pSuccessHtml.includes("action-row"));
  assert.equal(pSuccessHtml.includes("hero__actions"), false);

  const kSuccessHtml = app.renderAppPage(
    { page: "permohonan", tab: "keberatan", params: {} },
    { ...baseState, keberatanSuccess: { ticketNumber: "KEB-2026-0009", submittedAt: "2026-12-29", emailSent: true } },
    config
  );
  assert.ok(kSuccessHtml.includes("action-row"));
  assert.equal(kSuccessHtml.includes("hero__actions"), false);

  // #9: Reduced motion hides #hero-motion-toggle and search results band has id for scroll target
  const reducedHtml = app.renderAppPage(
    { page: "beranda", tab: null, params: {} },
    { ...baseState, prefersReducedMotion: true, searchQuery: "SK" },
    config
  );
  assert.equal(reducedHtml.includes("hero-motion-toggle"), false, "Tombol animasi hero harus disembunyikan pada prefers-reduced-motion");
  assert.ok(reducedHtml.includes('id="search-results-band"'));

  // #10: Non-silent bootstrap MUST NOT rerender active #permohonan form, and loading state renders skeleton instead of false empty state
  assert.equal(app.shouldRerenderAfterBootstrap({ page: "permohonan", tab: "feedback" }, false), false);
  const loadingHtml = app.renderAppPage(
    { page: "informasi", tab: "sertaMerta", params: {} },
    { ...baseState, loading: true, previewMode: false },
    config
  );
  assert.ok(loadingHtml.includes("Memuat dokumen"), "Saat loading, tampilkan indikator muat alih-alih status kosong palsu");
});

test("Dynamic CMS dari Sheets menimpa pejabat/gambar/kontak tanpa hardcode dan Beranda menampilkan kartu Berita BDK Bandung bergambar", () => {
  assert.equal(typeof app.mergeDynamicConfig, "function");
  const merged = app.mergeDynamicConfig(config, {
    settings: {
      nama_kepala_bdk: "Dr. H. Ahmad Fauzi, M.Ag",
      alamat_layanan: "Jl. Soekarno Hatta No. 716 Gedebage",
      jam_layanan: "Senin - Jumat 07.30 - 16.00 WIB"
    },
    images: {
      hero_bg_image: "https://drive.google.com/thumbnail?id=HERO_IMG_1&sz=w1600",
      nama_kepala_bdk: "https://drive.google.com/thumbnail?id=HEAD_PHOTO_1&sz=w1600"
    },
    officials: [
      {
        order: 1,
        role: "Atasan PPID",
        name: "Dr. H. Ahmad Fauzi, M.Ag",
        duty: "Pengarah layanan PPID",
        photoUrl: "https://drive.google.com/thumbnail?id=OFF_1&sz=w1600"
      }
    ]
  });

  assert.equal(merged.LEADERSHIP.headName, "Dr. H. Ahmad Fauzi, M.Ag");
  assert.equal(merged.LEADERSHIP.headPhotoUrl, "https://drive.google.com/thumbnail?id=HEAD_PHOTO_1&sz=w1600");
  assert.equal(merged.HERO_BG_IMAGE_URL, "https://drive.google.com/thumbnail?id=HERO_IMG_1&sz=w1600");
  assert.equal(merged.SERVICE_INFO.address, "Jl. Soekarno Hatta No. 716 Gedebage");
  assert.equal(merged.OFFICIALS.length, 1);

  const stateWithNews = {
    loading: false,
    error: "",
    previewMode: false,
    folders: { profil: [], dip: [], berkala: [], sertaMerta: [], setiapSaat: [], standar: [], laporan: [] },
    stats: {},
    news: {
      sourceUrl: "https://bdkbandung.kemenag.go.id/berita",
      items: [
        {
          title: "<b>Berita</b> Layanan PPID BDK Bandung",
          url: "https://bdkbandung.kemenag.go.id/berita/test-1",
          imageUrl: "https://bdkbandung.kemenag.go.id/storage/berita/img1.png",
          category: "Berita",
          date: "16 Des 2026",
          excerpt: "Ringkasan berita dari website utama."
        }
      ]
    }
  };

  const homeHtml = app.renderAppPage({ page: "beranda", tab: null, params: {} }, stateWithNews, merged);
  assert.ok(homeHtml.includes("news-grid") && homeHtml.includes("https://bdkbandung.kemenag.go.id/storage/berita/img1.png"));
  assert.ok(homeHtml.includes("https://drive.google.com/thumbnail?id=HERO_IMG_1&amp;sz=w1600"));
  assert.ok(homeHtml.includes("nimbus-hero--has-photo"), "Saat foto hero diset di Sheets, kelas nimbus-hero--has-photo harus aktif agar foto tidak tertutup kanvas dither");
  assert.ok(homeHtml.includes('referrerpolicy="no-referrer"'), "Foto Drive harus menyertakan referrerpolicy=no-referrer");
  assert.equal(homeHtml.includes("hero-dither-canvas"), false, "Kanvas dither solid tidak boleh menimpa foto hero asli");
  assert.equal(homeHtml.includes("<b>Berita</b>"), false, "Judul berita wajib di-escape terhadap XSS");
  assert.ok(homeHtml.includes("&lt;b&gt;Berita&lt;/b&gt;"));

  const profilHtml = app.renderAppPage({ page: "profil", tab: null, params: {} }, stateWithNews, merged);
  assert.ok(profilHtml.includes("Dr. H. Ahmad Fauzi, M.Ag"));
  assert.ok(profilHtml.includes("https://drive.google.com/thumbnail?id=HEAD_PHOTO_1&amp;sz=w1600"));
  assert.ok(profilHtml.includes("https://drive.google.com/thumbnail?id=OFF_1&amp;sz=w1600"));
});
