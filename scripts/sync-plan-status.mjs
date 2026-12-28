#!/usr/bin/env node
/**
 * Syncs data/seo-plan.json completion status & rebuilds lightweight data/article-index.json
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const INDEX_PATH = path.join(ROOT, "data", "article-index.json");

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const indexRows = [];
let completedCount = 0;

for (const item of plan) {
  const fp = path.join(ARTICLES_DIR, `${item.slug}.json`);
  if (fs.existsSync(fp)) {
    item.status = "completed";
    completedCount++;
    const art = JSON.parse(fs.readFileSync(fp, "utf8"));
    indexRows.push({
      slug: art.slug,
      type: art.type,
      transactionalSubtype: art.transactionalSubtype || null,
      cluster: art.cluster,
      title: art.title,
      metaDescription: art.metaDescription,
      primaryKeyword: art.primaryKeyword,
      wordCount: art.wordCount || 0,
      requiresImage: Boolean(art.requiresImage),
      image: art.image || null,
      imageWidth: art.imageWidth || null,
      imageHeight: art.imageHeight || null,
      imageAlt: art.imageAlt || null,
      readTime: art.readTime || "6 min de lectura",
      seoStatus: art.seoStatus || item.seoStatus,
      releaseAt: art.releaseAt || item.releaseAt,
      publishedAt: art.publishedAt || item.releaseAt,
      updatedAt: art.updatedAt || item.releaseAt,
    });
  } else {
    item.status = "pending";
  }
}

fs.writeFileSync(
  PLAN_PATH,
  "[\n" + plan.map((o) => JSON.stringify(o)).join(",\n") + "\n]\n",
  "utf8"
);
fs.writeFileSync(INDEX_PATH, JSON.stringify(indexRows) + "\n", "utf8");
console.log(`Synced plan status: ${completedCount}/${plan.length} completed | article-index.json rebuilt (${indexRows.length} entries).`);
