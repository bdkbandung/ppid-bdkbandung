import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const config = require("../frontend/config.js");
const utils = require("../frontend/utils.js");

test("escapeHtml menetralkan karakter berbahaya untuk mencegah XSS", () => {
  const input = `<script>alert("x")</script> & 'test'`;
  assert.equal(
    utils.escapeHtml(input),
    "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &#39;test&#39;"
  );
  assert.equal(utils.escapeHtml(null), "");
});

test("parseHashRoute memetakan seluruh rute dan sub-tab 6 Rumah dengan fallback aman", () => {
  assert.deepEqual(utils.parseHashRoute(""), { page: "beranda", tab: null, params: {} });
  assert.deepEqual(utils.parseHashRoute("#profil"), { page: "profil", tab: null, params: {} });
  assert.deepEqual(utils.parseHashRoute("#informasi"), { page: "informasi", tab: "dip", params: {} });
  assert.deepEqual(utils.parseHashRoute("#informasi/serta-merta"), {
    page: "informasi",
    tab: "sertaMerta",
    params: {}
  });
  assert.deepEqual(utils.parseHashRoute("#informasi/setiapSaat"), {
    page: "informasi",
    tab: "setiapSaat",
    params: {}
  });
  assert.deepEqual(utils.parseHashRoute("#permohonan/status"), {
    page: "permohonan",
    tab: "status",
    params: {}
  });
  assert.deepEqual(utils.parseHashRoute("#tidak-ada"), { page: "beranda", tab: null, params: {} });
});

test("filterDocuments mencari dokumen lintas 7 folder secara case-insensitive", () => {
  const folders = {
    profil: [{ id: "1", name: "SK_PPID_2026.pdf", updatedAt: "2026-01-10T00:00:00Z" }],
    berkala: [{ id: "2", name: "Laporan_DIPA_2026.pdf", updatedAt: "2026-02-15T00:00:00Z" }],
    laporan: [{ id: "3", name: "Laporan_Layanan_Q1.pdf", updatedAt: "2026-03-01T00:00:00Z" }]
  };
  const allLaporan = utils.filterDocuments(folders, "laporan");
  assert.equal(allLaporan.length, 2);
  assert.equal(allLaporan[0].folderKey, "laporan");

  const onlyBerkala = utils.filterDocuments(folders, "laporan", "berkala");
  assert.equal(onlyBerkala.length, 1);
  assert.equal(onlyBerkala[0].id, "2");
});

test("isTicketFormatValid menerima format PPID dan KEB saja", () => {
  assert.equal(utils.isTicketFormatValid("PPID-2026-0001"), true);
  assert.equal(utils.isTicketFormatValid("KEB-2026-0012"), true);
  assert.equal(utils.isTicketFormatValid("ppid-2026-0001"), true);
  assert.equal(utils.isTicketFormatValid("INVALID-123"), false);
  assert.equal(utils.isTicketFormatValid(""), false);
});

