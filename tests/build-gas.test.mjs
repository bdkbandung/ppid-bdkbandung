import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { bundleForGas, escapeScriptCloseTags } from "../scripts/build-gas.mjs";

test("escapeScriptCloseTags mengamankan literal </script> di dalam inline JS", () => {
  assert.equal(escapeScriptCloseTags(`const s = "</script>";`), `const s = "<\\/script>";`);
  assert.equal(escapeScriptCloseTags(`const s = "</SCRIPT>";`), `const s = "<\\/SCRIPT>";`);
});

test("bundleForGas menyatukan frontend/* menjadi gas/Index.html tanpa dependensi lokal atau GAS template", () => {
  const output = bundleForGas(path.resolve("frontend"));
  assert.ok(output.includes("<style>"), "CSS harus di-inline");
  assert.ok(output.includes("--color-primary: #0D5C56"), "token desain harus terbawa");
  assert.ok(output.includes("PPID_CONFIG"), "config.js harus di-inline");
  assert.ok(output.includes("PPIDUtils"), "utils.js harus di-inline");
  assert.ok(output.includes("PPIDApp"), "app.js harus di-inline");
  assert.ok(output.includes("Schibsted+Grotesk") && output.includes("Silkscreen"), "Google Fonts Nimbus tetap ada");
  assert.ok(output.includes("data:image/png;base64,"), "logo Kemenag harus di-inline ke base64 agar gas/Index.html mandiri");
  assert.equal(output.includes("./assets/logo-kemenag.png"), false, "tidak boleh ada path relatif ./assets/logo-kemenag.png tersisa di gas/Index.html");
  assert.equal(output.includes("./styles.css"), false);
  assert.equal(output.includes("./config.js"), false);
  assert.equal(output.includes("./utils.js"), false);
  assert.equal(output.includes("./app.js"), false);
  assert.equal(output.includes("google.script.run"), false);
  assert.equal(output.includes("<?"), false);

  const written = fs.readFileSync(path.resolve("gas/Index.html"), "utf8");
  assert.equal(written.length > 1000, true);
});
