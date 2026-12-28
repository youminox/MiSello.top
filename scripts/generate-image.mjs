#!/usr/bin/env node
/**
 * Automated Realistic Image Pipeline (< 100 KB WebP) for MiSello.top
 * STRICT SAFETY RULES:
 * 1. ONLY runs for items with type === "transactional" AND requiresImage === true.
 * 2. HARD CEILING: MAX_TOTAL_IMAGES = 20 across the entire project. Refuses any API call once 20 images exist.
 * 3. Calls Supabase Edge Function `misello-images` (gpt-image-2.5-flare, quality="low", output_format="webp").
 * 4. Compresses via `sharp` to strictly < 100 KB (< 102,400 bytes) at 840x560 and logs distinct visual specs in data/used-image-prompts.json.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/misello-images";
const TOKEN = process.env.MISELLO_IMG_TOKEN || "misello-img-2026";
const MAX_BYTES = 100 * 1024;
export const MAX_TOTAL_IMAGES = 20;

const OUT_DIR = path.join(ROOT, "public", "images", "articles");
const USED_PROMPTS_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const SEO_PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(USED_PROMPTS_PATH), { recursive: true });

const CAMERA_ANGLES = [
  "35mm eye-level stationery desk framing with crisp foreground depth of field",
  "50mm shallow depth-of-field macro close-up focusing on stamped impression and rubber die edge",
  "three-quarter elevated editorial perspective over wooden workshop bench",
  "45-degree diagonal overhead flat-lay on warm linen cotton paper",
  "85mm tight editorial portrait framing highlighting brushed steel mechanism and ergonomic grip",
  "low-angle dynamic desktop view across organized ink pads and cotton envelopes",
  "horizontal editorial lifestyle view inside a sunlit Spanish boutique studio",
  "clean side-profile angle emphasizing engraved brass matrix and turned wood handle",
  "wide daylight craft table framing capturing stamping tools and crisp cardstock",
  "angled artisan studio framing with soft natural window bokeh behind packaging materials",
];

const LIGHTINGS = [
  "soft diffused morning window daylight grazing textured cotton paper and matte polymer",
  "warm amber studio tungsten desk lamp balanced with crisp natural shadows",
  "crisp overcast skylight highlighting brushed stainless steel and brass sheen",
  "warm golden late-afternoon sunbeams across pale beechwood and crimson sealing wax",
  "clean neutral editorial softbox lighting revealing crisp mechanical precision",
  "intimate candlelit studio accent blended with soft ambient fill on wedding stationery",
  "bright clean Scandinavian craft studio lighting with gentle natural contrast",
];

const SETTINGS = [
  "minimalist Spanish architecture office desk in natural oak with crisp cream ledger sheets",
  "modern accounting and notary workspace with slate blotter and neatly stacked documents",
  "bright family laundry and back-to-school preparation table with folded cotton garments",
  "artisanal wedding stationery studio with handmade cotton envelopes and dried botanical sprigs",
  "sunlit craft and scrapbooking workbench with magnetic mat and neat pigment ink pads",
  "boutique e-commerce packaging station with kraft paper bags and corrugated shipping boxes",
  "printmaker carving studio bench with natural beechwood surface and rolled cotton paper",
  "clean minimalist home library desk with hardcover clothbound books and brass tools",
  "industrial packaging inspection counter with crisp white cardboard and technical ink bottle",
  "contemporary graphic design desk with warm plaster wall and precision cutting mat",
];

const PALETTES = [
  "matte black, warm cream cotton paper, cobalt ink accent, natural oak",
  "brushed stainless steel, deep charcoal, crimson accent, clean ivory",
  "rich crimson wax, antique brass gold, warm parchment, dark walnut",
  "soft linen beige, deep navy ink, muted terracotta, pale birch wood",
  "cobalt blue, clean white cardstock, matte slate, warm oak grain",
  "ochre brass, soft sage botanical accent, ivory paper, espresso wood",
  "vibrant craft teal, crisp white paper, translucent acrylic, light maple",
  "soft pink carving rubber, natural beechwood, graphite steel, warm cream",
];

function loadUsedPrompts() {
  if (!fs.existsSync(USED_PROMPTS_PATH)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(USED_PROMPTS_PATH, "utf8"));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function saveUsedPrompts(list) {
  fs.writeFileSync(USED_PROMPTS_PATH, JSON.stringify(list, null, 2) + "\n", "utf8");
}

function countExistingImages() {
  if (!fs.existsSync(OUT_DIR)) return 0;
  return fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".webp")).length;
}

async function compressUnderLimit(inputBuf, outPath) {
  let quality = 80;
  let width = 840;
  let height = 560;
  let buf = await sharp(inputBuf)
    .resize(width, height, { fit: "cover", position: "center" })
    .webp({ quality, effort: 6 })
    .toBuffer();

  while (buf.length >= MAX_BYTES && quality > 38) {
    quality -= 6;
    buf = await sharp(inputBuf)
      .resize(width, height, { fit: "cover", position: "center" })
      .webp({ quality, effort: 6 })
      .toBuffer();
  }

  if (buf.length >= MAX_BYTES) {
    width = 760;
    height = 506;
    buf = await sharp(inputBuf)
      .resize(width, height, { fit: "cover", position: "center" })
      .webp({ quality: 52, effort: 6 })
      .toBuffer();
  }

  fs.writeFileSync(outPath, buf);
  return { bytes: buf.length, width, height, quality };
}

async function generateOne(item, indexOffset) {
  const outPath = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(outPath) && fs.statSync(outPath).size < MAX_BYTES) {
    console.log(`[SKIP] ${item.slug}.webp already exists (${(fs.statSync(outPath).size / 1024).toFixed(1)} KB)`);
    return true;
  }

  const existingCount = countExistingImages();
  if (existingCount >= MAX_TOTAL_IMAGES) {
    throw new Error(`HARD CAP REACHED: ${existingCount}/${MAX_TOTAL_IMAGES} images already exist. Refusing API call.`);
  }

  if (item.type !== "transactional" || !item.requiresImage) {
    throw new Error(`Refusing image generation for non-required item: ${item.slug}`);
  }

  const used = loadUsedPrompts();
  const angle = CAMERA_ANGLES[indexOffset % CAMERA_ANGLES.length];
  const lighting = LIGHTINGS[(indexOffset * 3 + 1) % LIGHTINGS.length];
  const setting = SETTINGS[(indexOffset * 2 + 2) % SETTINGS.length];
  const palette = PALETTES[(indexOffset * 5 + 1) % PALETTES.length];

  const prompt = [
    item.uniqueVisualBrief || `Photorealistic editorial photo of ${item.primaryKeyword}`,
    `Setting: ${setting}`,
    `Lighting: ${lighting}`,
    `Camera angle: ${angle}`,
    `Color palette: ${palette}`,
    "Ultra-realistic commercial stationery photography, zero readable text, zero logos, zero watermarks.",
  ].join(". ");

  console.log(`[GEN ${existingCount + 1}/${MAX_TOTAL_IMAGES}] Generating ${item.slug}...`);
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-misello-token": TOKEN,
    },
    body: JSON.stringify({ slug: item.slug, prompt }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok || !data?.b64_json) {
    throw new Error(`Image API failed for ${item.slug}: HTTP ${res.status} ${JSON.stringify(data)}`);
  }

  const rawBuf = Buffer.from(data.b64_json, "base64");
  const stats = await compressUnderLimit(rawBuf, outPath);
  if (stats.bytes >= MAX_BYTES) {
    throw new Error(`Compressed image still >= 100KB (${stats.bytes} bytes) for ${item.slug}`);
  }

  const filtered = used.filter((u) => u.slug !== item.slug);
  filtered.push({
    slug: item.slug,
    subject: item.uniqueVisualBrief,
    setting,
    lighting,
    angle,
    palette,
    model: "gpt-image-2.5-flare",
    quality: "low",
    bytes: stats.bytes,
    width: stats.width,
    height: stats.height,
    generatedAt: new Date().toISOString(),
  });
  saveUsedPrompts(filtered);

  console.log(
    `[OK] ${item.slug}.webp -> ${(stats.bytes / 1024).toFixed(1)} KB (${stats.width}x${stats.height}, q=${stats.quality})`
  );
  return true;
}

async function main() {
  const args = process.argv.slice(2);
  const plan = JSON.parse(fs.readFileSync(SEO_PLAN_PATH, "utf8"));
  const required = plan.filter((p) => p.type === "transactional" && p.requiresImage === true);

  if (required.length > MAX_TOTAL_IMAGES) {
    throw new Error(`Plan has ${required.length} requiresImage items, exceeding hard cap ${MAX_TOTAL_IMAGES}`);
  }

  if (args.includes("--slug")) {
    const slug = args[args.indexOf("--slug") + 1];
    const idx = required.findIndex((r) => r.slug === slug);
    if (idx === -1) throw new Error(`Slug ${slug} is not in requiresImage list`);
    await generateOne(required[idx], idx);
    return;
  }

  if (args.includes("--all-required")) {
    for (let i = 0; i < required.length; i++) {
      await generateOne(required[i], i);
    }
    console.log(`\nALL DONE: ${countExistingImages()}/${MAX_TOTAL_IMAGES} WebP images verified (< 100 KB).`);
    return;
  }

  console.log("Usage: node scripts/generate-image.mjs --slug <slug> | --all-required");
}

main().catch((err) => {
  console.error("[FATAL]", err.message || err);
  process.exit(1);
});