test("validatePermohonanForm menolak honeypot, email invalid, file > 2MB, MIME salah, dan slot PERKI kurang", () => {
  const baseFields = {
    kategori_pemohon: "perorangan",
    nama_lengkap: "Budi Santoso",
    nama_organisasi: "",
    pekerjaan: "Guru",
    no_identitas: "3273010101900001",
    alamat: "Jl. Soekarno Hatta No. 498 Bandung",
    email: "budi@example.com",
    no_hp: "081234567890",
    rincian_informasi: "Jadwal diklat tahun 2026",
    tujuan_penggunaan: "Referensi kegiatan madrasah",
    cara_memperoleh: config.CARA_MEMPEROLEH_OPTIONS[1],
    cara_salinan: config.CARA_SALINAN_OPTIONS[0],
    website_url: ""
  };

  // Missing KTP for perorangan
  const missingKtp = utils.validatePermohonanForm(baseFields, {}, config);
  assert.equal(missingKtp.valid, false);
  assert.ok(missingKtp.errors.file_ktp);

  // Oversized file (> 2MB) and wrong type
  const bigFile = utils.validatePermohonanForm(
    baseFields,
    { ktp: { name: "ktp.pdf", type: "application/pdf", size: 2 * 1024 * 1024 + 1 } },
    config
  );
  assert.equal(bigFile.valid, false);
  assert.ok(bigFile.errors.file_ktp.includes("2 MB"));

  const wrongMime = utils.validatePermohonanForm(
    baseFields,
    { ktp: { name: "ktp.docx", type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", size: 50000 } },
    config
  );
  assert.equal(wrongMime.valid, false);
  assert.ok(wrongMime.errors.file_ktp);

  // Honeypot filled + invalid email
  const spamRes = utils.validatePermohonanForm(
    { ...baseFields, email: "bukan-email", website_url: "https://spam.example" },
    { ktp: { name: "ktp.jpg", type: "image/jpeg", size: 100000 } },
    config
  );
  assert.equal(spamRes.valid, false);
  assert.ok(spamRes.errors._form);
  assert.ok(spamRes.errors.email);

  // Valid perorangan
  const validPerorangan = utils.validatePermohonanForm(
    baseFields,
    { ktp: { name: "ktp.jpg", type: "image/jpeg", size: 150000 } },
    config
  );
  assert.equal(validPerorangan.valid, true);
  assert.deepEqual(validPerorangan.errors, {});

  // Kelompok requires nama_organisasi + 3 file slots
  const missingKelompok = utils.validatePermohonanForm(
    { ...baseFields, kategori_pemohon: "kelompok" },
    { surat_kuasa: { name: "sk.pdf", type: "application/pdf", size: 50000 } },
    config
  );
  assert.equal(missingKelompok.valid, false);
  assert.ok(missingKelompok.errors.nama_organisasi);
  assert.ok(missingKelompok.errors.file_ktp_penerima_kuasa);
  assert.ok(missingKelompok.errors.file_ktp_pemberi_kuasa);

  // Badan hukum: surat_kuasa is optional when akta + ktp_pengurus provided
  const validBadanHukum = utils.validatePermohonanForm(
    { ...baseFields, kategori_pemohon: "badan_hukum", nama_organisasi: "Yayasan Pendidikan Amanah" },
    {
      akta_kemenkumham: { name: "akta.pdf", type: "application/pdf", size: 300000 },
      ktp_pengurus: { name: "ktp.png", type: "image/png", size: 120000 }
    },
    config
  );
  assert.equal(validBadanHukum.valid, true);
});

test("validateKeberatanForm memvalidasi isian wajib, format tiket opsional, dan lampiran opsional", () => {
  const validFields = {
    nomor_tiket_permohonan: "PPID-2026-0001",
    nama_pemohon: "Siti Aminah",
    email: "siti@example.com",
    no_hp: "081298765432",
    alasan_keberatan: config.KEBERATAN_REASONS[2],
    uraian_keberatan: "Permohonan sudah lebih dari 10 hari kerja belum mendapat jawaban tertulis.",
    website_url: ""
  };

  assert.equal(utils.validateKeberatanForm(validFields, null, config).valid, true);

  const badTicket = utils.validateKeberatanForm(
    { ...validFields, nomor_tiket_permohonan: "SALAH" },
    null,
    config
  );
  assert.equal(badTicket.valid, false);
  assert.ok(badTicket.errors.nomor_tiket_permohonan);

  const bigAttachment = utils.validateKeberatanForm(
    validFields,
    { name: "lampiran.pdf", type: "application/pdf", size: 3 * 1024 * 1024 },
    config
  );
  assert.equal(bigAttachment.valid, false);
  assert.ok(bigAttachment.errors.file_lampiran);
});

test("validatePermohonanForm dan validateKeberatanForm menolak email multi-penerima/koma dan menerima octet-stream berekstensi PDF", () => {
  const baseFields = {
    kategori_pemohon: "perorangan",
    nama_lengkap: "Budi Santoso",
    pekerjaan: "Guru",
    no_identitas: "3273010101900001",
    alamat: "Jl. Soekarno Hatta No. 498",
    email: "a@b.com,c@d.com",
    no_hp: "081234567890",
    rincian_informasi: "Jadwal diklat tahun 2026",
    tujuan_penggunaan: "Penelitian",
    cara_memperoleh: config.CARA_MEMPEROLEH_OPTIONS[0],
    cara_salinan: config.CARA_SALINAN_OPTIONS[0],
    website_url: ""
  };

  const commaRes = utils.validatePermohonanForm(
    baseFields,
    { ktp: { name: "ktp.pdf", type: "application/pdf", size: 10000 } },
    config
  );
  assert.equal(commaRes.valid, false);
  assert.ok(commaRes.errors.email);

  const octetRes = utils.validatePermohonanForm(
    { ...baseFields, email: "budi@example.com" },
    { ktp: { name: "ktp.pdf", type: "application/octet-stream", size: 10000 } },
    config
  );
  assert.equal(octetRes.valid, true);

  const kebComma = utils.validateKeberatanForm(
    {
      nama_pemohon: "Siti",
      email: "a@b.com;c@d.com",
      no_hp: "081234567890",
      alasan_keberatan: config.KEBERATAN_REASONS[0],
      uraian_keberatan: "Uraian lengkap pengajuan keberatan ini.",
      website_url: ""
    },
    null,
    config
  );
  assert.equal(kebComma.valid, false);
  assert.ok(kebComma.errors.email);
});

test("parseHashRoute mendukung sub-tab feedback dan mengekstrak query params tiket dari hash", () => {
  assert.deepEqual(utils.parseHashRoute("#permohonan/feedback?tiket=PPID-2026-0001"), {
    page: "permohonan",
    tab: "feedback",
    params: { tiket: "PPID-2026-0001" }
  });
  assert.deepEqual(utils.parseHashRoute("#permohonan/keberatan?tiket=ppid-2026-0009"), {
    page: "permohonan",
    tab: "keberatan",
    params: { tiket: "ppid-2026-0009" }
  });
  assert.deepEqual(utils.parseHashRoute("#permohonan/status?tiket=KEB-2026-0002"), {
    page: "permohonan",
    tab: "status",
    params: { tiket: "KEB-2026-0002" }
  });
});

test("buildDrivePreviewUrl menghasilkan URL embed preview yang valid dan menolak skema berbahaya", () => {
  assert.equal(
    utils.buildDrivePreviewUrl({ id: "abc_123", previewUrl: "https://drive.google.com/file/d/abc_123/preview" }),
    "https://drive.google.com/file/d/abc_123/preview"
  );
  assert.equal(
    utils.buildDrivePreviewUrl({ id: "xyz789" }),
    "https://drive.google.com/file/d/xyz789/preview"
  );
  assert.equal(
    utils.buildDrivePreviewUrl({ viewUrl: "https://drive.google.com/file/d/file_999/view" }),
    "https://drive.google.com/file/d/file_999/preview"
  );
  assert.equal(utils.buildDrivePreviewUrl({ previewUrl: "javascript:alert(1)" }), "");
});

test("validateFeedbackForm memvalidasi tiket, email tunggal, 3 skor 1..5, kesesuaian, honeypot, dan batas saran", () => {
  const validPayload = {
    nomor_tiket: "PPID-2026-0001",
    email: "pemohon@example.com",
    skor_keseluruhan: "5",
    skor_kecepatan: "4",
    skor_kemudahan: "5",
    informasi_sesuai: "Ya",
    saran_masukan: "Pelayanan cepat dan jelas.",
    website_url: ""
  };
  assert.equal(utils.validateFeedbackForm(validPayload).valid, true);

  const badRes = utils.validateFeedbackForm({
    nomor_tiket: "BAD-1",
    email: "a@b.com,c@d.com",
    skor_keseluruhan: "6",
    skor_kecepatan: "0",
    skor_kemudahan: "",
    informasi_sesuai: "Mungkin",
    saran_masukan: "x".repeat(1001),
    website_url: "http://spam"
  });
  assert.equal(badRes.valid, false);
  assert.ok(badRes.errors._form);
  assert.ok(badRes.errors.nomor_tiket);
  assert.ok(badRes.errors.email);
  assert.ok(badRes.errors.skor_keseluruhan);
  assert.ok(badRes.errors.skor_kecepatan);
  assert.ok(badRes.errors.skor_kemudahan);
  assert.ok(badRes.errors.informasi_sesuai);
  assert.ok(badRes.errors.saran_masukan);
});

test("isPhoneValid menolak karakter + berulang tanpa cukup digit angka", () => {
  const res = utils.validateKeberatanForm(
    {
      nama_pemohon: "Budi",
      email: "budi@example.com",
      no_hp: "++++++++++",
      alasan_keberatan: config.KEBERATAN_REASONS[0],
      uraian_keberatan: "Uraian keberatan lebih dari sepuluh karakter."
    },
    null,
    config
  );
  assert.equal(res.valid, false);
  assert.ok(res.errors.no_hp);
});
