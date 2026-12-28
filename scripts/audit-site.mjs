#!/usr/bin/env node
/**
 * Full technical audit for MiSello.top before build & GitHub push
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const errors = [];

const checkFile = (rel) => {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) errors.push(`Missing file: ${rel}`);
  return fs.existsSync(full) ? fs.readFileSync(full, "utf8") : "";
};

const plan = JSON.parse(checkFile("data/seo-plan.json") || "[]");
const idx = JSON.parse(checkFile("data/article-index.json") || "[]");
if (plan.length !== 300) errors.push(`seo-plan.json length=${plan.length}, expected 300`);
if (idx.length !== 300) errors.push(`article-index.json length=${idx.length}, expected 300`);

const imgDir = path.join(ROOT, "public", "images", "articles");
const webps = fs.existsSync(imgDir) ? fs.readdirSync(imgDir).filter((f) => f.endsWith(".webp")) : [];
if (webps.length !== 20) errors.push(`Expected 20 WebP images, found ${webps.length}`);
for (const f of webps) {
  const sz = fs.statSync(path.join(imgDir, f)).size;
  if (sz >= 100 * 1024 || sz === 0) errors.push(`Invalid WebP size (${sz} bytes): ${f}`);
}

const amazonTs = checkFile("src/lib/amazon.ts");
if (!amazonTs.includes("charlielingan-20") || !amazonTs.includes("charlielingan-21")) {
  errors.push("Missing Amazon affiliate IDs in src/lib/amazon.ts");
}

const amazonBtn = checkFile("src/components/AmazonButton.tsx");
if (!amazonBtn.includes('rel="nofollow sponsored"')) {
  errors.push('Missing rel="nofollow sponsored" in AmazonButton.tsx');
}

const adsTxt = checkFile("public/ads.txt");
if (!adsTxt.includes("pub-1070738569472471")) {
  errors.push("Missing AdSense publisher ID in public/ads.txt");
}

const footer = checkFile("src/components/Footer.tsx");
if (!footer.includes("Esta web es Propiedad de") || !footer.includes("/carlos-eden-lingan-borja/")) {
  errors.push("Footer ownership text or link missing");
}

const ownerPage = checkFile("src/app/carlos-eden-lingan-borja/page.tsx");
if (!ownerPage.includes("Charlie Lingan") || !ownerPage.includes("https://charlielingan.com")) {
  errors.push("Owner page missing Charlie Lingan H2 or charlielingan.com link");
}
if (!ownerPage.includes("You Minox") || !ownerPage.includes("Venzzio") || !ownerPage.includes("Proflimsa")) {
  errors.push("Owner page missing business references");
}
const extLinks = (ownerPage.match(/href="https?:\/\//g) || []).length;
if (extLinks !== 1) {
  errors.push(`Owner page must have exactly 1 external link (found ${extLinks})`);
}

const articlesLib = checkFile("src/lib/articles.ts");
if (!articlesLib.includes('import "server-only"')) {
  errors.push("src/lib/articles.ts must import server-only");
}

for (const g of [
  "public/google07464c8c60a81e7a.html",
  "public/google4054fca0f0df3434.html",
  "public/google4ebece6b64e04c74.html",
]) {
  checkFile(g);
}

if (errors.length > 0) {
  console.error(`SITE AUDIT FAILED (${errors.length} errors):`);
  errors.forEach((e) => console.error("  -", e));
  process.exit(1);
}

console.log("✅ MiSello.top FULL SITE AUDIT PASSED (300/300 artículos, 20/20 WebP < 100 KB, Amazon ES/US, AdSense, E-E-A-T, GSC, server-only).");
