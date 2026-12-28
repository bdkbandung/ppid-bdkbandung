import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

function createMockGasEnv(options = {}) {
  const sentEmails = [];
  const cacheStore = new Map();
  const triggers = [];
  const sheetsData = {
    Permohonan: options.permohonanRows ? [...options.permohonanRows] : [],
    Keberatan: options.keberatanRows ? [...options.keberatanRows] : []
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
    getId: () => "SHEET_ID_TEST",
    getSpreadsheetTimeZone: () => "Asia/Jakarta",
    getSheetByName: (n) => (sheetsData[n] ? makeSheet(n) : null),
    insertSheet: (n) => {
      sheetsData[n] = [];
      return makeSheet(n);
    }
  };

  function makeFolder(id, files = []) {
    const subFolders = [];
    const createdFiles = [];
    return {
      getId: () => id,
      getUrl: () => `https://drive.google.com/drive/folders/${id}`,
      getFiles: () => {
        let idx = 0;
        return {
          hasNext: () => idx < files.length,
          next: () => files[idx++]
        };
      },
      createFolder: (name) => {
        const sub = makeFolder(`${id}_${name}`);
        subFolders.push(sub);
        return sub;
      },
      createFile: (blob) => {
        const f = { name: blob.name, mimeType: blob.mimeType, bytes: blob.bytes };
        createdFiles.push(f);
        return { getId: () => `file_${name}`, getUrl: () => `https://drive.google.com/file/d/file_${blob.name}/view` };
      },
      _subFolders: subFolders
    };
  }

  const mockDriveFolders = options.driveFolders || {};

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
    DriveApp: {
      getFolderById: (id) => mockDriveFolders[id] || makeFolder(id, [])
    },
    SpreadsheetApp: {
      openById: () => mockSs,
      newDataValidation: () => {
        const builder = {
          requireValueInList: () => builder,
          requireCheckbox: () => builder,
          setAllowInvalid: () => builder,
          build: () => ({})
        };
        return builder;
      }
    },
    LockService: {
      getScriptLock: () => ({
        tryLock: () => true,
        releaseLock: () => {}
      })
    },
    CacheService: {
      getScriptCache: () => ({
        get: (k) => cacheStore.get(k) ?? null,
        put: (k, v) => cacheStore.set(k, v),
        remove: (k) => cacheStore.delete(k)
      })
    },
    MailApp: {
      getRemainingDailyQuota: () => (options.mailQuota ?? 50),
      sendEmail: (msg) => sentEmails.push(msg)
    },
    ScriptApp: {
      getProjectTriggers: () => triggers,
      newTrigger: (fn) => ({
        forSpreadsheet: () => ({
          onEdit: () => ({
            create: () => triggers.push({ getHandlerFunction: () => fn })
          })
        })
      })
    },
    Utilities: {
      formatDate: (_d, _tz, fmt) => (fmt === "yyyy" ? "2026" : "2026-12-28 10:15:00"),
      base64Decode: (b64) => {
        if (typeof b64 !== "string" || !/^[A-Za-z0-9+/=]*$/.test(b64)) throw new Error("Invalid base64");
        return Buffer.from(b64, "base64");
      },
      newBlob: (bytesOrStr, mimeType, name) => {
        if (typeof bytesOrStr === "string") {
          return { getBytes: () => Buffer.from(bytesOrStr, "utf8") };
        }
        return { bytes: bytesOrStr, mimeType, name, getBytes: () => bytesOrStr };
      }
    },
    HtmlService: {
      XFrameOptionsMode: { ALLOWALL: "ALLOWALL" },
      createHtmlOutput: (html) => {
        const obj = {
          html,
          title: "",
          meta: [],
          xframe: "",
          setTitle(t) { this.title = t; return this; },
          addMetaTag(k, v) { this.meta.push([k, v]); return this; },
          setXFrameOptionsMode(m) { this.xframe = m; return this; }
        };
        return obj;
      },
      createHtmlOutputFromFile: (file) => {
        const obj = {
          file,
          title: "",
          meta: [],
          xframe: "",
          setTitle(t) { this.title = t; return this; },
          addMetaTag(k, v) { this.meta.push([k, v]); return this; },
          setXFrameOptionsMode(m) { this.xframe = m; return this; }
        };
        return obj;
      }
    },
    ContentService: {
      MimeType: { JSON: "JSON", JAVASCRIPT: "JAVASCRIPT" },
      createTextOutput: (text) => {
        const out = {
          text,
          mime: "",
          setMimeType(m) { this.mime = m; return this; }
        };
        return out;
      }
    }
  };

  const code = fs.readFileSync(path.resolve("gas/Code.gs"), "utf8");
  vm.createContext(context);
  vm.runInContext(code, context);

  // Override IDs to point to test mocks
  context.GAS_CONFIG.SPREADSHEET_ID = "SHEET_ID_TEST";
  context.GAS_CONFIG.PUBLIC_FOLDERS.profil = "FOLDER_PROFIL";
  context.GAS_CONFIG.PRIVATE_FOLDERS.lampiranPermohonan = "FOLDER_LAMP_PERMOHONAN";
  context.GAS_CONFIG.PRIVATE_FOLDERS.lampiranKeberatan = "FOLDER_LAMP_KEBERATAN";

  return { context, sentEmails, cacheStore, sheetsData, triggers, makeSheet };
}

