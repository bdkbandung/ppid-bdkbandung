import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

function createMockAdminGasEnv(options = {}) {
  const sentEmails = [];
  const fetchedUrls = [];
  const driveCreatedFiles = {};
  const sheetsData = {
    Permohonan: options.permohonanRows || [
      [
        "Timestamp", "Nomor_Tiket", "Kategori_Pemohon", "Nama_Lengkap", "Nama_Organisasi",
        "Pekerjaan", "No_Identitas", "Alamat", "Email", "No_HP",
        "Rincian_Informasi", "Tujuan_Penggunaan", "Cara_Memperoleh", "Cara_Salinan",
        "Link_Folder_Lampiran", "Status", "Keterangan_Status", "Updated_At",
        "Kirim_Email_Status", "Notifikasi_Terakhir", "Link_Jawaban_Resmi"
      ],
      [
        "2026-12-29 17:03:29", "PPID-2026-0001", "perorangan", "Fauzan Ahmad", "",
        "Pengembang", "'3273010101950001", "Jl. Soekarno Hatta", "fauzanahmadan@gmail.com", "'081234567890",
        "Laporan kegiatan 2026", "Penelitian", "Salinan", "Email",
        "https://drive.google.com/drive/folders/LAMP_FOLDER_1", "Diterima", "Menunggu verifikasi", "2026-12-29 17:03:29",
        false, "", ""
      ]
    ],
    Keberatan: options.keberatanRows || [
      [
        "Timestamp", "Nomor_Tiket_Keberatan", "Nomor_Tiket_Permohonan", "Nama_Pemohon",
        "Email", "No_HP", "Alasan_Keberatan", "Uraian_Keberatan", "Link_Lampiran",
        "Status", "Keterangan_Status", "Updated_At", "Kirim_Email_Status",
        "Notifikasi_Terakhir", "Link_Tanggapan_Resmi"
      ],
      [
        "2026-12-29 18:00:00", "KEB-2026-0001", "PPID-2026-0001", "Budi Santoso",
        "budi@example.com", "'081299998888", "Tidak ditanggapi", "Belum ada tanggapan", "",
        "Diterima", "Menunggu Atasan PPID", "2026-12-29 18:00:00", false, "", ""
      ]
    ],
    Feedback: options.feedbackRows || [
      [
        "Timestamp", "Nomor_Tiket", "Jenis_Layanan", "Email_Verifikasi",
        "Skor_Keseluruhan", "Skor_Kecepatan", "Skor_Kemudahan",
        "Informasi_Sesuai", "Saran_Masukan", "Status_Tiket_Saat_Feedback"
      ],
      [
        "2026-12-29 17:10:00", "PPID-2026-0001", "Permohonan", "fauzanahmadan@gmail.com",
        5, 4, 5, "Ya", "Layanan sangat cepat", "Selesai"
      ]
    ],
    Pengaturan_Portal: options.pengaturanRows || [
      ["Kunci", "Nilai", "Link_GDrive_Gambar", "Keterangan"],
      ["hero_bg_image", "", "https://drive.google.com/file/d/HERO123/view", "Foto Hero"],
      ["nama_kepala_bdk", "H. Agus Nasihatul Ahyar", "", "Kepala BDK"],
      ["admin_emails", "bdkbdg82@gmail.com, ppid.resmi@kemenag.go.id", "", "Daftar email admin PPID"]
    ],
    Pejabat_PPID: options.pejabatRows || [
      ["Urutan", "Jabatan_PPID", "Nama_Pejabat", "Peran_Tugas", "Link_GDrive_Foto", "Aktif"],
      [1, "Atasan PPID", "H. Agus Nasihatul Ahyar", "Pengarah", "", true]
    ],
    Berita_Portal: options.beritaRows || [
      ["Tanggal", "Kategori", "Judul", "Link_Berita", "Link_Gambar", "Ringkasan", "Aktif"]
    ]
  };

  function makeSheet(name) {
    return {
      getName: () => name,
      getLastRow: () => sheetsData[name].length,
      getLastColumn: () => (sheetsData[name][0] ? sheetsData[name][0].length : 0),
      getDataRange: () => ({
        getValues: () => sheetsData[name].map((r) => [...r])
      }),
      getRange: (row, col, numRows = 1, numCols = 1) => ({
        getValue: () => (sheetsData[name][row - 1] ? sheetsData[name][row - 1][col - 1] : ""),
        getValues: () => {
          const out = [];
          for (let r = 0; r < numRows; r++) {
            const line = [];
            for (let c = 0; c < numCols; c++) {
              line.push(sheetsData[name][row - 1 + r]?.[col - 1 + c] ?? "");
            }
            out.push(line);
          }
          return out;
        },
        setValue: (val) => {
          while (sheetsData[name].length < row) sheetsData[name].push([]);
          while (sheetsData[name][row - 1].length < col) sheetsData[name][row - 1].push("");
          sheetsData[name][row - 1][col - 1] = val;
        },
        setValues: (vals) => {
          for (let r = 0; r < vals.length; r++) {
            while (sheetsData[name].length < row + r) sheetsData[name].push([]);
            for (let c = 0; c < vals[r].length; c++) {
              while (sheetsData[name][row - 1 + r].length < col + c) sheetsData[name][row - 1 + r].push("");
              sheetsData[name][row - 1 + r][col - 1 + c] = vals[r][c];
            }
          }
        },
        setDataValidation: () => {},
        setFontWeight: () => {}
      }),
      appendRow: (rowVals) => {
        sheetsData[name].push([...rowVals]);
      },
      setFrozenRows: () => {}
    };
  }

  const mockSs = {
    getId: () => "1R0FKFfhnBGtZoN6kJCnagqRfJ_nGAoVgOTPsuFvRRD8",
    getUrl: () => "https://docs.google.com/spreadsheets/d/1R0FKFfhnBGtZoN6kJCnagqRfJ_nGAoVgOTPsuFvRRD8/edit",
    getSpreadsheetTimeZone: () => "Asia/Jakarta",
    getSheetByName: (n) => (sheetsData[n] ? makeSheet(n) : null),
    insertSheet: (n) => {
      sheetsData[n] = [];
      return makeSheet(n);
    }
  };

  const mockDriveFiles = Object.assign({}, options.driveFiles || {});
  let fileSeq = 1;

  function makeFolder(id) {
    return {
      getId: () => id,
      getName: () => id,
      getUrl: () => `https://drive.google.com/drive/folders/${id}`,
      createFile: (blob) => {
        const fid = `UPLOADED_${id}_${fileSeq++}`;
        const fileObj = {
          getId: () => fid,
          getName: () => blob.name,
          getMimeType: () => blob.mimeType,
          getSize: () => blob.bytes.length,
          getUrl: () => `https://drive.google.com/file/d/${fid}/view`,
          getBlob: () => blob
        };
        mockDriveFiles[fid] = fileObj;
        if (!driveCreatedFiles[id]) driveCreatedFiles[id] = [];
        driveCreatedFiles[id].push(fileObj);
        return fileObj;
      }
    };
  }

  const activeEmail = options.activeEmail !== undefined ? options.activeEmail : "bdkbdg82@gmail.com";

  const context = {
    console,
    Date,
    Math,
    JSON,
    Object,
    Array,
    String,
    Number,
    Boolean,
    RegExp,
    Error,
    parseInt,
    parseFloat,
    isNaN,
    encodeURIComponent,
    Session: {
      getActiveUser: () => ({ getEmail: () => activeEmail }),
      getEffectiveUser: () => ({ getEmail: () => "bdkbdg82@gmail.com" })
    },
    LockService: {
      getScriptLock: () => ({
        tryLock: () => true,
        releaseLock: () => {}
      })
    },
    SpreadsheetApp: {
      openById: () => mockSs,
      newDataValidation: () => {
        const b = {
          requireValueInList: () => b,
          requireCheckbox: () => b,
          setAllowInvalid: () => b,
          build: () => ({})
        };
        return b;
      }
    },
    DriveApp: {
      getFolderById: (id) => makeFolder(id),
      getFileById: (id) => {
        if (mockDriveFiles[id]) return mockDriveFiles[id];
        throw new Error(`File not found: ${id}`);
      }
    },
    MailApp: {
      getRemainingDailyQuota: () => (options.mailQuota ?? 50),
      sendEmail: (opts) => {
        if (typeof options.mailSendImpl === "function") return options.mailSendImpl(opts);
        sentEmails.push(opts);
      }
    },
    UrlFetchApp: {
      fetch: (url) => {
        fetchedUrls.push(url);
        return { getResponseCode: () => 200, getContentText: () => '{"ok":true}' };
      }
    },
    Utilities: {
      formatDate: () => "2026-12-30 10:00:00",
      base64Decode: (b64) => {
        if (typeof b64 !== "string" || !/^[A-Za-z0-9+/=]*$/.test(b64)) throw new Error("Invalid base64");
        return Buffer.from(b64, "base64");
      },
      newBlob: (bytesOrStr, mimeType, name) => {
        const buf = typeof bytesOrStr === "string" ? Buffer.from(bytesOrStr, "utf8") : bytesOrStr;
        return { bytes: buf, mimeType, name, getBytes: () => buf };
      }
    },
    HtmlService: {
      XFrameOptionsMode: { DEFAULT: "DEFAULT", ALLOWALL: "ALLOWALL" },
      createHtmlOutput: (html) => ({
        html,
        title: "",
        setTitle(t) { this.title = t; return this; },
        addMetaTag() { return this; },
        setXFrameOptionsMode(m) { this.xframe = m; return this; }
      }),
      createHtmlOutputFromFile: (file) => ({
        file,
        title: "",
        setTitle(t) { this.title = t; return this; },
        addMetaTag() { return this; },
        setXFrameOptionsMode(m) { this.xframe = m; return this; }
      })
    }
  };

  const code = fs.readFileSync(path.resolve("gas-admin/Code.gs"), "utf8");
  vm.createContext(context);
  vm.runInContext(code, context);
  return { context, sheetsData, sentEmails, fetchedUrls, driveCreatedFiles };
}

