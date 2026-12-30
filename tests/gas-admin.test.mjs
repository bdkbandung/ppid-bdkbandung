import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import crypto from "node:crypto";

function createMockAdminGasEnv(options = {}) {
  const sentEmails = [];
  const fetchedUrls = [];
  const driveCreatedFiles = {};
  const scriptProps = { ...(options.scriptProps || {}) };
  const scriptCache = new Map();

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
      ["nama_kepala_bdk", "H. Agus Nasihatul Ahyar", "", "Kepala BDK"]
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
    const rows = sheetsData[name];
    return {
      getName: () => name,
      getLastRow: () => rows.length,
      getLastColumn: () => (rows[0] ? rows[0].length : 0),
      getDataRange: () => ({
        getValues: () => rows.map((r) => [...r])
      }),
      getRange: (row, col, numRows = 1, numCols = 1) => ({
        getValues: () => {
          const out = [];
          for (let r = 0; r < numRows; r++) {
            const src = rows[row - 1 + r] || [];
            const line = [];
            for (let c = 0; c < numCols; c++) {
              line.push(src[col - 1 + c] !== undefined ? src[col - 1 + c] : "");
            }
            out.push(line);
          }
          return out;
        },
        setValue: (val) => {
          while (rows.length < row) rows.push(new Array(rows[0].length).fill(""));
          while (rows[row - 1].length < col) rows[row - 1].push("");
          rows[row - 1][col - 1] = val;
        },
        setValues: (vals) => {
          for (let r = 0; r < vals.length; r++) {
            while (rows.length < row + r) rows.push(new Array(rows[0].length).fill(""));
            for (let c = 0; c < vals[r].length; c++) {
              rows[row - 1 + r][col - 1 + c] = vals[r][c];
            }
          }
        },
        setDataValidation: () => {}
      })
    };
  }

  const mockSs = {
    getSpreadsheetTimeZone: () => "Asia/Jakarta",
    getSheetByName: (name) => (sheetsData[name] ? makeSheet(name) : null)
  };

  const mockDriveFiles = options.driveFiles || {};
  let fileSeq = 1;
  function makeFolder(folderId) {
    return {
      getId: () => folderId,
      createFile: (blob) => {
        const id = `DRV_${folderId.slice(0, 6)}_${fileSeq++}`;
        const rec = {
          id,
          name: blob.name,
          mimeType: blob.mimeType,
          size: blob.bytes.length,
          bytes: blob.bytes,
          url: `https://drive.google.com/file/d/${id}/view`
        };
        if (!driveCreatedFiles[folderId]) driveCreatedFiles[folderId] = [];
        driveCreatedFiles[folderId].push(rec);
        mockDriveFiles[id] = {
          getId: () => id,
          getName: () => rec.name,
          getMimeType: () => rec.mimeType,
          getSize: () => rec.size,
          getUrl: () => rec.url,
          getBlob: () => ({ getBytes: () => rec.bytes, getName: () => rec.name }),
          getAs: () => ({ getBytes: () => rec.bytes, getName: () => rec.name })
        };
        return mockDriveFiles[id];
      }
    };
  }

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
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k) => (Object.prototype.hasOwnProperty.call(scriptProps, k) ? scriptProps[k] : null),
        setProperties: (obj) => { Object.assign(scriptProps, obj); }
      })
    },
    CacheService: {
      getScriptCache: () => ({
        get: (k) => (scriptCache.has(k) ? scriptCache.get(k) : null),
        put: (k, v) => { scriptCache.set(k, String(v)); },
        remove: (k) => { scriptCache.delete(k); }
      })
    },
    ContentService: {
      MimeType: { JSON: "application/json" },
      createTextOutput: (text) => ({
        text,
        mimeType: "",
        setMimeType(m) { this.mimeType = m; return this; },
        getContent() { return this.text; }
      })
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
      DigestAlgorithm: { SHA_256: "SHA_256" },
      Charset: { UTF_8: "UTF_8" },
      computeDigest: (_alg, str) => Array.from(crypto.createHash("sha256").update(String(str), "utf8").digest()),
      getUuid: () => crypto.randomUUID(),
      formatDate: () => "2026-12-30 10:00:00",
      base64Decode: (b64) => {
        if (typeof b64 !== "string" || !/^[A-Za-z0-9+/=]*$/.test(b64)) throw new Error("Invalid base64");
        return Buffer.from(b64, "base64");
      },
      newBlob: (bytesOrStr, mimeType, name) => {
        const buf = typeof bytesOrStr === "string" ? Buffer.from(bytesOrStr, "utf8") : bytesOrStr;
        return { bytes: buf, mimeType, name, getBytes: () => buf };
      }
    }
  };

  const code = fs.readFileSync(path.resolve("gas-admin/Code.gs"), "utf8");
  vm.createContext(context);
  vm.runInContext(code, context);

  let token = "";
  if (options.initCreds !== false) {
    const u = options.username || "adminppid";
    const p = options.password || "RahasiaPPID#2026";
    context.setAdminCredentials(u, p);
    if (options.autoLogin !== false) {
      const loginRes = JSON.parse(
        context.doPost({ postData: { contents: JSON.stringify({ action: "login", payload: { username: u, password: p } }) } }).getContent()
      );
      token = loginRes.token || "";
    }
  }

  return { context, token, sheetsData, sentEmails, fetchedUrls, driveCreatedFiles, scriptProps, scriptCache };
}

