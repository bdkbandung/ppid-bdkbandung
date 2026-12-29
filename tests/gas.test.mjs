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
  if (options.feedbackRows) {
    sheetsData.Feedback = [...options.feedbackRows];
  }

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
    const sharingCalls = [];
    return {
      getId: () => id,
      getName: () => id,
      isTrashed: () => false,
      getUrl: () => `https://drive.google.com/drive/folders/${id}`,
      setSharing: (access, perm) => {
        sharingCalls.push({ access, perm });
      },
      getFiles: () => {
        let idx = 0;
        return {
          hasNext: () => idx < files.length,
          next: () => files[idx++]
        };
      },
      getFilesByName: (name) => {
        const matches = createdFiles.filter((f) => f.name === name);
        let idx = 0;
        return {
          hasNext: () => idx < matches.length,
          next: () => matches[idx++]
        };
      },
      getFoldersByName: (name) => {
        const matches = subFolders.filter((sf) => sf._folderName === name);
        let idx = 0;
        return {
          hasNext: () => idx < matches.length,
          next: () => matches[idx++]
        };
      },
      createFolder: (name) => {
        const sub = makeFolder(`${id}_${name}`);
        sub._folderName = name;
        subFolders.push(sub);
        return sub;
      },
      createFile: (blob) => {
        const f = { name: blob.name, mimeType: blob.mimeType, bytes: blob.bytes, isTrashed: () => false, getId: () => `file_${blob.name}` };
        createdFiles.push(f);
        return { getId: () => `file_${blob.name}`, getUrl: () => `https://drive.google.com/file/d/file_${blob.name}/view` };
      },
      _subFolders: subFolders,
      _createdFiles: createdFiles,
      _sharingCalls: sharingCalls
    };
  }

  const mockDriveFolders = options.driveFolders || {};
  const mockDriveFiles = options.driveFiles || {};
  const createdSpreadsheets = [];
  const rootFoldersMap = {};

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
      Access: { ANYONE_WITH_LINK: "ANYONE_WITH_LINK", PRIVATE: "PRIVATE" },
      Permission: { VIEW: "VIEW", EDIT: "EDIT" },
      getFolderById: (id) => {
        if (mockDriveFolders[id]) return mockDriveFolders[id];
        if (!rootFoldersMap[id]) rootFoldersMap[id] = makeFolder(id, []);
        return rootFoldersMap[id];
      },
      getFileById: (id) => {
        if (mockDriveFiles[id]) return mockDriveFiles[id];
        return {
          getId: () => id,
          getName: () => `${id}.pdf`,
          getSize: () => 1024,
          getMimeType: () => "application/pdf",
          getBlob: () => ({ name: `${id}.pdf`, mimeType: "application/pdf", bytes: Buffer.from("%PDF-1.4") }),
          moveTo: () => {}
        };
      }
    },
    SpreadsheetApp: {
      openById: () => mockSs,
      create: (title) => {
        const newId = `SS_${title}`;
        createdSpreadsheets.push({ id: newId, title });
        return { getId: () => newId, getUrl: () => `https://docs.google.com/spreadsheets/d/${newId}/edit` };
      },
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
    },
    UrlFetchApp: {
      fetch: (url, opts) => {
        if (typeof options.urlFetchImpl === "function") {
          return options.urlFetchImpl(url, opts);
        }
        return {
          getResponseCode: () => 200,
          getContentText: () => options.mockNewsHtml || ""
        };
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
  assert.ok(manifest.oauthScopes.includes("https://www.googleapis.com/auth/script.external_request"));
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

test("listDriveFolderFiles_ menyertakan previewUrl untuk PDF dan export PDF untuk Google Docs native", () => {
  const mixedFiles = [
    {
      getId: () => "pdf_01",
      getName: () => "01_SOP_PPID.pdf",
      getMimeType: () => "application/pdf",
      getSize: () => 54000,
      getLastUpdated: () => new Date("2026-12-28T01:00:00Z"),
      isTrashed: () => false
    },
    {
      getId: () => "gdoc_02",
      getName: () => "Alur Layanan",
      getMimeType: () => "application/vnd.google-apps.document",
      getSize: () => 0,
      getLastUpdated: () => new Date("2026-12-29T01:00:00Z"),
      isTrashed: () => false
    }
  ];
  const driveFolders = {
    FOLDER_PROFIL: {
      getFiles: () => {
        let i = 0;
        return { hasNext: () => i < mixedFiles.length, next: () => mixedFiles[i++] };
      }
    }
  };
  const { context } = createMockGasEnv({ driveFolders });
  context.setupDatabase();

  const res = JSON.parse(context.doGet({ parameter: { action: "bootstrap" } }).text);
  assert.equal(res.ok, true);
  assert.equal(res.stats.totalDocuments, 2);
  const gdoc = res.folders.profil.find((f) => f.id === "gdoc_02");
  const pdf = res.folders.profil.find((f) => f.id === "pdf_01");
  assert.equal(pdf.previewUrl, "https://drive.google.com/file/d/pdf_01/preview");
  assert.equal(gdoc.previewUrl, "https://docs.google.com/document/d/gdoc_02/preview");
  assert.equal(gdoc.downloadUrl, "https://docs.google.com/document/d/gdoc_02/export?format=pdf");
});

test("doPost submitFeedback memvalidasi status Selesai/Ditolak, kecocokan email, anti-duplikat, dan memperbarui statistik audit ZI", () => {
  const { context, sheetsData } = createMockGasEnv({ mailQuota: 50 });
  context.setupDatabase();

  // Seed 2 Permohonan rows: 1 Diproses, 1 Selesai, plus 1 Keberatan Selesai
  const pRow1 = new Array(21).fill("");
  pRow1[0] = "2026-12-28 08:00:00"; pRow1[1] = "PPID-2026-0001"; pRow1[3] = "Ani"; pRow1[8] = "ani@example.com"; pRow1[15] = "Diproses"; pRow1[20] = "https://drive.google.com/file/d/secret_file/view";
  const pRow2 = new Array(21).fill("");
  pRow2[0] = "2026-12-28 09:00:00"; pRow2[1] = "PPID-2026-0002"; pRow2[3] = "Budi"; pRow2[8] = "budi@example.com"; pRow2[15] = "Selesai"; pRow2[20] = "https://drive.google.com/file/d/secret_ans/view";
  sheetsData.Permohonan.push(pRow1, pRow2);

  const kRow1 = new Array(15).fill("");
  kRow1[0] = "2026-12-28 10:00:00"; kRow1[1] = "KEB-2026-0001"; kRow1[3] = "Citra"; kRow1[4] = "citra@example.com"; kRow1[9] = "Ditolak";
  sheetsData.Keberatan.push(kRow1);

  // Status check must NEVER leak Link_Jawaban_Resmi and must expose canSubmitFeedback accurately
  const st1 = JSON.parse(context.doGet({ parameter: { action: "status", ticket: "PPID-2026-0001" } }).text);
  assert.equal(st1.ticket.canSubmitFeedback, false);
  assert.equal(JSON.stringify(st1).includes("secret_file"), false);

  const st2 = JSON.parse(context.doGet({ parameter: { action: "status", ticket: "PPID-2026-0002" } }).text);
  assert.equal(st2.ticket.canSubmitFeedback, true);
  assert.equal(st2.ticket.feedbackSubmitted, false);
  assert.equal(st2.ticket.canFileObjection, true);
  assert.equal(JSON.stringify(st2).includes("secret_ans"), false);

  const postFb = (payload) => JSON.parse(context.doPost({ postData: { contents: JSON.stringify({ action: "submitFeedback", payload }) } }).text);

  // 1. Reject ticket not yet Selesai/Ditolak
  const notReady = postFb({ nomor_tiket: "PPID-2026-0001", email: "ani@example.com", skor_keseluruhan: 5, skor_kecepatan: 5, skor_kemudahan: 5, informasi_sesuai: "Ya", saran_masukan: "" });
  assert.equal(notReady.ok, false);

  // 2. Reject mismatched email without leaking real email
  const wrongEmail = postFb({ nomor_tiket: "PPID-2026-0002", email: "penebak@example.com", skor_keseluruhan: 5, skor_kecepatan: 5, skor_kemudahan: 5, informasi_sesuai: "Ya", saran_masukan: "" });
  assert.equal(wrongEmail.ok, false);
  assert.equal(wrongEmail.error.includes("budi@example.com"), false);

  // 3. Valid feedback for PPID-2026-0002 (case-insensitive email)
  const okFb1 = postFb({ nomor_tiket: "ppid-2026-0002", email: "BUDI@example.com", skor_keseluruhan: 5, skor_kecepatan: 4, skor_kemudahan: 5, informasi_sesuai: "Ya", saran_masukan: "Sangat jelas" });
  assert.equal(okFb1.ok, true);

  // 4. Reject duplicate feedback for same ticket
  const dupFb = postFb({ nomor_tiket: "PPID-2026-0002", email: "budi@example.com", skor_keseluruhan: 3, skor_kecepatan: 3, skor_kemudahan: 3, informasi_sesuai: "Tidak", saran_masukan: "" });
  assert.equal(dupFb.ok, false);

  // 5. Valid feedback for Keberatan Ditolak ("Sebagian" must NOT inflate strict Ya percentage)
  const okFb2 = postFb({ nomor_tiket: "KEB-2026-0001", email: "citra@example.com", skor_keseluruhan: 3, skor_kecepatan: 2, skor_kemudahan: 3, informasi_sesuai: "Sebagian", saran_masukan: "=SUM(A1)" });
  assert.equal(okFb2.ok, true);
  assert.equal(String(sheetsData.Feedback[2][8]).startsWith("'"), true, "Saran formula injection harus dinetralkan");

  // 6. Status now reflects feedbackSubmitted === true & canSubmitFeedback === false
  const st2After = JSON.parse(context.doGet({ parameter: { action: "status", ticket: "PPID-2026-0002" } }).text);
  assert.equal(st2After.ticket.canSubmitFeedback, false);
  assert.equal(st2After.ticket.feedbackSubmitted, true);

  // 7. Bootstrap stats aggregate accurately: avg overall=(5+3)/2=4, speed=(4+2)/2=3, ease=(5+3)/2=4, matchPct=1/2=50
  const boot = JSON.parse(context.doGet({ parameter: { action: "bootstrap", refresh: "1" } }).text);
  assert.equal(boot.stats.feedbackCount, 2);
  assert.equal(boot.stats.feedbackAvgScore, 4);
  assert.equal(boot.stats.feedbackAvgSpeed, 3);
  assert.equal(boot.stats.feedbackAvgEase, 4);
  assert.equal(boot.stats.feedbackMatchPct, 50);
});

test("handleSheetEdit melampirkan PDF Drive Private (<= 15 MB) ke email saat Selesai, mendukung Perlu Perbaikan, dan menolak file > 15 MB tanpa ubah izin", () => {
  const driveFiles = {
    ans_ok_123: {
      getId: () => "ans_ok_123",
      getName: () => "Jawaban_Resmi_PPID.pdf",
      getSize: () => 2 * 1024 * 1024,
      getMimeType: () => "application/pdf",
      getBlob: () => ({ name: "Jawaban_Resmi_PPID.pdf", mimeType: "application/pdf" })
    },
    ans_huge_999: {
      getId: () => "ans_huge_999",
      getName: () => "Lampiran_Besar.pdf",
      getSize: () => 20 * 1024 * 1024,
      getMimeType: () => "application/pdf",
      getBlob: () => ({ name: "Lampiran_Besar.pdf", mimeType: "application/pdf" })
    }
  };
  const { context, sentEmails, sheetsData, makeSheet } = createMockGasEnv({ mailQuota: 50, driveFiles });
  context.setupDatabase();
  context.GAS_CONFIG.PORTAL_PUBLIC_URL = "https://bdkbandung.github.io/ppid-bdkbandung";

  const row = new Array(21).fill("");
  row[0] = "2026-12-28 09:00:00";
  row[1] = "PPID-2026-0010";
  row[3] = "Dina";
  row[8] = "dina@kemenag.go.id";
  row[15] = "Perlu Perbaikan";
  row[16] = "Foto KTP kurang terbaca, mohon kirim ulang.";
  row[18] = true;
  sheetsData.Permohonan.push(row);

  const sheet = makeSheet("Permohonan");
  const triggerSend = (r) => context.handleSheetEdit({
    range: {
      getSheet: () => sheet,
      getRow: () => r,
      getColumn: () => 19,
      getNumRows: () => 1,
      getNumColumns: () => 1,
      getValue: () => true,
      setValue: (v) => { sheetsData.Permohonan[r - 1][18] = v; }
    }
  });

  // 1. Perlu Perbaikan email includes repair instruction
  triggerSend(2);
  assert.equal(sentEmails.length, 1);
  assert.ok(sentEmails[0].body.includes("Perlu Perbaikan"));
  assert.ok(sentEmails[0].body.includes("bdkbdg82@gmail.com"));

  // 2. Selesai with Drive Private file <= 15 MB -> attaches PDF blob directly & includes feedback/keberatan links
  sheetsData.Permohonan[1][15] = "Selesai";
  sheetsData.Permohonan[1][16] = "Dokumen terlampir.";
  sheetsData.Permohonan[1][20] = "https://drive.google.com/file/d/ans_ok_123/view";
  sheetsData.Permohonan[1][18] = true;
  triggerSend(2);
  assert.equal(sentEmails.length, 2);
  assert.equal(Array.isArray(sentEmails[1].attachments) && sentEmails[1].attachments.length, 1);
  assert.equal(sentEmails[1].attachments[0].name, "Jawaban_Resmi_PPID.pdf");
  assert.ok(sentEmails[1].body.includes("#permohonan/feedback?tiket=PPID-2026-0010"));
  assert.ok(sentEmails[1].body.includes("#permohonan/keberatan?tiket=PPID-2026-0010"));

  // 3. Selesai with Drive Private file > 15 MB -> aborts email send safely with warning in Notifikasi_Terakhir
  sheetsData.Permohonan[1][20] = "https://drive.google.com/file/d/ans_huge_999/view";
  sheetsData.Permohonan[1][18] = true;
  triggerSend(2);
  assert.equal(sentEmails.length, 2, "Email tidak boleh terkirim jika lampiran > 15 MB");
  assert.equal(sheetsData.Permohonan[1][18], false);
  assert.ok(String(sheetsData.Permohonan[1][19]).includes("15 MB"));
});

test("setupDatabase meng-upgrade sheet skema lama (20 kolom Permohonan / 14 kolom Keberatan) secara idempoten tanpa kehilangan data", () => {
  const legacyPermohonan = [
    ["Timestamp", "Nomor_Tiket", "Kategori_Pemohon", "Nama_Lengkap", "Nama_Organisasi", "Pekerjaan", "No_Identitas", "Alamat", "Email", "No_HP", "Rincian_Informasi", "Tujuan_Penggunaan", "Cara_Memperoleh", "Cara_Salinan", "Link_Folder_Lampiran", "Status", "Keterangan_Status", "Updated_At", "Kirim_Email_Status", "Notifikasi_Terakhir"],
    ["2026-12-28 08:00:00", "PPID-2026-0001", "perorangan", "Lama", "", "Guru", "'327301", "Bandung", "lama@example.com", "'0812345678", "Info", "Tujuan", "Salinan", "Email", "", "Diterima", "OK", "2026-12-28 08:00:00", false, ""]
  ];
  const legacyKeberatan = [
    ["Timestamp", "Nomor_Tiket_Keberatan", "Nomor_Tiket_Permohonan", "Nama_Pemohon", "Email", "No_HP", "Alasan_Keberatan", "Uraian_Keberatan", "Link_Lampiran", "Status", "Keterangan_Status", "Updated_At", "Kirim_Email_Status", "Notifikasi_Terakhir"]
  ];
  const { context, sheetsData } = createMockGasEnv({ permohonanRows: legacyPermohonan, keberatanRows: legacyKeberatan });
  context.setupDatabase();

  assert.equal(sheetsData.Permohonan[0][20], "Link_Jawaban_Resmi");
  assert.equal(sheetsData.Permohonan[1][1], "PPID-2026-0001", "Data baris lama wajib utuh");
  assert.equal(sheetsData.Keberatan[0][14], "Link_Tanggapan_Resmi");
  assert.ok(Array.isArray(sheetsData.Feedback) && sheetsData.Feedback[0][0] === "Timestamp");
});

test("setupWorkspaceFolders membuat struktur 2 jalur Drive dan Spreadsheet di bawah ROOT_FOLDER_ID 197if6zg0AQswY7bZEhXQVUgYtA94Vs5p", () => {
  const { context } = createMockGasEnv();
  assert.equal(context.GAS_CONFIG.ROOT_FOLDER_ID, "197if6zg0AQswY7bZEhXQVUgYtA94Vs5p");
  const out = context.setupWorkspaceFolders();
  assert.equal(out.rootFolderId, "197if6zg0AQswY7bZEhXQVUgYtA94Vs5p");
  assert.equal(Object.keys(out.publicFolders).length, 7);
  assert.ok(out.privateFolders.lampiranPermohonan);
  assert.ok(out.privateFolders.lampiranKeberatan);
  assert.ok(out.privateFolders.jawabanPrivate);
  assert.ok(out.spreadsheetId);
});

test("Fix #2: setupWorkspaceFolders menyetel Anyone with link = VIEW pada PPID_BDK_Bandung_Publik dan mengabaikan folder/file di Trash", () => {
  const { context } = createMockGasEnv();
  const root = context.DriveApp.getFolderById(context.GAS_CONFIG.ROOT_FOLDER_ID);
  const trashedPub = root.createFolder("PPID_BDK_Bandung_Publik");
  trashedPub.isTrashed = () => true;

  const out = context.setupWorkspaceFolders();
  const activePub = root._subFolders.find((sf) => sf._folderName === "PPID_BDK_Bandung_Publik" && !sf.isTrashed());
  assert.ok(activePub, "Harus membuat folder Publik baru jika yang lama berada di Trash");
  assert.equal(out.publicRootId, activePub.getId());
  assert.equal(activePub._sharingCalls.length, 1, "Harus memanggil setSharing pada folder Publik");
  assert.equal(activePub._sharingCalls[0].access, "ANYONE_WITH_LINK");
  assert.equal(activePub._sharingCalls[0].perm, "VIEW");
});

test("Fix #3: operasi baca/tulis Sheets menghormati nama header walau urutan kolom diubah (sesuai PRD col 18/12)", () => {
  // Reordered Permohonan headers: Link_Jawaban_Resmi at col 18 (PRD order) and Nomor_Tiket at col 1
  const reorderedPermohonan = [[
    "Nomor_Tiket", "Timestamp", "Kategori_Pemohon", "Nama_Lengkap", "Nama_Organisasi",
    "Pekerjaan", "No_Identitas", "Alamat", "Email", "No_HP",
    "Rincian_Informasi", "Tujuan_Penggunaan", "Cara_Memperoleh", "Cara_Salinan", "Link_Folder_Lampiran",
    "Status", "Keterangan_Status", "Link_Jawaban_Resmi", "Updated_At", "Kirim_Email_Status", "Notifikasi_Terakhir"
  ]];
  const { context, sheetsData } = createMockGasEnv({ mailQuota: 50, permohonanRows: reorderedPermohonan });
  const pdfB64 = Buffer.from("%PDF-1.4\n%ok").toString("base64");
  const res = JSON.parse(context.doPost({
    postData: {
      contents: JSON.stringify({
        action: "submitPermohonan",
        payload: {
          kategori_pemohon: "perorangan",
          nama_lengkap: "Sari",
          pekerjaan: "ASN",
          no_identitas: "3273010101900011",
          alamat: "Jl. Soekarno Hatta",
          email: "sari@example.com",
          no_hp: "081234567891",
          rincian_informasi: "Laporan",
          tujuan_penggunaan: "Arsip",
          cara_memperoleh: "Salinan",
          cara_salinan: "Email",
          website_url: ""
        },
        files: [{ slot: "ktp", name: "ktp.pdf", mimeType: "application/pdf", sizeBytes: 12, base64: pdfB64 }]
      })
    }
  }).text);

  assert.equal(res.ok, true);
  assert.equal(sheetsData.Permohonan[1][0], "PPID-2026-0001", "Nomor_Tiket harus ditulis di kolom 1 sesuai header");
  assert.equal(sheetsData.Permohonan[1][17], "", "Link_Jawaban_Resmi (col 18) tetap kosong, tidak tertimpa Updated_At");
  assert.equal(sheetsData.Permohonan[1][18], res.submittedAt, "Updated_At harus ditulis di kolom 19 sesuai header");

  const st = JSON.parse(context.doGet({ parameter: { action: "status", ticket: "PPID-2026-0001" } }).text);
  assert.equal(st.found, true);
  assert.equal(st.ticket.submittedAt, res.submittedAt, "Timestamp harus dibaca dari kolom Timestamp, bukan hardcode col 0");
});

test("Fix #4: processNotificationRow_ menolak URL folder Drive, mengecek ukuran blob native Docs > 15 MB, dan mencatat pesan error MailApp asli", () => {
  const hugeNativeBytes = new Array(16 * 1024 * 1024);
  const driveFiles = {
    native_huge: {
      getId: () => "native_huge",
      getName: () => "Dokumen_Native_Besar",
      getSize: () => 0,
      getMimeType: () => "application/vnd.google-apps.document",
      getAs: () => ({ name: "Dokumen_Native_Besar.pdf", getBytes: () => ({ length: hugeNativeBytes.length }) }),
      getBlob: () => ({ name: "Dokumen_Native_Besar.pdf", getBytes: () => ({ length: hugeNativeBytes.length }) })
    },
    ok_file: {
      getId: () => "ok_file",
      getName: () => "Jawaban.pdf",
      getSize: () => 1024,
      getMimeType: () => "application/pdf",
      getBlob: () => ({ name: "Jawaban.pdf", getBytes: () => ({ length: 1024 }) })
    }
  };
  const { context, sentEmails, sheetsData, makeSheet } = createMockGasEnv({ mailQuota: 50, driveFiles });
  context.setupDatabase();

  const row = new Array(21).fill("");
  row[0] = "2026-12-28 09:00:00"; row[1] = "PPID-2026-0020"; row[3] = "Eko"; row[8] = "eko@example.com";
  row[15] = "Selesai"; row[16] = "Terlampir."; row[18] = true;
  sheetsData.Permohonan.push(row);
  const sheet = makeSheet("Permohonan");
  const trigger = () => context.handleSheetEdit({
    range: {
      getSheet: () => sheet, getRow: () => 2, getColumn: () => 19,
      getNumRows: () => 1, getNumColumns: () => 1,
      getValue: () => true, setValue: (v) => { sheetsData.Permohonan[1][18] = v; }
    }
  });

  // 4a. Folder URL must be rejected without sending restricted folder link
  sheetsData.Permohonan[1][20] = "https://drive.google.com/drive/folders/197if6zg0AQswY7bZEhXQVUgYtA94Vs5p";
  sheetsData.Permohonan[1][18] = true;
  trigger();
  assert.equal(sentEmails.length, 0, "Tidak boleh mengirim URL folder Drive privat ke pemohon");
  assert.ok(String(sheetsData.Permohonan[1][19]).toLowerCase().includes("folder"));

  // 4b. Native Google Doc with getSize() === 0 but blob > 15 MB must be rejected
  sheetsData.Permohonan[1][20] = "https://docs.google.com/document/d/native_huge/edit";
  sheetsData.Permohonan[1][18] = true;
  trigger();
  assert.equal(sentEmails.length, 0, "File native Docs > 15 MB wajib ditolak via blob size");
  assert.ok(String(sheetsData.Permohonan[1][19]).includes("15 MB"));

  // 4c. Real MailApp exception reports actual reason, NOT misleading quota error
  context.MailApp.sendEmail = () => { throw new Error("Invalid attachment MIME"); };
  sheetsData.Permohonan[1][20] = "https://drive.google.com/file/d/ok_file/view";
  sheetsData.Permohonan[1][18] = true;
  trigger();
  assert.ok(String(sheetsData.Permohonan[1][19]).includes("Invalid attachment MIME"));
  assert.equal(String(sheetsData.Permohonan[1][19]).includes("Kuota email harian habis"), false);
});

test("CMS Sheets (Pengaturan_Portal & Pejabat_PPID) dan Berita BDK Bandung (UrlFetchApp) berjalan idempoten dan bebas hardcode", () => {
  const sampleBdkHtml = `
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      <div class="bg-white rounded-3xl">
        <a href="/berita/menuju-usia-ke-81-kemenag-x1oc3" class="block flex-1">
          <div class="relative w-full h-56 overflow-hidden">
            <img src="/storage/berita/01M9Y7GFWCRNW3FJAGYRKW8S3T.png" alt="Menuju Usia ke-81" class="w-full h-full">
            <div class="absolute top-4 left-4"><span class="px-3">Umum</span></div>
          </div>
          <div class="p-6">
            <span class="block"><i class="far fa-clock mr-1"></i> 16 Des 2026</span>
            <h2 class="text-[19px]">Menuju Usia ke-81, Kemenag &amp; Pelayanan Nyata</h2>
            <p class="text-gray-600">Ringkasan berita resmi BDK Bandung untuk publik.</p>
          </div>
        </a>
      </div>
      <div class="bg-white rounded-3xl">
        <a href="/berita/kegiatan-diklat-bdk-x2abc" class="block flex-1">
          <div class="relative w-full h-56 overflow-hidden">
            <img src="/storage/berita/foto2.jpg" alt="Kegiatan Diklat" class="w-full h-full">
            <div class="absolute top-4 left-4"><span class="px-3">Berita</span></div>
          </div>
          <div class="p-6">
            <span class="block"><i class="far fa-clock mr-1"></i> 20 Des 2026</span>
            <h2 class="text-[19px]">Pelatihan Moderasi Beragama BDK Bandung</h2>
            <p class="text-gray-600">Peserta mengikuti diklat secara aktif di Bandung.</p>
          </div>
        </a>
      </div>
    </div>`;

  const { context, sheetsData, makeSheet } = createMockGasEnv({ mockNewsHtml: sampleBdkHtml });
  const ws = context.setupWorkspaceFolders();
  assert.ok(ws.publicAssetsFolderId, "setupWorkspaceFolders harus membuat 00_Aset_Gambar_Portal");

  context.setupDatabase();
  assert.ok(Array.isArray(sheetsData.Pengaturan_Portal) && sheetsData.Pengaturan_Portal.length > 5, "Tab Pengaturan_Portal harus ter-seed");
  assert.ok(Array.isArray(sheetsData.Pejabat_PPID) && sheetsData.Pejabat_PPID.length >= 4, "Tab Pejabat_PPID harus ter-seed 3 pejabat default");

  const heroRowIdx = sheetsData.Pengaturan_Portal.findIndex((r) => r[0] === "hero_bg_image");
  sheetsData.Pengaturan_Portal[heroRowIdx][2] = "https://drive.google.com/file/d/HERO_IMG_12345/view?usp=sharing";
  const headRowIdx = sheetsData.Pengaturan_Portal.findIndex((r) => r[0] === "nama_kepala_bdk");
  sheetsData.Pengaturan_Portal[headRowIdx][1] = "Dr. H. Ahmad Fauzi, M.Ag";
  sheetsData.Pengaturan_Portal[headRowIdx][2] = "https://drive.google.com/file/d/KEPALA_FOTO_99/view";

  sheetsData.Pejabat_PPID[1][2] = "Dr. H. Ahmad Fauzi, M.Ag";
  sheetsData.Pejabat_PPID[1][4] = "https://drive.google.com/file/d/ATASAN_FOTO_77/view";
  sheetsData.Pejabat_PPID[3][5] = false;

  // Running setupDatabase again must NOT overwrite staff edits!
  context.setupDatabase();
  assert.equal(sheetsData.Pengaturan_Portal[headRowIdx][1], "Dr. H. Ahmad Fauzi, M.Ag");

  // Seed 1 manual item in Berita_Portal so bootstrap returns Sheet-curated news without blocking on UrlFetchApp
  sheetsData.Berita_Portal.push([
    "29 Des 2026",
    "Berita",
    "Peluncuran Portal PPID BDK Bandung",
    "https://bdkbandung.kemenag.go.id/berita/portal-ppid",
    "https://drive.google.com/file/d/NEWS_IMG_1/view",
    "Portal PPID resmi meluncur.",
    true
  ]);

  const boot = JSON.parse(context.doGet({ parameter: { action: "bootstrap", refresh: "1" } }).text);
  assert.equal(boot.ok, true);
  assert.equal(boot.cms.settings.nama_kepala_bdk, "Dr. H. Ahmad Fauzi, M.Ag");
  assert.equal(boot.cms.images.hero_bg_image, "https://drive.google.com/thumbnail?id=HERO_IMG_12345&sz=w1600");
  assert.equal(boot.cms.images.nama_kepala_bdk, "https://drive.google.com/thumbnail?id=KEPALA_FOTO_99&sz=w1600");
  assert.equal(boot.cms.officials.length, 2, "Hanya pejabat dengan Aktif=TRUE yang dikembalikan");
  assert.equal(boot.cms.officials[0].photoUrl, "https://drive.google.com/thumbnail?id=ATASAN_FOTO_77&sz=w1600");
  assert.equal(boot.news.items.length, 1, "Bootstrap membaca berita dari tab Berita_Portal secara instan");
  assert.equal(boot.news.items[0].imageUrl, "https://drive.google.com/thumbnail?id=NEWS_IMG_1&sz=w1600");

  const newsRes = JSON.parse(context.doGet({ parameter: { action: "news", refresh: "1" } }).text);
  assert.equal(newsRes.ok, true);
  assert.equal(newsRes.items.length, 2, "action=news mem-parsing 2 berita BDK Bandung dari HTML");
  assert.equal(newsRes.items[0].title, "Menuju Usia ke-81, Kemenag & Pelayanan Nyata");
  assert.equal(newsRes.items[0].url, "https://bdkbandung.kemenag.go.id/berita/menuju-usia-ke-81-kemenag-x1oc3");
  assert.equal(newsRes.items[0].imageUrl, "https://bdkbandung.kemenag.go.id/storage/berita/01M9Y7GFWCRNW3FJAGYRKW8S3T.png");
  assert.equal(newsRes.items[0].date, "16 Des 2026");

  // Editing Pengaturan_Portal clears bootstrap cache automatically
  const cachedBoot = JSON.parse(context.doGet({ parameter: { action: "bootstrap" } }).text);
  assert.equal(cachedBoot.cached, true);
  const cmsSheet = makeSheet("Pengaturan_Portal");
  context.handleSheetEdit({
    range: { getSheet: () => cmsSheet, getRow: () => 2, getColumn: () => 2, getNumRows: () => 1, getNumColumns: () => 1 }
  });
  const freshBoot = JSON.parse(context.doGet({ parameter: { action: "bootstrap" } }).text);
  assert.equal(freshBoot.cached, false, "Edit tab Pengaturan_Portal wajib mengosongkan cache bootstrap");
});

test("Fix E2E: tiket baru ditulis tepat di baris kosong pertama (Baris 2), bukan di bawah baris checkbox FALSE kosong", () => {
  const { context, sheetsData } = createMockGasEnv({ mailQuota: 50 });
  context.setupDatabase();

  // Simulate Google Sheets pre-filled FALSE checkboxes on empty rows 2..6 (like S2:S602 in production)
  for (let r = 0; r < 5; r++) {
    const ghostRow = new Array(21).fill("");
    ghostRow[18] = false;
    sheetsData.Permohonan.push(ghostRow);
  }

  const pdfB64 = Buffer.from("%PDF-1.4\n%ok").toString("base64");
  const res = JSON.parse(context.doPost({
    postData: {
      contents: JSON.stringify({
        action: "submitPermohonan",
        payload: {
          kategori_pemohon: "perorangan",
          nama_lengkap: "Row Dua",
          pekerjaan: "ASN",
          no_identitas: "3273010101900055",
          alamat: "Jl. Bandung",
          email: "rowdua@example.com",
          no_hp: "081234567890",
          rincian_informasi: "Tes posisi baris",
          tujuan_penggunaan: "Uji",
          cara_memperoleh: "Salinan",
          cara_salinan: "Email",
          website_url: ""
        },
        files: [{ slot: "ktp", name: "ktp.pdf", mimeType: "application/pdf", sizeBytes: 12, base64: pdfB64 }]
      })
    }
  }).text);

  assert.equal(res.ok, true);
  assert.equal(sheetsData.Permohonan[1][1], "PPID-2026-0001", "Tiket pertama wajib tertulis di baris ke-2 (indeks 1), bukan baris 7+");
});
