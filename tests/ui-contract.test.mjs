import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve("frontend");

test("index.html memenuhi kontrak semantik aksesibel dan portabilitas", () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  assert.ok(html.includes('href="#main-content"'), "harus ada skip link ke #main-content");
  assert.ok(html.includes("<header"), "harus memakai landmark <header>");
  assert.ok(html.includes('<nav id="main-nav"'), "harus memiliki <nav id='main-nav'>");
  assert.ok(html.includes('<main id="main-content"'), "harus memakai landmark <main>");
  assert.ok(html.includes("<footer"), "harus memakai landmark <footer>");
  assert.ok(html.includes("Lexend") && html.includes("Source+Sans+3"), "harus memuat Google Fonts Corporate Trust");
  assert.ok(html.includes("./config.js") && html.includes("./utils.js") && html.includes("./app.js"));
  assert.ok(fs.existsSync(path.join(root, "assets/logo-kemenag.png")), "harus tersedia aset logo-kemenag.png");
  assert.ok(html.includes("./assets/logo-kemenag.png"), "harus memuat logo Kemenag di template");
  assert.ok(html.includes("Logo Kementerian Agama"), "gambar logo harus memiliki alt text deskriptif");
  assert.equal(html.includes("google.script.run"), false, "tidak boleh terkunci ke google.script.run");
  assert.equal(html.includes("<?"), false, "tidak boleh memakai template server GAS <?");
});

test("styles.css memenuhi sistem desain ui-ux-pro-max Government/Public Service", () => {
  const css = fs.readFileSync(path.join(root, "styles.css"), "utf8");
  assert.ok(css.includes("--color-primary: #0D5C56"), "harus memakai emerald Kemenag kontras tinggi");
  assert.ok(css.includes("--shadow-sm") && css.includes("--shadow-hero"), "harus memiliki token elevasi modern");
  assert.ok(css.includes("backdrop-filter"), "header modern memakai efek kaca halus");
  assert.ok(css.includes(".hero__grid") && css.includes(".page-header"), "harus mendefinisikan layout modern hero dan page-header");
  assert.ok(css.includes(":focus-visible"), "harus mendefinisikan visible focus ring");
  assert.ok(css.includes("prefers-reduced-motion: reduce"), "harus menghormati reduced motion");
  assert.ok(css.includes("44px"), "harus menjamin target sentuh minimal 44px");
  assert.ok(css.includes("overflow-wrap: anywhere"), "harus mencegah overflow nama file panjang");
});