test("gas-admin/appsscript.json dikonfigurasi sebagai JSON API terpisah tanpa scope userinfo.email", () => {
  const manifest = JSON.parse(fs.readFileSync(path.resolve("gas-admin/appsscript.json"), "utf8"));
  assert.equal(manifest.runtimeVersion, "V8");
  assert.equal(manifest.timeZone, "Asia/Jakarta");
  assert.equal(manifest.webapp.access, "ANYONE_ANONYMOUS");
  assert.equal(manifest.webapp.executeAs, "USER_DEPLOYING");
  assert.ok(manifest.oauthScopes.includes("https://www.googleapis.com/auth/drive"));
  assert.ok(manifest.oauthScopes.includes("https://www.googleapis.com/auth/spreadsheets"));
  assert.ok(manifest.oauthScopes.includes("https://www.googleapis.com/auth/script.send_mail"));
  assert.ok(manifest.oauthScopes.includes("https://www.googleapis.com/auth/script.external_request"));
  assert.equal(manifest.oauthScopes.includes("https://www.googleapis.com/auth/userinfo.email"), false);
});

test("Autentikasi Username+Password: salted SHA-256 di PropertiesService, nol plaintext di kode, lockout 5x gagal, tolak tanpa token sebelum sentuh Sheets, dan ganti kredensial", () => {
  const env = createMockAdminGasEnv({ autoLogin: false, username: "ppid_bdk", password: "PasswordAman99!" });

  // Verify PropertiesService stores hashes only, NEVER plaintext username/password
  assert.ok(env.scriptProps.ADMIN_SALT);
  assert.ok(env.scriptProps.ADMIN_USER_HASH && !env.scriptProps.ADMIN_USER_HASH.includes("ppid_bdk"));
  assert.ok(env.scriptProps.ADMIN_PASS_HASH && !env.scriptProps.ADMIN_PASS_HASH.includes("PasswordAman99!"));

  // doGet returns health JSON only without ticket data
  const health = JSON.parse(env.context.doGet().getContent());
  assert.equal(health.ok, true);
  assert.equal(health.configured, true);
  assert.equal(health.permohonan, undefined);

  // Reject unauthenticated RPCs BEFORE touching SpreadsheetApp.openById
  let openByIdCount = 0;
  const origOpen = env.context.SpreadsheetApp.openById;
  env.context.SpreadsheetApp.openById = (id) => { openByIdCount++; return origOpen(id); };
  for (const act of ["bootstrap", "updateTicketResponse", "savePortalSettings", "saveOfficialRecord", "saveBeritaRecord", "uploadDriveAsset", "refreshPublicPortalCache"]) {
    const res = JSON.parse(env.context.doPost({ postData: { contents: JSON.stringify({ action: act, token: "token_palsu", payload: {} }) } }).getContent());
    assert.equal(res.ok, false);
    assert.equal(res.unauthorized, true);
  }
  assert.equal(openByIdCount, 0, "Sesi tanpa token valid tidak boleh membuka Spreadsheet sama sekali");

  // 5 failed login attempts trigger 15-minute lockout
  for (let i = 0; i < 4; i++) {
    const bad = JSON.parse(env.context.doPost({ postData: { contents: JSON.stringify({ action: "login", payload: { username: "ppid_bdk", password: "salah" } }) } }).getContent());
    assert.equal(bad.ok, false);
    assert.match(bad.error, /salah/i);
  }
  const locked = JSON.parse(env.context.doPost({ postData: { contents: JSON.stringify({ action: "login", payload: { username: "ppid_bdk", password: "salah" } }) } }).getContent());
  assert.equal(locked.ok, false);
  assert.match(locked.error, /dikunci/i);

  // Even correct password is blocked during lockout
  const blocked = JSON.parse(env.context.doPost({ postData: { contents: JSON.stringify({ action: "login", payload: { username: "ppid_bdk", password: "PasswordAman99!" } }) } }).getContent());
  assert.equal(blocked.ok, false);
  assert.match(blocked.error, /percobaan gagal/i);

  // Clear lockout cache and verify valid login + changeCredentials + logout
  env.scriptCache.clear();
  const okLogin = JSON.parse(env.context.doPost({ postData: { contents: JSON.stringify({ action: "login", payload: { username: "PPID_BDK", password: "PasswordAman99!" } }) } }).getContent());
  assert.equal(okLogin.ok, true);
  assert.ok(okLogin.token && okLogin.token.length >= 36);

  const chg = JSON.parse(env.context.doPost({
    postData: {
      contents: JSON.stringify({
        action: "changeCredentials",
        token: okLogin.token,
        payload: { currentPassword: "PasswordAman99!", newUsername: "ppid_baru", newPassword: "PasswordBaru88!" }
      })
    }
  }).getContent());
  assert.equal(chg.ok, true);
  assert.ok(chg.token && chg.token !== okLogin.token);

  // Old token invalidated
  const oldBoot = JSON.parse(env.context.doPost({ postData: { contents: JSON.stringify({ action: "bootstrap", token: okLogin.token }) } }).getContent());
  assert.equal(oldBoot.ok, false);

  // New token works
  const newBoot = JSON.parse(env.context.doPost({ postData: { contents: JSON.stringify({ action: "bootstrap", token: chg.token }) } }).getContent());
  assert.equal(newBoot.ok, true);
  assert.equal(newBoot.username, "ppid_baru");
});