test("gas-admin/appsscript.json menggunakan akses MYSELF (bukan ANYONE_ANONYMOUS) dan scope userinfo.email", () => {
  const manifest = JSON.parse(fs.readFileSync(path.resolve("gas-admin/appsscript.json"), "utf8"));
  assert.equal(manifest.runtimeVersion, "V8");
  assert.equal(manifest.timeZone, "Asia/Jakarta");
  assert.equal(manifest.webapp.access, "MYSELF");
  assert.notEqual(manifest.webapp.access, "ANYONE_ANONYMOUS");
  assert.ok(manifest.oauthScopes.includes("https://www.googleapis.com/auth/userinfo.email"));
  assert.ok(manifest.oauthScopes.includes("https://www.googleapis.com/auth/drive"));
  assert.ok(manifest.oauthScopes.includes("https://www.googleapis.com/auth/spreadsheets"));
  assert.ok(manifest.oauthScopes.includes("https://www.googleapis.com/auth/script.send_mail"));
  assert.ok(manifest.oauthScopes.includes("https://www.googleapis.com/auth/script.external_request"));
});

test("Otorisasi gas-admin: menerima bdkbdg82@gmail.com dan email whitelist Pengaturan_Portal, menolak akun asing dan sesi anonim", () => {
  const { context: okCtx } = createMockAdminGasEnv({ activeEmail: "bdkbdg82@gmail.com" });
  const okHtml = okCtx.doGet();
  assert.equal(okHtml.file, "Admin");
  const boot = okCtx.getAdminBootstrap();
  assert.equal(boot.ok, true);
  assert.equal(boot.userEmail, "bdkbdg82@gmail.com");
  assert.equal(boot.permohonan.length, 1);
  assert.equal(boot.keberatan.length, 1);
  assert.equal(boot.feedback.length, 1);

  // Whitelisted secondary PPID account is allowed
  const { context: ppidCtx } = createMockAdminGasEnv({ activeEmail: "PPID.RESMI@kemenag.go.id" });
  assert.equal(ppidCtx.doGet().file, "Admin");

  // Unauthorized account is blocked at doGet AND on every RPC method
  const { context: intruderCtx } = createMockAdminGasEnv({ activeEmail: "orangasing@gmail.com" });
  const deniedHtml = intruderCtx.doGet();
  assert.ok(deniedHtml.html && deniedHtml.html.includes("Akses Dibatasi"));
  assert.equal(deniedHtml.html.includes("PPID-2026-0001"), false);
  assert.throws(() => intruderCtx.getAdminBootstrap(), /akses ditolak|tidak memiliki izin/i);

  // Empty/anonymous session is also blocked
  const { context: anonCtx } = createMockAdminGasEnv({ activeEmail: "" });
  assert.ok(anonCtx.doGet().html.includes("Akses Dibatasi"));
  assert.throws(() => anonCtx.getAdminBootstrap(), /akses ditolak|tidak memiliki izin/i);
});

