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

test("Desain modern Beranda dan sub-halaman menyertakan logo Kemenag, hero split, page-header, dan status pratinjau non-intrusif", () => {
  const previewState = {
    loading: false,
    error: "",
    previewMode: true,
    folders: { profil: [], dip: [], berkala: [], sertaMerta: [], setiapSaat: [], standar: [], laporan: [] },
    stats: { totalPermohonan: 3, prosesPermohonan: 1, selesaiPermohonan: 2, totalKeberatan: 0 },
    searchQuery: "",
    folderFilterQuery: ""
  };

  const berandaHtml = app.renderAppPage({ page: "beranda", tab: null }, previewState, config);
  assert.ok(berandaHtml.includes("hero__grid"), "Beranda memakai layout split hero modern");
  assert.ok(berandaHtml.includes("hero__panel"), "Beranda menyertakan panel ringkasan layanan di hero");
  assert.ok(berandaHtml.includes("logo-kemenag.png"), "Hero menampilkan logo Kementerian Agama RI");
  assert.ok(berandaHtml.includes("preview-status"), "Mode pratinjau memakai strip status halus");
  assert.ok(
    berandaHtml.indexOf('class="hero') < berandaHtml.indexOf("preview-status"),
    "Hero harus tampil paling atas sebelum catatan mode pratinjau"
  );
  assert.ok(berandaHtml.includes("shortcut-card__icon"), "Kartu kategori memiliki ikon SVG modern");

  for (const r of [
    { page: "profil", tab: null },
    { page: "informasi", tab: "dip" },
    { page: "standar-layanan", tab: null },
    { page: "permohonan", tab: "permohonan" },
    { page: "laporan", tab: null }
  ]) {
    const subHtml = app.renderAppPage(r, previewState, config);
    assert.ok(subHtml.includes("page-header"), `Halaman ${r.page} harus memakai page-header modern`);
  }
});
