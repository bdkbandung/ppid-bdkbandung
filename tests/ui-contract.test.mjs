import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve("frontend");

test("index.html memenuhi kontrak Nimbus, semantik aksesibel, modal Embed PDF, dan portabilitas", () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  assert.ok(html.includes('href="#main-content"'), "harus ada skip link ke #main-content");
  assert.ok(html.includes('id="site-header"'), "harus memiliki <header id='site-header'>");
  assert.ok(html.includes('<nav id="main-nav"'), "harus memiliki <nav id='main-nav'>");
  assert.ok(html.includes('<main id="main-content"'), "harus memakai landmark <main>");
  assert.ok(html.includes("<footer"), "harus memakai landmark <footer>");
  assert.ok(html.includes('id="pdf-preview-modal"') && html.includes('role="dialog"'), "harus ada modal Embed PDF aksesibel");
  assert.ok(
    html.includes("Schibsted+Grotesk") && html.includes("Silkscreen") && html.includes("JetBrains+Mono"),
    "harus memuat Google Fonts Nimbus (Schibsted Grotesk, Silkscreen) dan JetBrains Mono"
  );
  assert.ok(html.includes("./config.js") && html.includes("./utils.js") && html.includes("./app.js"));
  assert.ok(fs.existsSync(path.join(root, "assets/logo-kemenag.png")), "harus tersedia aset logo-kemenag.png");
  assert.ok(html.includes("./assets/logo-kemenag.png"), "harus memuat logo Kemenag di template");
  assert.ok(html.includes('fetchpriority="high"'), "R-40: gambar logo/hero utama harus fetchpriority high");
  assert.ok(html.includes("Logo Kementerian Agama"), "gambar logo harus memiliki alt text deskriptif");
  assert.ok(html.includes("https://www.lapor.go.id/") && html.includes("https://komisiinformasi.go.id/"), "footer memuat tautan SP4N-LAPOR! dan Komisi Informasi");
  assert.equal(html.includes("google.script.run"), false, "tidak boleh terkunci ke google.script.run");
  assert.equal(html.includes("<?"), false, "tidak boleh memakai template server GAS <?");
  assert.equal(html.includes("\u2014"), false, "R-02: tidak boleh ada em dash");
});

test("styles.css memenuhi sistem desain Hybrid Nimbus + Civic Light dan aturan antislop", () => {
  const css = fs.readFileSync(path.join(root, "styles.css"), "utf8");
  assert.ok(css.includes("--color-primary: #0D5C56"), "harus memakai emerald Kemenag kontras tinggi");
  assert.ok(css.includes("--color-hero-deep: #0B1626"), "harus membawa deep nocturnal canvas Nimbus");
  assert.ok(css.includes("Schibsted Grotesk") && css.includes("Silkscreen"), "harus memakai tipografi Nimbus");
  assert.ok(css.includes(".nimbus-hero") && css.includes(".hero-composer"), "harus mendefinisikan Hero Nimbus dan Liquid Glass Composer");
  assert.ok(
    css.includes(".quick-services") && css.includes(".pdf-workspace") && css.includes(".ticket-timeline") && css.includes(".rating-scale"),
    "harus mendefinisikan komponen PRD v2"
  );
  assert.ok(css.includes(":focus-visible"), "harus mendefinisikan visible focus ring");
  assert.ok(css.includes("prefers-reduced-motion: reduce"), "harus menghormati reduced motion");
  assert.ok(css.includes("44px"), "harus menjamin target sentuh minimal 44px");
  assert.ok(css.includes("overflow-wrap: anywhere"), "harus mencegah overflow nama file panjang");
  assert.ok(css.includes("cursor: pointer"), "R-39: kontrol interaktif wajib cursor: pointer");
  const blurCount = (css.match(/backdrop-filter:/g) || []).length;
  assert.ok(blurCount >= 1 && blurCount <= 2, "R-10: backdrop-filter dibatasi maksimal 2 elemen hero (ditemukan: " + blurCount + ")");
  assert.ok(css.includes(".site-header--home"), "Fix #5: header Beranda tetap fixed tanpa CLS jump saat scroll");
  assert.ok(css.includes(".action-row"), "Fix #8: kelas .action-row tersedia untuk tombol aksi kartu sukses");
  assert.ok(/\.site-footer\s+a\s*\{[^}]*min-height:\s*44px/s.test(css), "Fix #11: tautan footer memenuhi tap target minimal 44px");
  assert.equal(css.includes("\u2014"), false, "R-02: tidak boleh ada em dash");
});