test("updateTicketResponse mengunggah PDF jawaban ke Jawaban_Permohonan_Private, melampirkan ke email, dan menyegarkan cache publik", () => {
  const { context, token, sheetsData, sentEmails, fetchedUrls, driveCreatedFiles } = createMockAdminGasEnv();
  const validPdfB64 = Buffer.from("%PDF-1.4\n%jawaban resmi ppid\n%%EOF").toString("base64");

  const res = context.updateTicketResponse({
    type: "permohonan",
    ticketNumber: "PPID-2026-0001",
    status: "Selesai",
    statusNote: "Dokumen laporan kegiatan 2026 telah kami lampirkan.",
    sendEmail: true,
    pdfUpload: {
      name: "Surat Jawaban PPID.pdf",
      mimeType: "application/pdf",
      base64: validPdfB64
    }
  }, token);

  assert.equal(res.ok, true);
  assert.equal(res.emailSent, true);
  assert.equal(res.cacheRefreshed, true);
  assert.ok(res.answerLink.startsWith("https://drive.google.com/file/d/"));

  const privFiles = driveCreatedFiles[context.ADMIN_CONFIG.JAWABAN_PRIVATE_FOLDER_ID] || [];
  assert.equal(privFiles.length, 1);
  assert.equal(privFiles[0].name, "PPID-2026-0001_Surat_Jawaban_PPID.pdf");

  assert.equal(sheetsData.Permohonan[1][15], "Selesai");
  assert.equal(sheetsData.Permohonan[1][20], res.answerLink);
  assert.equal(sentEmails.length, 1);
  assert.equal(sentEmails[0].to, "fauzanahmadan@gmail.com");
  assert.equal(sentEmails[0].attachments.length, 1);
  assert.ok(fetchedUrls.some((u) => u.includes("action=bootstrap&refresh=1")));
});