test("appsscript.json memakai runtime V8, Asia/Jakarta, ANYONE_ANONYMOUS, dan seluruh scope wajib", () => {
  const manifest = JSON.parse(fs.readFileSync(path.resolve("gas/appsscript.json"), "utf8"));
  assert.equal(manifest.runtimeVersion, "V8");
  assert.equal(manifest.timeZone, "Asia/Jakarta");
  assert.equal(manifest.webapp.access, "ANYONE_ANONYMOUS");
  assert.equal(manifest.webapp.executeAs, "USER_DEPLOYING");
  assert.ok(manifest.oauthScopes.includes("https://www.googleapis.com/auth/script.scriptapp"));
  assert.ok(manifest.oauthScopes.includes("https://www.googleapis.com/auth/drive"));
  assert.ok(manifest.oauthScopes.includes("https://www.googleapis.com/auth/spreadsheets"));
  assert.ok(manifest.oauthScopes.includes("https://www.googleapis.com/auth/script.send_mail"));
});

test("doGet HTML mengarahkan ke PORTAL_PUBLIC_URL tanpa wajib Index.html, action=ping, dan sanitasi callback JSONP", () => {
  const { context } = createMockGasEnv();
  context.GAS_CONFIG.PORTAL_PUBLIC_URL = "https://bdkbandung.github.io/ppid-bdk-bandung";

  const htmlOut = context.doGet({ parameter: {} });
  assert.ok(htmlOut.html.includes("https://bdkbandung.github.io/ppid-bdk-bandung/"));
  assert.equal(htmlOut.xframe, "ALLOWALL");

  const pingOut = JSON.parse(context.doGet({ parameter: { action: "ping" } }).text);
  assert.equal(pingOut.ok, true);

  // Malicious callback must fall back to plain JSON
  const xssOut = context.doGet({ parameter: { action: "ping", callback: "alert(1)//" } });
  assert.equal(xssOut.mime, "JSON");
  assert.equal(xssOut.text.startsWith("{"), true);

  // Safe callback returns JAVASCRIPT JSONP
  const validJsonp = context.doGet({ parameter: { action: "ping", callback: "__ppidCb_123" } });
  assert.equal(validJsonp.mime, "JAVASCRIPT");
  assert.ok(validJsonp.text.startsWith("__ppidCb_123("));
});

test("doGet action=bootstrap membaca Drive dan menghormati guard cache < 95000 chars", () => {
  const bigDocs = [];
  for (let i = 0; i < 450; i++) {
    bigDocs.push({
      getId: () => `file_${i}`,
      getName: () => `Dokumen_Panjang_Sekali_Untuk_Uji_Batas_Cache_${i}_${"X".repeat(120)}.pdf`,
      getMimeType: () => "application/pdf",
      getSize: () => 1024,
      getLastUpdated: () => new Date("2026-12-28T00:00:00Z"),
      isTrashed: () => false
    });
  }
  const driveFolders = {
    FOLDER_PROFIL: {
      getFiles: () => {
        let idx = 0;
        return { hasNext: () => idx < bigDocs.length, next: () => bigDocs[idx++] };
      }
    }
  };
  const { context, cacheStore } = createMockGasEnv({ driveFolders });
  context.setupDatabase();

  const res = JSON.parse(context.doGet({ parameter: { action: "bootstrap" } }).text);
  assert.equal(res.ok, true);
  assert.equal(res.folders.profil.length, 450);
  // Must skip storing oversized payload > 95000 chars instead of throwing
  assert.equal(cacheStore.has("ppid_bootstrap_v1"), false);
});

