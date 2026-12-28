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
