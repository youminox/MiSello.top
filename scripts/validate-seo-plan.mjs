#!/usr/bin/env node
/**
 * Validates data/seo-plan.json for MiSello.top:
 * - Exact 300 entries (160 transactional + 140 informational)
 * - Exact subtypes: 16 top-ranking, 74 single-product, 38 product-type, 14 brand, 18 vs-comparison
 * - Exact 20 requiresImage:true (all transactional & seoStatus === "indexed")
 * - Exact 60 Day-1 indexed (20%, >=3 per cluster) & 240 vault (80%, 2/day over 120 days)
 * - Zero duplicate slugs, primaryKeywords, or titles
 * - Zero relatedClusterSlugs pointing to a future releaseAt date
 */
import fs from "node:fs";
import path from "node:path";

const PLAN_PATH = path.join(process.cwd(), "data", "seo-plan.json");
const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));

const errors = [];
if (!Array.isArray(plan)) throw new Error("seo-plan.json must be an array");
if (plan.length !== 300) errors.push(`Expected 300 items, got ${plan.length}`);

const trans = plan.filter((p) => p.type === "transactional");
const infos = plan.filter((p) => p.type === "informational");
if (trans.length !== 160) errors.push(`Expected 160 transactional, got ${trans.length}`);
if (infos.length !== 140) errors.push(`Expected 140 informational, got ${infos.length}`);

const subtypeCounts = {};
for (const t of trans) {
  subtypeCounts[t.transactionalSubtype] = (subtypeCounts[t.transactionalSubtype] || 0) + 1;
  if (!Array.isArray(t.amazonBrandsModels) || t.amazonBrandsModels.length === 0) {
    errors.push(`Missing amazonBrandsModels on ${t.slug}`);
  }
}
const expectedSubtypes = {
  "top-ranking": 16,
  "single-product": 74,
  "product-type": 38,
  brand: 14,
  "vs-comparison": 18,
};
for (const [k, v] of Object.entries(expectedSubtypes)) {
  if ((subtypeCounts[k] || 0) !== v) {
    errors.push(`Subtype ${k}: expected ${v}, got ${subtypeCounts[k] || 0}`);
  }
}

const imgItems = plan.filter((p) => p.requiresImage === true);
if (imgItems.length !== 20) errors.push(`Expected 20 requiresImage:true, got ${imgItems.length}`);
for (const img of imgItems) {
  if (img.type !== "transactional") errors.push(`Non-transactional image item: ${img.slug}`);
  if (img.seoStatus !== "indexed") errors.push(`Vault item marked requiresImage: ${img.slug}`);
  if (!img.uniqueVisualBrief) errors.push(`Missing uniqueVisualBrief on ${img.slug}`);
}

const indexed = plan.filter((p) => p.seoStatus === "indexed");
const vault = plan.filter((p) => p.seoStatus === "vault");
if (indexed.length !== 60) errors.push(`Expected 60 indexed Day-1, got ${indexed.length}`);
if (vault.length !== 240) errors.push(`Expected 240 vault, got ${vault.length}`);

const byClusterDay1 = {};
for (const item of indexed) {
  byClusterDay1[item.cluster] = (byClusterDay1[item.cluster] || 0) + 1;
}
if (Object.keys(byClusterDay1).length !== 8) {
  errors.push(`Expected 8 clusters active on Day 1, got ${Object.keys(byClusterDay1).length}`);
}
for (const [c, cnt] of Object.entries(byClusterDay1)) {
  if (cnt < 3) errors.push(`Cluster ${c} has < 3 Day-1 articles (${cnt})`);
}

const vaultByDay = {};
for (const v of vault) {
  vaultByDay[v.releaseAt] = (vaultByDay[v.releaseAt] || 0) + 1;
}
const vaultDays = Object.keys(vaultByDay).sort();
if (vaultDays.length !== 120) errors.push(`Expected 120 vault release days, got ${vaultDays.length}`);
for (const d of vaultDays) {
  if (vaultByDay[d] !== 2) errors.push(`Date ${d} has ${vaultByDay[d]} vault items (expected 2)`);
}

const slugs = new Set();
const keywords = new Set();
const titles = new Set();
const bySlug = new Map(plan.map((p) => [p.slug, p]));

for (const p of plan) {
  if (!/^[a-z0-9-]+$/.test(p.slug) || /202[5-9]/.test(p.slug)) {
    errors.push(`Invalid or non-evergreen slug: ${p.slug}`);
  }
  if (slugs.has(p.slug)) errors.push(`Duplicate slug: ${p.slug}`);
  slugs.add(p.slug);

  const kw = p.primaryKeyword.toLowerCase().trim();
  if (keywords.has(kw)) errors.push(`Duplicate primaryKeyword: ${kw}`);
  keywords.add(kw);

  const ti = p.title.toLowerCase().trim();
  if (titles.has(ti)) errors.push(`Duplicate title: ${p.title}`);
  titles.add(ti);

  for (const rel of p.relatedClusterSlugs || []) {
    const target = bySlug.get(rel);
    if (!target) {
      errors.push(`Unknown relatedClusterSlug ${rel} in ${p.slug}`);
    } else if (target.releaseAt > p.releaseAt) {
      errors.push(`Future link violation: ${p.slug} (${p.releaseAt}) -> ${rel} (${target.releaseAt})`);
    }
  }
}

if (errors.length > 0) {
  console.error(`SEO PLAN VALIDATION FAILED (${errors.length} errors):`);
  errors.slice(0, 30).forEach((e) => console.error("  -", e));
  process.exit(1);
}

console.log("✅ SEO PLAN VALIDATED SUCCESSFULLY:");
console.log(`   Total: ${plan.length} (${trans.length} transactional + ${infos.length} informational)`);
console.log(`   Subtypes:`, subtypeCounts);
console.log(`   Day-1 Indexed: ${indexed.length} (20%) across 8 clusters:`, byClusterDay1);
console.log(`   Vault: ${vault.length} (80%) across ${vaultDays.length} days (2/day, ${vaultDays[0]} -> ${vaultDays[vaultDays.length - 1]})`);
console.log(`   Images required: ${imgItems.length} (100% transactional & Day-1 indexed)`);