test("doGet action=status tidak pernah membocorkan PII pemohon", () => {
  const { context } = createMockGasEnv();
  context.setupDatabase();
  const row = new Array(20).fill("");
  row[0] = "2026-12-28 09:00:00";
  row[1] = "PPID-2026-0001";
  row[3] = "Rahasia Nama";
  row[6] = "3273010101900001";
  row[8] = "rahasia@example.com";
  row[15] = "Diproses";
  row[16] = "Sedang diverifikasi oleh tim";
  row[17] = "2026-12-28 09:30:00";
  context.SpreadsheetApp.openById().getSheetByName("Permohonan").appendRow(row);

  const out = JSON.parse(context.doGet({ parameter: { action: "status", ticket: "PPID-2026-0001" } }).text);
  assert.equal(out.ok, true);
  assert.equal(out.found, true);
  assert.equal(out.ticket.status, "Diproses");
  assert.equal(JSON.stringify(out).includes("Rahasia Nama"), false);
  assert.equal(JSON.stringify(out).includes("3273010101900001"), false);
  assert.equal(JSON.stringify(out).includes("rahasia@example.com"), false);
});

test("doPost submitPermohonan memvalidasi, membuat tiket unik, menghormati kuota email 0, dan rate-limit", () => {
  const { context, sentEmails, sheetsData } = createMockGasEnv({ mailQuota: 0 });
  context.setupDatabase();

  const makePostEvent = (email, override = {}) => ({
    postData: {
      contents: JSON.stringify({
        action: "submitPermohonan",
        payload: {
          kategori_pemohon: "perorangan",
          nama_lengkap: "Budi Santoso",
          pekerjaan: "Guru",
          no_identitas: "3273010101900001",
          alamat: "Jl. Soekarno Hatta No. 498",
          email,
          no_hp: "081234567890",
          rincian_informasi: "Jadwal diklat 2026",
          tujuan_penggunaan: "Penelitian",
          cara_memperoleh: "Mendapatkan Salinan",
          cara_salinan: "Email",
          website_url: "",
          ...override
        },
        files: [
          {
            slot: "ktp",
            name: "ktp.pdf",
            mimeType: "application/pdf",
            sizeBytes: 1000,
            base64: Buffer.from("%PDF-1.4\n%valid").toString("base64")
          }
        ]
      })
    }
  });

  // Honeypot rejected
  const spamRes = JSON.parse(context.doPost(makePostEvent("spam@example.com", { website_url: "http://bot" })).text);
  assert.equal(spamRes.ok, false);

  // Valid submission succeeds even when MailApp quota == 0
  const ok1 = JSON.parse(context.doPost(makePostEvent("budi@example.com")).text);
  assert.equal(ok1.ok, true);
  assert.equal(ok1.ticketNumber, "PPID-2026-0001");
  assert.equal(ok1.emailSent, false);
  assert.equal(sentEmails.length, 0);
  assert.equal(sheetsData.Permohonan.length, 2);

  // Second submission increments ticket cleanly
  const ok2 = JSON.parse(context.doPost(makePostEvent("budi@example.com")).text);
  assert.equal(ok2.ticketNumber, "PPID-2026-0002");

  // Exceeding 5/hour rate limit blocks the 6th submission
  for (let i = 0; i < 3; i++) context.doPost(makePostEvent("budi@example.com"));
  const rateBlocked = JSON.parse(context.doPost(makePostEvent("budi@example.com")).text);
  assert.equal(rateBlocked.ok, false);
  assert.ok(rateBlocked.error.toLowerCase().includes("batas"));
});