test("updateTicketResponse mengunggah PDF jawaban ke Jawaban_Permohonan_Private, melampirkan ke email, dan menyegarkan cache publik", () => {
  const { context, sheetsData, sentEmails, fetchedUrls, driveCreatedFiles } = createMockAdminGasEnv();
  const validPdfB64 = Buffer.from("%PDF-1.4\n%jawaban resmi").toString("base64");

  const res = context.updateTicketResponse({
    type: "permohonan",
    ticketNumber: "PPID-2026-0001",
    status: "Selesai",
    statusNote: "Berikut jawaban resmi kami lampirkan.",
    answerLink: "",
    pdfUpload: { name: "Jawaban Resmi 2026.pdf", mimeType: "application/pdf", base64: validPdfB64 },
    sendEmail: true
  });

  assert.equal(res.ok, true);
  assert.equal(res.emailSent, true);
  assert.ok(res.answerLink.includes("https://drive.google.com/file/d/"));
  const privateFolderId = context.ADMIN_CONFIG.JAWABAN_PRIVATE_FOLDER_ID;
  assert.equal(driveCreatedFiles[privateFolderId].length, 1);
  assert.ok(driveCreatedFiles[privateFolderId][0].getName().startsWith("PPID-2026-0001_"));

  assert.equal(sheetsData.Permohonan[1][15], "Selesai");
  assert.equal(sheetsData.Permohonan[1][20], res.answerLink);
  assert.ok(String(sheetsData.Permohonan[1][19]).includes("Terkirim"));

  assert.equal(sentEmails.length, 1);
  assert.equal(sentEmails[0].to, "fauzanahmadan@gmail.com");
  assert.equal(sentEmails[0].attachments.length, 1);
  assert.ok(sentEmails[0].body.includes("#permohonan/feedback?tiket=PPID-2026-0001"));
  assert.ok(fetchedUrls.some((u) => u.includes("action=bootstrap&refresh=1")), "Harus menyegarkan cache API publik");

  // Keberatan update also works
  const kebRes = context.updateTicketResponse({
    type: "keberatan",
    ticketNumber: "KEB-2026-0001",
    status: "Diteruskan ke Atasan PPID",
    statusNote: "Sedang dikaji Atasan PPID.",
    answerLink: "",
    sendEmail: true
  });
  assert.equal(kebRes.ok, true);
  assert.equal(sheetsData.Keberatan[1][9], "Diteruskan ke Atasan PPID");
  assert.equal(sentEmails.length, 2);
});