test("updateTicketResponse menolak PDF palsu, PDF >15MB, URL folder/formula, menangani kuota 0 & error MailApp, serta clear answerLink", () => {
  const { context, token, sheetsData } = createMockAdminGasEnv({
    mailSendImpl: () => { throw new Error("SMTP temporary error"); }
  });

  const fakePdf = context.updateTicketResponse({
    type: "permohonan",
    ticketNumber: "PPID-2026-0001",
    status: "Selesai",
    statusNote: "Test",
    pdfUpload: { name: "palsu.pdf", mimeType: "application/pdf", base64: Buffer.from("<html>bukan pdf</html>").toString("base64") }
  }, token);
  assert.equal(fakePdf.ok, false);

  const tooBigPdf = Buffer.alloc(15 * 1024 * 1024 + 16, 0x20);
  tooBigPdf.write("%PDF-1.4\n", 0, "ascii");
  assert.equal(context.updateTicketResponse({
    type: "permohonan",
    ticketNumber: "PPID-2026-0001",
    status: "Selesai",
    statusNote: "Besar",
    pdfUpload: { name: "besar.pdf", mimeType: "application/pdf", base64: tooBigPdf.toString("base64") }
  }, token).ok, false);

  assert.equal(context.updateTicketResponse({
    type: "permohonan",
    ticketNumber: "PPID-2026-0001",
    status: "Selesai",
    statusNote: "Folder",
    answerLink: "https://drive.google.com/drive/folders/ABC12345"
  }, token).ok, false);

  assert.equal(context.updateTicketResponse({
    type: "permohonan",
    ticketNumber: "PPID-2026-0001",
    status: "Diproses",
    statusNote: "ok",
    answerLink: "=HYPERLINK(\"https://evil.test\",\"klik\")",
    sendEmail: false
  }, token).ok, false);

  const mailFail = context.updateTicketResponse({
    type: "keberatan",
    ticketNumber: "KEB-2026-0001",
    status: "Diproses",
    statusNote: "Sedang dibahas Atasan PPID.",
    sendEmail: true
  }, token);
  assert.equal(mailFail.ok, true);
  assert.equal(mailFail.emailSent, false);
  assert.match(mailFail.notifText, /SMTP temporary error/);
  assert.equal(sheetsData.Keberatan[1][9], "Diproses");

  // Clear answerLink explicitly
  sheetsData.Permohonan[1][20] = "https://drive.google.com/file/d/OLD_ID/view";
  const cleared = context.updateTicketResponse({
    type: "permohonan",
    ticketNumber: "PPID-2026-0001",
    status: "Diproses",
    statusNote: "Hapus link lama",
    answerLink: "",
    sendEmail: false
  }, token);
  assert.equal(cleared.ok, true);
  assert.equal(cleared.answerLink, "");
  assert.equal(sheetsData.Permohonan[1][20], "");

  // Zero mail quota still saves Sheets
  const zeroQuotaEnv = createMockAdminGasEnv({ mailQuota: 0 });
  const qRes = zeroQuotaEnv.context.updateTicketResponse({
    type: "permohonan",
    ticketNumber: "PPID-2026-0001",
    status: "Diproses",
    statusNote: "Kuota nol",
    sendEmail: true
  }, zeroQuotaEnv.token);
  assert.equal(qRes.ok, true);
  assert.equal(qRes.emailSent, false);
  assert.match(qRes.notifText, /kuota/i);
});

test("CMS Admin & Feedback math: sanitasi formula, Feedback denominator, dan uploadDriveAsset 00/01-07", () => {
  const { context, token, sheetsData, driveCreatedFiles } = createMockAdminGasEnv();

  assert.ok(context.sanitizeSheetText_("\n=CMD()").startsWith("'"));
  assert.ok(context.sanitizeSheetText_("\t+1+1").startsWith("'"));
  assert.ok(context.sanitizeSheetText_("-2+3").startsWith("'"));
  assert.ok(context.sanitizeSheetText_("@SUM(1)").startsWith("'"));

  const setRes = context.savePortalSettings([
    { key: "nama_kepala_bdk", value: "=HYPERLINK(\"x\")", imageLink: "" },
    { key: "=EVIL_KEY", value: "@val", imageLink: "" }
  ], token);
  assert.equal(setRes.ok, true);
  assert.ok(String(sheetsData.Pengaturan_Portal[2][1]).startsWith("'"));
  assert.ok(String(sheetsData.Pengaturan_Portal[sheetsData.Pengaturan_Portal.length - 1][0]).startsWith("'"));

  assert.equal(context.saveOfficialRecord({ rowNumber: 0, order: 2, role: "PPID Pelaksana", name: "Budi", duty: "Pengelola", photoLink: "", active: true }, token).ok, true);
  assert.equal(context.saveBeritaRecord({ rowNumber: 0, date: "30 Des 2026", category: "Berita", title: "Rilis", link: "https://bdkbandung.kemenag.go.id/berita/test", imageLink: "", excerpt: "OK", active: true }, token).ok, true);

  // Feedback math ignores blank/out-of-range scores
  sheetsData.Feedback.push(
    ["2026-12-30 10:00:00", "PPID-2026-0002", "Permohonan", "a@b.com", "", "", "", "Ya", "Kosong", "Selesai"],
    ["2026-12-30 10:05:00", "PPID-2026-0003", "Permohonan", "c@d.com", 4, "", 5, "Sebagian", "Parsial", "Selesai"]
  );
  const boot = context.getAdminBootstrap(token);
  assert.equal(boot.feedbackSummary.count, 2);
  assert.equal(boot.feedbackSummary.avgScore, 4.5);
  assert.equal(boot.feedbackSummary.avgSpeed, 4);
  assert.equal(boot.feedbackSummary.avgEase, 5);

  // Upload valid PNG & PDF, reject fake SVG/HTML & unknown folder
  const validPngB64 = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]).toString("base64");
  const imgUp = context.uploadDriveAsset({ targetKey: "assets", settingKey: "hero_bg_image", name: "hero.png", mimeType: "image/png", base64: validPngB64 }, token);
  assert.equal(imgUp.ok, true);
  assert.equal(driveCreatedFiles[context.ADMIN_CONFIG.PUBLIC_ASSETS_FOLDER_ID].length, 1);

  const validPdfB64 = Buffer.from("%PDF-1.4\n%sop").toString("base64");
  assert.equal(context.uploadDriveAsset({ targetKey: "standar", name: "01_SOP.pdf", mimeType: "application/pdf", base64: validPdfB64 }, token).ok, true);
  assert.equal(context.uploadDriveAsset({ targetKey: "folder_liar", name: "x.pdf", mimeType: "application/pdf", base64: validPdfB64 }, token).ok, false);
  assert.equal(context.uploadDriveAsset({ targetKey: "assets", name: "xss.png", mimeType: "image/png", base64: Buffer.from("<svg onload=alert(1)>").toString("base64") }, token).ok, false);
});