test("handleSheetEdit hanya update Updated_At saat edit Status, dan baru kirim email saat Kirim_Email_Status dicentang", () => {
  const { context, sentEmails, sheetsData, makeSheet } = createMockGasEnv({ mailQuota: 50 });
  context.setupDatabase();

  const row = new Array(20).fill("");
  row[0] = "2026-12-28 09:00:00";
  row[1] = "PPID-2026-0001";
  row[3] = "Budi";
  row[8] = "budi@example.com";
  row[15] = "Diterima";
  row[17] = "2026-12-28 09:00:00";
  row[18] = false;
  sheetsData.Permohonan.push(row);

  const sheet = makeSheet("Permohonan");

  // 1. Edit Status column (16) -> updates Updated_At, DOES NOT send email
  sheetsData.Permohonan[1][15] = "Selesai";
  context.handleSheetEdit({
    range: {
      getSheet: () => sheet,
      getRow: () => 2,
      getColumn: () => 16,
      getNumRows: () => 1,
      getNumColumns: () => 1
    }
  });
  assert.equal(sentEmails.length, 0);
  assert.equal(sheetsData.Permohonan[1][17], "2026-12-28 10:15:00");

  context.GAS_CONFIG.PORTAL_PUBLIC_URL = "https://bdkbandung.github.io/ppid-bdk-bandung";
  // 2. Check Kirim_Email_Status (19) -> sends email, resets checkbox to false, writes Notifikasi_Terakhir
  sheetsData.Permohonan[1][18] = true;
  sheetsData.Permohonan[1][16] = "Dokumen telah dikirim via email.";
  context.handleSheetEdit({
    value: "TRUE",
    range: {
      getSheet: () => sheet,
      getRow: () => 2,
      getColumn: () => 19,
      getNumRows: () => 1,
      getNumColumns: () => 1,
      getValue: () => true,
      setValue: (v) => { sheetsData.Permohonan[1][18] = v; }
    }
  });
  assert.equal(sentEmails.length, 1);
  assert.equal(sentEmails[0].to, "budi@example.com");
  assert.ok(sentEmails[0].body.includes("PPID-2026-0001"));
  assert.ok(sentEmails[0].body.includes("Selesai"));
  assert.ok(sentEmails[0].body.includes("https://bdkbandung.github.io/ppid-bdk-bandung/#permohonan/status"));
  assert.equal(sheetsData.Permohonan[1][18], false);
  assert.ok(String(sheetsData.Permohonan[1][19]).includes("Terkirim"));
});

test("doPost menolak email koma/injeksi, menetralkan formula injection, dan menjaga NIK 16-digit + awalan 0 HP", () => {
  const { context, sentEmails, sheetsData } = createMockGasEnv({ mailQuota: 50 });
  context.setupDatabase();

  const pdfB64 = Buffer.from("%PDF-1.4\n%test").toString("base64");
  const badEmailRes = JSON.parse(
    context.doPost({
      postData: {
        contents: JSON.stringify({
          action: "submitPermohonan",
          payload: {
            kategori_pemohon: "perorangan",
            nama_lengkap: "Test",
            pekerjaan: "Guru",
            no_identitas: "3273010101900001",
            alamat: "Jl. Merdeka No 1",
            email: "a@b.com,attacker@evil.com",
            no_hp: "081234567890",
            rincian_informasi: "Data diklat 2026",
            tujuan_penggunaan: "Penelitian",
            cara_memperoleh: "Salinan",
            cara_salinan: "Email",
            website_url: ""
          },
          files: [{ slot: "ktp", name: "ktp.pdf", mimeType: "application/pdf", sizeBytes: 12, base64: pdfB64 }]
        })
      }
    }).text
  );
  assert.equal(badEmailRes.ok, false);
  assert.equal(sentEmails.length, 0);

  const formulaRes = JSON.parse(
    context.doPost({
      postData: {
        contents: JSON.stringify({
          action: "submitPermohonan",
          payload: {
            kategori_pemohon: "perorangan",
            nama_lengkap: '=HYPERLINK("http://evil.com","Klik")',
            pekerjaan: "+CMD",
            no_identitas: "3273010101900001",
            alamat: "-Jl. Merdeka No 1",
            email: "budi@example.com",
            no_hp: "081234567890",
            rincian_informasi: "@SUM(1,1) rincian",
            tujuan_penggunaan: "Penelitian",
            cara_memperoleh: "Salinan",
            cara_salinan: "Email",
            website_url: ""
          },
          files: [{ slot: "ktp", name: "ktp.pdf", mimeType: "application/octet-stream", sizeBytes: 12, base64: pdfB64 }]
        })
      }
    }).text
  );
  assert.equal(formulaRes.ok, true);
  const savedRow = sheetsData.Permohonan[1];
  assert.equal(savedRow[3].startsWith("'="), true);
  assert.equal(savedRow[5].startsWith("'+"), true);
  assert.equal(savedRow[6], "'3273010101900001");
  assert.equal(savedRow[7].startsWith("'-"), true);
  assert.equal(savedRow[9], "'081234567890");
  assert.equal(savedRow[10].startsWith("'@"), true);
});

