#!/usr/bin/env node
/**
 * Validates written articles in src/content/articles/*.json against MiSello.top SEO rules:
 * - Minimum real words: transactional >= 1,100 | informational >= 850
 * - Zero Spanish AI clichés
 * - Valid tables, Amazon products (>=1 in info, >=2 in trans), FAQs (>=3)
 * - Matching seoStatus & releaseAt from data/seo-plan.json
 * - Image integrity: requiresImage === true has local .webp < 100 KB; informational has 0 images
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const PUBLIC_DIR = path.join(ROOT, "public");

const BANNED_CLICHES = [
  "en el mundo actual",
  "en la era digital actual",
  "sumérgete en",
  "sumergete en",
  "ya seas un experto o un principiante",
  "en conclusión,",
  "en conclusion,",
  "es crucial destacar que",
];

function countWords(art) {
  const chunks = [art.title, art.metaDescription, art.directAnswer];
  if (art.comparisonTable) {
    chunks.push(art.comparisonTable.caption || "");
    chunks.push(...(art.comparisonTable.headers || []));
    for (const r of art.comparisonTable.rows || []) chunks.push(...r);
  }
  for (const p of art.products || []) {
    chunks.push(p.name, p.bestFor, p.analysis, ...(p.keySpecs || []), ...(p.pros || []), ...(p.cons || []));
  }
  for (const s of art.sections || []) {
    chunks.push(s.heading, ...(s.paragraphs || []), ...(s.bullets || []));
    if (s.callout) chunks.push(s.callout.label, s.callout.text);
    if (s.table) {
      chunks.push(...(s.table.headers || []));
      for (const r of s.table.rows || []) chunks.push(...r);
    }
  }
  if (art.buyersGuide) {
    chunks.push(art.buyersGuide.heading, ...(art.buyersGuide.paragraphs || []));
  }
  for (const f of art.faqs || []) {
    chunks.push(f.question, f.answer);
  }
  const text = chunks.filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
  return { words: text ? text.split(" ").length : 0, textLower: text.toLowerCase() };
}

const requireAll = process.argv.includes("--require-all");
const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const bySlug = new Map(plan.map((p) => [p.slug, p]));

const files = fs.existsSync(ARTICLES_DIR)
  ? fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json")).sort()
  : [];

const errors = [];
let checked = 0;
let transCount = 0;
let infoCount = 0;
let minTransWords = Infinity;
let minInfoWords = Infinity;

if (requireAll && files.length !== plan.length) {
  errors.push(`Expected ${plan.length} articles on disk, found ${files.length}`);
}

for (const file of files) {
  const art = JSON.parse(fs.readFileSync(path.join(ARTICLES_DIR, file), "utf8"));
  const p = bySlug.get(art.slug);
  if (!p) {
    errors.push(`${file}: slug not found in seo-plan.json`);
    continue;
  }
  checked++;
  const { words, textLower } = countWords(art);
  if (art.type === "transactional") {
    transCount++;
    minTransWords = Math.min(minTransWords, words);
    if (words < 1100) errors.push(`${art.slug}: transactional words=${words} (< 1100)`);
    if (!art.products || art.products.length < 2) {
      errors.push(`${art.slug}: transactional needs >= 2 products`);
    }
  } else {
    infoCount++;
    minInfoWords = Math.min(minInfoWords, words);
    if (words < 850) errors.push(`${art.slug}: informational words=${words} (< 850)`);
    if (art.requiresImage || art.image) {
      errors.push(`${art.slug}: informational article must have 0 images`);
    }
    if (!art.products || art.products.length < 1) {
      errors.push(`${art.slug}: informational needs >= 1 contextual Amazon product card`);
    }
  }

  for (const cliché of BANNED_CLICHES) {
    if (textLower.includes(cliché)) {
      errors.push(`${art.slug}: contains banned cliché "${cliché}"`);
    }
  }

  if (!art.faqs || art.faqs.length < 3) {
    errors.push(`${art.slug}: requires >= 3 FAQs`);
  }

  const hasTable =
    Boolean(art.comparisonTable?.rows?.length) ||
    (art.sections || []).some((s) => Boolean(s.table?.rows?.length));
  if (!hasTable) {
    errors.push(`${art.slug}: missing HTML table`);
  }

  if (art.seoStatus !== p.seoStatus || art.releaseAt !== p.releaseAt) {
    errors.push(`${art.slug}: seoStatus/releaseAt mismatch with seo-plan.json`);
  }

  if (p.requiresImage) {
    if (!art.requiresImage || !art.image) {
      errors.push(`${art.slug}: requiresImage=true but image field missing`);
    } else {
      const imgFile = path.join(PUBLIC_DIR, art.image.replace(/^\/+/, ""));
      if (!fs.existsSync(imgFile)) {
        errors.push(`${art.slug}: missing image file ${art.image}`);
      } else if (fs.statSync(imgFile).size >= 100 * 1024) {
        errors.push(`${art.slug}: image >= 100 KB`);
      }
    }
  }
}

if (errors.length > 0) {
  console.error(`ARTICLE VALIDATION FAILED (${errors.length} issues):`);
  errors.slice(0, 40).forEach((e) => console.error("  -", e));
  process.exit(1);
}

console.log(`✅ VALIDATED ${checked} ARTICLES (${transCount} transaccionales [min ${minTransWords} w] · ${infoCount} informativos [min ${minInfoWords} w]) — 0 ERRORS.`);