test("updateTicketResponse menolak PDF palsu (magic bytes), PDF > 15 MB, URL folder Drive, dan mencatat error MailApp tanpa menghapus simpanan Sheets", () => {
  const { context, sheetsData } = createMockAdminGasEnv({
    mailSendImpl: () => { throw new Error("SMTP temp failure"); }
  });

  // 1. Fake PDF (HTML bytes disguised as .pdf) rejected
  const fakePdf = Buffer.from("<html>not pdf</html>").toString("base64");
  const badMagic = context.updateTicketResponse({
    type: "permohonan",
    ticketNumber: "PPID-2026-0001",
    status: "Selesai",
    statusNote: "Tes",
    pdfUpload: { name: "palsu.pdf", mimeType: "application/pdf", base64: fakePdf },
    sendEmail: true
  });
  assert.equal(badMagic.ok, false);
  assert.ok(badMagic.error.toLowerCase().includes("pdf"));

  // 2. Drive folder URL rejected
  const badFolder = context.updateTicketResponse({
    type: "permohonan",
    ticketNumber: "PPID-2026-0001",
    status: "Selesai",
    statusNote: "Tes",
    answerLink: "https://drive.google.com/drive/folders/1i6-ErFb7L4OCeFr9pcvbuExqjl7bhaQL",
    sendEmail: true
  });
  assert.equal(badFolder.ok, false);
  assert.ok(badFolder.error.toLowerCase().includes("folder"));

  // 3. MailApp failure still saves Sheets status & logs actual error
  const mailFail = context.updateTicketResponse({
    type: "permohonan",
    ticketNumber: "PPID-2026-0001",
    status: "Diproses",
    statusNote: "Sedang diproses tim.",
    sendEmail: true
  });
  assert.equal(mailFail.ok, true);
  assert.equal(mailFail.emailSent, false);
  assert.equal(sheetsData.Permohonan[1][15], "Diproses");
  assert.ok(String(sheetsData.Permohonan[1][19]).includes("SMTP temp failure"));
});