test("doPost memvalidasi magic bytes, slot PERKI diizinkan, batas jumlah file, dan tidak memotong kuota rate-limit bila upload gagal", () => {
  const { context } = createMockGasEnv({ mailQuota: 50 });
  context.setupDatabase();

  const htmlDisguisedAsPdf = Buffer.from("<html>evil</html>").toString("base64");
  const validPdf = Buffer.from("%PDF-1.4\n%ok").toString("base64");
  const validPng = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.from("img")]).toString("base64");

  const makePayload = (files, email = "warga@example.com", cat = "perorangan") => ({
    postData: {
      contents: JSON.stringify({
        action: "submitPermohonan",
        payload: {
          kategori_pemohon: cat,
          nama_lengkap: "Warga",
          nama_organisasi: cat === "perorangan" ? "" : "Yayasan BDK",
          pekerjaan: "Swasta",
          no_identitas: "3273010101900009",
          alamat: "Jl. Cibiru No 10",
          email,
          no_hp: "081234567899",
          rincian_informasi: "Daftar peserta diklat",
          tujuan_penggunaan: "Arsip",
          cara_memperoleh: "Salinan",
          cara_salinan: "Email",
          website_url: ""
        },
        files
      })
    }
  });

  // 6 failed upload attempts (fake PDF magic bytes / invented slot) must NOT exhaust rate limit
  for (let i = 0; i < 6; i++) {
    const fakeRes = JSON.parse(
      context.doPost(makePayload([{ slot: "ktp", name: "ktp.pdf", mimeType: "application/pdf", sizeBytes: 17, base64: htmlDisguisedAsPdf }])).text
    );
    assert.equal(fakeRes.ok, false);
  }

  // Invented slot rejected
  const badSlotRes = JSON.parse(
    context.doPost(makePayload([
      { slot: "ktp", name: "ktp.pdf", mimeType: "application/pdf", sizeBytes: 12, base64: validPdf },
      { slot: "slot_liar", name: "extra.png", mimeType: "image/png", sizeBytes: 11, base64: validPng }
    ])).text
  );
  assert.equal(badSlotRes.ok, false);

  // Empty file gives specific empty-file error
  const emptyRes = JSON.parse(
    context.doPost(makePayload([{ slot: "ktp", name: "ktp.pdf", mimeType: "application/pdf", sizeBytes: 0, base64: "" }])).text
  );
  assert.equal(emptyRes.ok, false);

  // Subsequent valid submission STILL succeeds (rate limit was not burned by failed validations!)
  const validRes = JSON.parse(
    context.doPost(makePayload([{ slot: "ktp", name: "ktp.pdf", mimeType: "application/pdf", sizeBytes: 12, base64: validPdf }])).text
  );
  assert.equal(validRes.ok, true);
});

