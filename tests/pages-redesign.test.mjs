import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const config = require("../frontend/config.js");
const utils = require("../frontend/utils.js");
globalThis.PPID_CONFIG = config;
globalThis.PPIDUtils = utils;
const app = require("../frontend/app.js");

test("Workflow GitHub Pages dan .gitignore tersedia dengan target folder frontend", () => {
  const workflowPath = path.resolve(".github/workflows/pages.yml");
  const workflow = fs.readFileSync(workflowPath, "utf8");
  assert.ok(workflow.includes("actions/upload-pages-artifact"), "harus memakai upload-pages-artifact");
  assert.ok(workflow.includes("path: frontend"), "hanya mempublikasikan folder frontend");
  assert.ok(workflow.includes("actions/deploy-pages"), "harus memakai deploy-pages");

  const gitignore = fs.readFileSync(path.resolve(".gitignore"), "utf8");
  assert.ok(gitignore.includes(".superpowers/"));
});

test("frontend/index.html memiliki favicon SVG dan Open Graph tags", () => {
  const html = fs.readFileSync(path.resolve("frontend/index.html"), "utf8");
  assert.ok(html.includes('rel="icon"'), "harus memiliki favicon");
  assert.ok(html.includes('property="og:title"'), "harus memiliki og:title");
  assert.ok(html.includes('property="og:description"'), "harus memiliki og:description");
});

test("app.getPageTitle menghasilkan judul browser dinamis sesuai rute 6 Rumah", () => {
  assert.equal(typeof app.getPageTitle, "function");
  assert.ok(app.getPageTitle({ page: "beranda", tab: null }, config).includes("Beranda"));
  assert.ok(app.getPageTitle({ page: "informasi", tab: "berkala" }, config).includes("Informasi Berkala"));
  assert.ok(app.getPageTitle({ page: "permohonan", tab: "status" }, config).includes("Cek Status Tiket"));
  assert.ok(app.getPageTitle({ page: "permohonan", tab: "feedback", params: {} }, config).includes("Feedback Layanan"));
});

test("postApiJson memberi pesan error bahasa Indonesia yang jelas saat GAS membalas HTML error non-JSON", async () => {
  await assert.rejects(
    () =>
      app.postApiJson(
        "https://script.google.com/macros/s/demo/exec",
        { action: "submitPermohonan" },
        {
          fetchImpl: async () => ({
            ok: true,
            text: async () => "<!DOCTYPE html><html><body>Authorization required</body></html>"
          })
        }
      ),
    /format JSON|otorisasi|Apps Script/i
  );
});