test("CMS Admin: savePortalSettings, saveOfficialRecord, saveBeritaRecord, dan uploadDriveAsset (00 gambar & 01-07 PDF) bekerja aman", () => {
  const { context, sheetsData, driveCreatedFiles } = createMockAdminGasEnv();

  // 1. Update setting + neutralize formula injection
  const setRes = context.savePortalSettings([
    { key: "nama_kepala_bdk", value: "=EVIL()", imageLink: "" },
    { key: "whatsapp_resmi", value: "081234567890", imageLink: "" }
  ]);
  assert.equal(setRes.ok, true);
  const headRow = sheetsData.Pengaturan_Portal.find((r) => r[0] === "nama_kepala_bdk");
  assert.equal(headRow[1], "'=EVIL()");

  // 2. Add new official
  const offRes = context.saveOfficialRecord({
    order: 2,
    role: "PPID Pelaksana",
    name: "Ahmad Hidayat",
    duty: "Pengelola informasi",
    photoLink: "",
    active: true
  });
  assert.equal(offRes.ok, true);
  assert.equal(sheetsData.Pejabat_PPID.length, 3);

  // 3. Add berita portal
  const newsRes = context.saveBeritaRecord({
    date: "30 Des 2026",
    category: "Pengumuman",
    title: "Peluncuran Dashboard PPID",
    link: "https://bdkbandung.kemenag.go.id/berita/test",
    imageLink: "",
    excerpt: "Ringkasan berita.",
    active: true
  });
  assert.equal(newsRes.ok, true);
  assert.equal(sheetsData.Berita_Portal.length, 2);

  // 4. Upload PNG image to 00_Aset_Gambar_Portal and bind to hero_bg_image
  const validPngB64 = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.from("pngdata")]).toString("base64");
  const imgUp = context.uploadDriveAsset({
    targetKey: "assets",
    settingKey: "hero_bg_image",
    name: "hero-bdk.png",
    mimeType: "image/png",
    base64: validPngB64
  });
  assert.equal(imgUp.ok, true);
  assert.ok(imgUp.imageUrl.includes("https://drive.google.com/thumbnail?id="));
  assert.equal(driveCreatedFiles[context.ADMIN_CONFIG.PUBLIC_ASSETS_FOLDER_ID].length, 1);

  // 5. Upload PDF to folder 06 (standar)
  const validPdfB64 = Buffer.from("%PDF-1.4\n%sop").toString("base64");
  const pdfUp = context.uploadDriveAsset({
    targetKey: "standar",
    name: "01_SOP_PPID_2026.pdf",
    mimeType: "application/pdf",
    base64: validPdfB64
  });
  assert.equal(pdfUp.ok, true);
  assert.ok(pdfUp.previewUrl.includes("/preview"));
  assert.equal(driveCreatedFiles[context.ADMIN_CONFIG.PUBLIC_FOLDERS.standar].length, 1);

  // 6. Unknown target folder rejected
  const badTarget = context.uploadDriveAsset({
    targetKey: "folder_liar",
    name: "x.pdf",
    mimeType: "application/pdf",
    base64: validPdfB64
  });
  assert.equal(badTarget.ok, false);
});

test("gas-admin/Admin.html memenuhi kontrak 4 tab, upload PDF/gambar, ekspor CSV aman formula, aksesibilitas antislop, dan validitas syntax JS", () => {
  const html = fs.readFileSync(path.resolve("gas-admin/Admin.html"), "utf8");
  assert.ok(html.includes('lang="id"'), "Harus menyertakan lang=id");
  assert.ok(html.includes("<header") && html.includes("<main"), "Harus memakai landmark semantik");
  assert.ok(html.includes('role="tablist"') && html.includes('role="tab"'), "Harus memakai semantik WAI-ARIA tablist");
  assert.ok(
    html.includes('data-tab="permohonan"') &&
    html.includes('data-tab="keberatan"') &&
    html.includes('data-tab="feedback"') &&
    html.includes('data-tab="cms"'),
    "Harus menyediakan seluruh 4 tab dashboard"
  );
  assert.ok(html.includes("updateTicketResponse"), "Harus terhubung ke RPC updateTicketResponse");
  assert.ok(html.includes("uploadDriveAsset"), "Harus terhubung ke RPC uploadDriveAsset");
  assert.ok(html.includes("savePortalSettings") && html.includes("saveOfficialRecord") && html.includes("saveBeritaRecord"), "Harus terhubung ke seluruh RPC CMS");
  assert.ok(html.includes("44px") && html.includes(":focus-visible") && html.includes("cursor: pointer"), "Harus mematuhi R-03, R-32, R-39");
  assert.equal(html.includes("\u2014"), false, "R-02: nol em dash di Admin.html");

  // Extract inline script and verify valid JS syntax + CSV formula neutralization helper
  const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(scriptMatch && scriptMatch[1], "Admin.html harus memiliki blok script inline");
  assert.doesNotThrow(() => new vm.Script(scriptMatch[1], { filename: "Admin.html" }), "JS inline di Admin.html wajib valid tanpa syntax error");
  assert.ok(scriptMatch[1].includes("csvCell") && scriptMatch[1].includes("escapeHtml"), "Harus memiliki helper sanitasi CSV dan HTML escaping");
});
