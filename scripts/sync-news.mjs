import fs from "node:fs";
import path from "node:path";

const SOURCE_URL = process.env.BDK_NEWS_URL || "https://bdkbandung.kemenag.go.id/berita";
const LIMIT = Math.max(1, Math.min(12, Number(process.env.BDK_NEWS_LIMIT || 6) || 6));
const OUT_PATH = path.resolve("frontend/data/news.json");

function decodeEntities(str) {
  return String(str || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&lsquo;|&rsquo;/g, "'")
    .replace(/&#(\d+);/g, (_m, code) => {
      const n = parseInt(code, 10);
      return Number.isNaN(n) ? "" : String.fromCharCode(n);
    });
}

function stripTags(html) {
  return decodeEntities(String(html || "").replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function resolveAbs(rawUrl, origin) {
  const s = String(rawUrl || "").trim();
  if (!s) return "";
  if (/^https?:\/\//i.test(s)) return s;
  if (s.startsWith("//")) return "https:" + s;
  return origin.replace(/\/+$/, "") + (s.startsWith("/") ? s : "/" + s);
}

export function parseBdkNewsHtml(html, baseOrigin = "https://bdkbandung.kemenag.go.id", limit = 6) {
  const raw = String(html || "");
  if (!raw) return [];
  const items = [];
  const seen = new Set();
  const anchorRe = /<a\b[^>]*href=["']([^"']*\/berita\/[^"'?#]+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;

  while ((m = anchorRe.exec(raw)) !== null && items.length < limit) {
    const url = resolveAbs(m[1], baseOrigin);
    if (!url || seen.has(url)) continue;
    const block = m[2] || "";
    const hMatch = block.match(/<h[1-4]\b[^>]*>([\s\S]*?)<\/h[1-4]>/i);
    const imgMatch = block.match(/<img\b[^>]*src=["']([^"']+)["'][^>]*>/i);
    const altMatch = block.match(/<img\b[^>]*alt=["']([^"']+)["'][^>]*>/i);
    const title = hMatch ? stripTags(hMatch[1]) : (altMatch ? decodeEntities(altMatch[1]).trim() : "");
    if (!title) continue;

    const pMatch = block.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i);
    const excerpt = pMatch ? stripTags(pMatch[1]) : "";
    const dateMatch = block.match(/fa-clock[^>]*>\s*<\/i>\s*([^<]+)/i);
    const date = dateMatch ? stripTags(dateMatch[1]) : "";
    const catMatch = block.match(/<div[^>]*top-4[^>]*>[\s\S]*?<span[^>]*>([\s\S]*?)<\/span>/i);
    const category = catMatch ? stripTags(catMatch[1]) : "Berita";
    const imageUrl = imgMatch ? resolveAbs(imgMatch[1], baseOrigin) : "";

    seen.add(url);
    items.push({ title, url, imageUrl, category: category || "Berita", date, excerpt });
  }
  return items;
}

async function main() {
  const originMatch = SOURCE_URL.match(/^(https?:\/\/[^/]+)/i);
  const origin = originMatch ? originMatch[1] : "https://bdkbandung.kemenag.go.id";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(SOURCE_URL, {
      signal: controller.signal,
      headers: { "User-Agent": "Mozilla/5.0 (compatible; PPID-BDK-Bandung/2.0)" }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const html = await res.text();
    const items = parseBdkNewsHtml(html, origin, LIMIT);
    if (items.length === 0) {
      console.warn("Tidak ada item berita yang berhasil diparsing; mempertahankan news.json sebelumnya.");
      return;
    }
    fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
    const payload = {
      ok: true,
      sourceUrl: SOURCE_URL,
      fetchedAt: new Date().toISOString(),
      items
    };
    fs.writeFileSync(OUT_PATH, JSON.stringify(payload, null, 2) + "\n", "utf8");
    console.log(`Synced ${items.length} berita BDK Bandung ke ${OUT_PATH}`);
  } catch (err) {
    console.warn(`Sync berita dilewati (${err.message}); mempertahankan file news.json yang ada.`);
  } finally {
    clearTimeout(timer);
  }
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, "/")}` || process.argv[1]?.endsWith("sync-news.mjs")) {
  main();
}
