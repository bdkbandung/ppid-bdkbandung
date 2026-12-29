import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const config = require("../frontend/config.js");

test("PPID_CONFIG memiliki 7 folder publik dan konfigurasi PERKI lengkap", () => {
  assert.equal(config.FOLDERS.length, 7);
  assert.deepEqual(
    config.FOLDERS.map((f) => f.key),
    ["profil", "dip", "berkala", "sertaMerta", "setiapSaat", "standar", "laporan"]
  );
  assert.equal(config.LIMITS.maxFileSizeBytes, 2 * 1024 * 1024);
  assert.deepEqual(Object.keys(config.PERKI_CATEGORIES), ["perorangan", "kelompok", "badan_hukum"]);
  assert.ok(config.ADMIN_EMAIL_PLACEHOLDER.includes("bdkbdg82@gmail.com"));
  assert.equal(config.LINKS.mainSite, "https://bdkbandung.kemenag.go.id/");
});

test("PPID_CONFIG memuat kelengkapan PRD v2: Leadership/LHKPN, 4 Prosedur Standar, FAQ, Chips Hero, Status Flows, dan Tautan Resmi", () => {
  assert.equal(config.LINKS.lapor, "https://www.lapor.go.id/");
  assert.equal(config.LINKS.komisiInformasi, "https://komisiinformasi.go.id/");
  assert.ok(config.LEADERSHIP && typeof config.LEADERSHIP.headName === "string");
  assert.equal(typeof config.HERO_BG_IMAGE_URL, "string");
  assert.ok(Array.isArray(config.HERO_SEARCH_CHIPS) && config.HERO_SEARCH_CHIPS.length >= 4);
  assert.equal(config.SERVICE_PROCEDURES.length, 4);
  assert.ok(Array.isArray(config.FAQ_ITEMS) && config.FAQ_ITEMS.length >= 5);
  assert.deepEqual(config.STATUS_FLOWS.permohonan, [
    "Diterima", "Verifikasi", "Perlu Perbaikan", "Diproses", "Perlu Perpanjangan", "Selesai", "Ditolak"
  ]);
  assert.deepEqual(config.STATUS_FLOWS.keberatan, [
    "Diterima", "Diteruskan ke Atasan PPID", "Diproses", "Selesai", "Ditolak"
  ]);
  assert.deepEqual(config.FEEDBACK_MATCH_OPTIONS, ["Ya", "Sebagian", "Tidak"]);
  assert.equal(JSON.stringify(config).includes("\u2014"), false, "R-02: tidak boleh ada em dash di config.js");
});