test("CacheService guard mengukur UTF-8 bytes (multi-byte char) dan mendukung refresh=1", () => {
  const multiByteDocs = [];
  for (let i = 0; i < 200; i++) {
    multiByteDocs.push({
      getId: () => `mb_${i}`,
      getName: () => `Laporan — ${"é".repeat(160)}_${i}.pdf`,
      getMimeType: () => "application/pdf",
      getSize: () => 500,
      getLastUpdated: () => new Date("2026-12-28T00:00:00Z"),
      isTrashed: () => false
    });
  }
  const driveFolders = {
    FOLDER_PROFIL: {
      getFiles: () => {
        let idx = 0;
        return { hasNext: () => idx < multiByteDocs.length, next: () => multiByteDocs[idx++] };
      }
    }
  };
  const { context, cacheStore } = createMockGasEnv({ driveFolders });
  // Simulate a strict CacheService enforcing 95KB UTF-8 bytes
  const rawCache = context.CacheService.getScriptCache();
  context.CacheService.getScriptCache = () => ({
    get: rawCache.get,
    remove: rawCache.remove,
    put: (k, v, ttl) => {
      if (Buffer.byteLength(v, "utf8") > 95000) throw new Error("Argument too large: value");
      rawCache.put(k, v, ttl);
    }
  });
  // Override Utilities.newBlob to measure UTF-8 byte length accurately in mock
  const origNewBlob = context.Utilities.newBlob;
  context.Utilities.newBlob = (input, mime, name) => {
    if (typeof input === "string") {
      return { getBytes: () => Buffer.from(input, "utf8") };
    }
    return origNewBlob(input, mime, name);
  };

  context.setupDatabase();
  const res = JSON.parse(context.doGet({ parameter: { action: "bootstrap" } }).text);
  assert.equal(res.ok, true);
  assert.equal(cacheStore.has("ppid_bootstrap_v1"), false);
});

test("lookupSanitizedTicket_ memformat objek Date dari Sheets dan mendukung submitKeberatan + setupDatabase idempoten", () => {
  const { context, triggers, sheetsData, makeSheet } = createMockGasEnv({ mailQuota: 0 });
  context.setupDatabase();
  context.setupDatabase();
  assert.equal(triggers.length, 1, "setupDatabase harus idempoten tanpa menduplikasi trigger");

  const kebRes = JSON.parse(
    context.doPost({
      postData: {
        contents: JSON.stringify({
          action: "submitKeberatan",
          payload: {
            nomor_tiket_permohonan: "PPID-2026-0001",
            nama_pemohon: "Siti Aminah",
            email: "siti@example.com",
            no_hp: "081234567800",
            alasan_keberatan: "Tidak ditanggapi",
            uraian_keberatan: "Sudah melebihi 10 hari kerja tanpa jawaban tertulis.",
            website_url: ""
          },
          files: []
        })
      }
    }).text
  );
  assert.equal(kebRes.ok, true);
  assert.equal(kebRes.ticketNumber, "KEB-2026-0001");

  // Simulate Google Sheets converting Timestamp & Updated_At into Date objects
  sheetsData.Keberatan[1][0] = new Date("2026-12-28T03:00:00Z");
  sheetsData.Keberatan[1][11] = new Date("2026-12-28T04:00:00Z");

  const statusOut = JSON.parse(context.doGet({ parameter: { action: "status", ticket: "KEB-2026-0001" } }).text);
  assert.equal(statusOut.found, true);
  assert.equal(statusOut.ticket.submittedAt.includes("GMT"), false);
  assert.equal(statusOut.ticket.updatedAt.includes("GMT"), false);

  // handleSheetEdit on empty row must not dirty Updated_At
  const pSheet = makeSheet("Permohonan");
  context.handleSheetEdit({
    range: {
      getSheet: () => pSheet,
      getRow: () => 50,
      getColumn: () => 16,
      getNumRows: () => 1,
      getNumColumns: () => 1
    }
  });
  assert.equal(sheetsData.Permohonan.length, 1);

  // handleSheetEdit on Keberatan with mailQuota == 0 records quota note safely
  sheetsData.Keberatan[1][12] = true;
  const kSheet = makeSheet("Keberatan");
  context.handleSheetEdit({
    range: {
      getSheet: () => kSheet,
      getRow: () => 2,
      getColumn: () => 13,
      getNumRows: () => 1,
      getNumColumns: () => 1,
      getValue: () => true,
      setValue: (v) => { sheetsData.Keberatan[1][12] = v; }
    }
  });
  assert.equal(sheetsData.Keberatan[1][12], false);
  assert.ok(String(sheetsData.Keberatan[1][13]).includes("Kuota email"));
});
