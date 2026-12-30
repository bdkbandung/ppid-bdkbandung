import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export function escapeScriptCloseTags(source) {
  return String(source).replace(/<\/(script)/gi, "<\\/$1");
}

export function bundleForGas(frontendDir) {
  const htmlPath = path.join(frontendDir, "index.html");
  const cssPath = path.join(frontendDir, "styles.css");
  const configPath = path.join(frontendDir, "config.js");
  const utilsPath = path.join(frontendDir, "utils.js");
  const adminPath = path.join(frontendDir, "admin.js");
  const appPath = path.join(frontendDir, "app.js");
  const logoPath = path.join(frontendDir, "assets", "logo-kemenag.png");

  let html = fs.readFileSync(htmlPath, "utf8");
  const css = fs.readFileSync(cssPath, "utf8");
  const configJs = escapeScriptCloseTags(fs.readFileSync(configPath, "utf8"));
  const utilsJs = escapeScriptCloseTags(fs.readFileSync(utilsPath, "utf8"));
  const adminJs = fs.existsSync(adminPath) ? escapeScriptCloseTags(fs.readFileSync(adminPath, "utf8")) : "";
  const appJs = escapeScriptCloseTags(fs.readFileSync(appPath, "utf8"));

  if (fs.existsSync(logoPath)) {
    const logoBase64 = fs.readFileSync(logoPath).toString("base64");
    const logoDataUri = `data:image/png;base64,${logoBase64}`;
    html = html.replace(/\.\/assets\/logo-kemenag\.png/g, () => logoDataUri);
  }

  const replaceRequired = (source, pattern, replacer, label) => {
    if (!pattern.test(source)) {
      throw new Error(`Tag ${label} tidak ditemukan pada frontend/index.html`);
    }
    return source.replace(pattern, replacer);
  };

  html = replaceRequired(
    html,
    /<link\s+rel=["']stylesheet["']\s+href=["']\.\/styles\.css(?:\?[^"']*)?["']\s*\/?>/i,
    () => `<style>\n${css}\n</style>`,
    "styles.css"
  );

  html = replaceRequired(
    html,
    /<script\s+defer\s+src=["']\.\/config\.js(?:\?[^"']*)?["']\s*><\/script>/i,
    () => `<script>\n${configJs}\n</script>`,
    "config.js"
  );
  html = replaceRequired(
    html,
    /<script\s+defer\s+src=["']\.\/utils\.js(?:\?[^"']*)?["']\s*><\/script>/i,
    () => `<script>\n${utilsJs}\n</script>`,
    "utils.js"
  );
  if (/<script\s+defer\s+src=["']\.\/admin\.js(?:\?[^"']*)?["']\s*><\/script>/i.test(html)) {
    html = html.replace(/<script\s+defer\s+src=["']\.\/admin\.js(?:\?[^"']*)?["']\s*><\/script>/i, () => `<script>\n${adminJs}\n</script>`);
  }
  html = replaceRequired(
    html,
    /<script\s+defer\s+src=["']\.\/app\.js(?:\?[^"']*)?["']\s*><\/script>/i,
    () => `<script>\n${appJs}\n</script>`,
    "app.js"
  );

  return html;
}

const isCli =
  process.argv[1] &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isCli) {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const rootDir = path.resolve(__dirname, "..");
  const frontendDir = path.join(rootDir, "frontend");
  const outPath = path.join(rootDir, "gas", "Index.html");

  const bundled = bundleForGas(frontendDir);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, bundled, "utf8");
  console.log(`Generated ${outPath} (${Buffer.byteLength(bundled, "utf8")} bytes)`);
}
