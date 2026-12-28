#!/usr/bin/env node
/**
 * Vault Management CLI for MiSello.top
 * Usage:
 *   node scripts/manage_vault.mjs status
 *   node scripts/manage_vault.mjs release --count 10
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const INDEX_PATH = path.join(ROOT, "data", "article-index.json");

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function isPublished(a, today = todayIso()) {
  if (a.seoStatus === "indexed") return true;
  if (a.seoStatus === "vault" && a.releaseAt) return today >= a.releaseAt;
  return false;
}

function runStatus() {
  const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
  const today = todayIso();
  const active = plan.filter((p) => isPublished(p, today));
  const vault = plan.filter((p) => !isPublished(p, today));
  const completed = plan.filter((p) => p.status === "completed");

  const byMonth = {};
  for (const v of vault) {
    const ym = (v.releaseAt || "unknown").slice(0, 7);
    byMonth[ym] = (byMonth[ym] || 0) + 1;
  }

  console.log(`MiSello.top Vault Status (${today}):`);
  console.log(`  Total planned: ${plan.length} | Completed on disk: ${completed.length}`);
  console.log(`  Active & indexable today: ${active.length} (${((active.length / plan.length) * 100).toFixed(1)}%)`);
  console.log(`  In Vault (noindex, follow): ${vault.length} (${((vault.length / plan.length) * 100).toFixed(1)}%)`);
  console.log("  Scheduled monthly vault releases:");
  for (const [m, c] of Object.entries(byMonth).sort()) {
    console.log(`    - ${m}: ${c} artículos`);
  }
}

function runRelease(count) {
  const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
  const today = todayIso();
  const candidates = plan
    .filter((p) => p.seoStatus === "vault" && p.releaseAt > today)
    .sort((a, b) => a.releaseAt.localeCompare(b.releaseAt))
    .slice(0, count);

  if (candidates.length === 0) {
    console.log("No future vault articles left to release.");
    return;
  }

  const releasedSlugs = new Set(candidates.map((c) => c.slug));
  for (const item of plan) {
    if (releasedSlugs.has(item.slug)) {
      item.seoStatus = "indexed";
      item.releaseAt = today;
    }
  }
  fs.writeFileSync(
    PLAN_PATH,
    "[\n" + plan.map((o) => JSON.stringify(o)).join(",\n") + "\n]\n",
    "utf8"
  );

  for (const slug of releasedSlugs) {
    const fp = path.join(ARTICLES_DIR, `${slug}.json`);
    if (fs.existsSync(fp)) {
      const art = JSON.parse(fs.readFileSync(fp, "utf8"));
      art.seoStatus = "indexed";
      art.releaseAt = today;
      art.publishedAt = today;
      art.updatedAt = today;
      fs.writeFileSync(fp, JSON.stringify(art, null, 2) + "\n", "utf8");
    }
  }

  if (fs.existsSync(INDEX_PATH)) {
    const idx = JSON.parse(fs.readFileSync(INDEX_PATH, "utf8"));
    for (const row of idx) {
      if (releasedSlugs.has(row.slug)) {
        row.seoStatus = "indexed";
        row.releaseAt = today;
        row.publishedAt = today;
        row.updatedAt = today;
      }
    }
    fs.writeFileSync(INDEX_PATH, JSON.stringify(idx) + "\n", "utf8");
  }

  console.log(`Released ${candidates.length} vault articles to indexed (${today}):`);
  candidates.forEach((c) => console.log(`  - ${c.slug}`));
}

const args = process.argv.slice(2);
const cmd = args[0] || "status";
if (cmd === "status") {
  runStatus();
} else if (cmd === "release") {
  const cIdx = args.indexOf("--count");
  const count = cIdx >= 0 ? Number(args[cIdx + 1]) || 5 : 5;
  runRelease(count);
} else {
  console.log("Usage: node scripts/manage_vault.mjs status | release --count N");
}