test("Frontend GitHub Pages #admin, Navbar Hero-to-White, Typing Effect, dan 6 Efek Loading tanpa kebocoran kredensial", async () => {
  const adminJs = fs.readFileSync(path.resolve("frontend/admin.js"), "utf8");
  const appJs = fs.readFileSync(path.resolve("frontend/app.js"), "utf8");
  const indexHtml = fs.readFileSync(path.resolve("frontend/index.html"), "utf8");
  const css = fs.readFileSync(path.resolve("frontend/styles.css"), "utf8");
  const utils = (await import("../frontend/utils.js")).default || (await import("../frontend/utils.js"));
  const adminMod = (await import("../frontend/admin.js")).default || (await import("../frontend/admin.js"));

  // Router supports #admin and sub-tabs
  assert.deepEqual(utils.parseHashRoute("#admin"), { page: "admin", tab: "permohonan", params: {} });
  assert.deepEqual(utils.parseHashRoute("#admin/cms"), { page: "admin", tab: "cms", params: {} });

  // Zero hardcoded credentials in frontend/admin.js or config.js
  assert.equal(/adminppid|RahasiaPPID|password\s*[:=]\s*["'][^"']+["']/i.test(adminJs), false, "Kredensial tidak boleh muncul di frontend/admin.js");
  assert.equal(adminJs.includes("\u2014"), false, "R-02: nol em dash di frontend/admin.js");

  // Unauthenticated render shows clean Username + Password form (no email field, no leaked value)
  const loginHtml = adminMod.render({ page: "admin", tab: "permohonan" });
  assert.ok(loginHtml.includes('id="admin-login-user"') && loginHtml.includes('id="admin-login-pass"'));
  assert.equal(loginHtml.includes('type="email"'), false, "Login admin pakai username + password, bukan email");

  // CSV formula neutralization
  assert.equal(adminMod.csvCell("\n=1+1"), "\"'\n=1+1\"");
  assert.equal(adminMod.csvCell(" =SUM(A1)"), "\"' =SUM(A1)\"");

  // Navbar Masuk pill, Hero-to-White boundary, Typing Effect, and 6 Loading Effects
  assert.ok(indexHtml.includes('class="nav-login-pill"') && indexHtml.includes('href="#admin"'));
  assert.ok(indexHtml.includes('id="top-progress-bar"') && indexHtml.includes('id="toast-region"'));
  assert.ok(appJs.includes("initHeroTypingEffect") && appJs.includes("getBoundingClientRect().bottom"));
  assert.ok(appJs.includes("triggerTopProgress") && appJs.includes("data-copy-text") && appJs.includes("PPIDToast"));
  assert.ok(css.includes(".top-progress-bar") && css.includes(".page-enter") && css.includes(".toast__bar") && css.includes(".btn__spinner") && css.includes(".btn--copied"));
  assert.ok(adminJs.includes('"#admin/" + nextTab'), "Klik tab dashboard harus memperbarui hash rute agar tidak tertimpa tab default");
  assert.ok(css.includes(".form-input,") && css.includes(".page-header__meta"), "Form kontrol #admin dan badge header mobile wajib memiliki styling & flex-wrap");
});
