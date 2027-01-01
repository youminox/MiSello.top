import { AMAZON_TAG_ES } from "@/lib/amazon";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

const ASIN_RE = /^[A-Z0-9]{10}$/;
const MEMORY_TTL_MS = 10 * 60 * 1000;
const MAX_ASINS_PER_BATCH = 10;
const MAX_QUERIES_PER_BATCH = 6;
const REQUEST_TIMEOUT_MS = 8500;

export interface AmazonLiveProduct {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at?: string;
}

export interface AmazonVariationItem {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleResult {
  ok: boolean;
  live: boolean;
  reason?: string;
  items: Record<string, AmazonLiveProduct>;
  searches: Record<string, AmazonLiveProduct[]>;
  dimensions: string[];
  variations: AmazonVariationItem[];
}

export interface AmazonVariationsResult {
  ok: boolean;
  live: boolean;
  asin: string;
  dimensions: string[];
  variations: AmazonVariationItem[];
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const itemCache = new Map<string, CacheEntry<AmazonLiveProduct | null>>();
const searchCache = new Map<string, CacheEntry<AmazonLiveProduct[]>>();
const variationsCache = new Map<
  string,
  CacheEntry<{ dimensions: string[]; variations: AmazonVariationItem[] }>
>();
const inflightRequests = new Map<string, Promise<unknown>>();

function getCached<T>(map: Map<string, CacheEntry<T>>, key: string): T | undefined {
  const hit = map.get(key);
  if (!hit) return undefined;
  if (Date.now() > hit.expiresAt) {
    map.delete(key);
    return undefined;
  }
  return hit.value;
}

function setCached<T>(map: Map<string, CacheEntry<T>>, key: string, value: T): void {
  map.set(key, { value, expiresAt: Date.now() + MEMORY_TTL_MS });
}

function dedupePromise<T>(key: string, factory: () => Promise<T>): Promise<T> {
  const existing = inflightRequests.get(key) as Promise<T> | undefined;
  if (existing) return existing;
  const p = factory().finally(() => {
    inflightRequests.delete(key);
  });
  inflightRequests.set(key, p);
  return p;
}

async function postAmazonEndpoint<T>(
  payload: Record<string, unknown>,
  timeoutMs = REQUEST_TIMEOUT_MS
): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    out.push(arr.slice(i, i + size));
  }
  return out;
}

export async function fetchAmazonBundleES(params: {
  asins?: string[];
  searchQueries?: string[];
  variationAsin?: string;
}): Promise<AmazonBundleResult> {
  const cleanAsins = Array.from(
    new Set(
      (params.asins || [])
        .map((a) => String(a || "").trim().toUpperCase())
        .filter((a) => ASIN_RE.test(a))
    )
  );
  const cleanQueries = Array.from(
    new Set(
      (params.searchQueries || [])
        .map((q) => String(q || "").trim())
        .filter(Boolean)
    )
  );
  const cleanVarAsin = String(params.variationAsin || "")
    .trim()
    .toUpperCase();
  const validVarAsin = ASIN_RE.test(cleanVarAsin) ? cleanVarAsin : "";

  const items: Record<string, AmazonLiveProduct> = {};
  const searches: Record<string, AmazonLiveProduct[]> = {};
  let dimensions: string[] = [];
  let variations: AmazonVariationItem[] = [];

  const missingAsins: string[] = [];
  for (const a of cleanAsins) {
    const hit = getCached(itemCache, a);
    if (hit !== undefined) {
      if (hit) items[a] = hit;
    } else {
      missingAsins.push(a);
    }
  }

  const missingQueries: string[] = [];
  for (const q of cleanQueries) {
    const hit = getCached(searchCache, q.toLowerCase());
    if (hit !== undefined) {
      searches[q] = hit;
    } else {
      missingQueries.push(q);
    }
  }

  let needVariations = false;
  if (validVarAsin) {
    const hit = getCached(variationsCache, validVarAsin);
    if (hit !== undefined) {
      dimensions = hit.dimensions;
      variations = hit.variations;
    } else {
      needVariations = true;
    }
  }

  const asinChunks = chunkArray(missingAsins, MAX_ASINS_PER_BATCH);
  const queryChunks = chunkArray(missingQueries, MAX_QUERIES_PER_BATCH);
  const totalBatches = Math.max(
    asinChunks.length,
    queryChunks.length,
    needVariations ? 1 : 0
  );

  let firstReason: string | undefined;

  if (totalBatches > 0) {
    const batchPromises: Promise<void>[] = [];

    for (let i = 0; i < totalBatches; i++) {
      const batchAsins = asinChunks[i] || [];
      const batchQueries = queryChunks[i] || [];
      const batchVarAsin = i === 0 && needVariations ? validVarAsin : "";

      const inflightKey = `bundle:${batchAsins.join(",")}|${batchQueries
        .map((q) => q.toLowerCase())
        .join("||")}|${batchVarAsin}`;

      const promise = dedupePromise(inflightKey, async () => {
        const body: Record<string, unknown> = {
          action: "bundle",
          country: "ES",
          partner_tag: AMAZON_TAG_ES,
        };
        if (batchAsins.length > 0) body.asins = batchAsins;
        if (batchQueries.length > 0) body.search_queries = batchQueries;
        if (batchVarAsin) body.variation_asin = batchVarAsin;

        return postAmazonEndpoint<{
          ok?: boolean;
          live?: boolean;
          reason?: string;
          items?: Record<string, AmazonLiveProduct>;
          searches?: Record<string, AmazonLiveProduct[]>;
          dimensions?: string[];
          variations?: AmazonVariationItem[];
        }>(body);
      }).then((res) => {
        if (!res || !res.ok) return;
        if (!firstReason && res.reason) firstReason = res.reason;

        const returnedItems = res.items || {};
        for (const a of batchAsins) {
          const found = returnedItems[a] || null;
          setCached(itemCache, a, found);
          if (found) items[a] = found;
        }
        for (const [k, v] of Object.entries(returnedItems)) {
          if (v && ASIN_RE.test(k)) {
            setCached(itemCache, k, v);
            items[k] = v;
          }
        }

        const returnedSearches = res.searches || {};
        for (const q of batchQueries) {
          const arr = Array.isArray(returnedSearches[q]) ? returnedSearches[q] : [];
          setCached(searchCache, q.toLowerCase(), arr);
          searches[q] = arr;
          for (const it of arr) {
            if (it?.asin && ASIN_RE.test(it.asin)) {
              setCached(itemCache, it.asin, it);
            }
          }
        }

        if (batchVarAsin) {
          const dims = Array.isArray(res.dimensions) ? res.dimensions : [];
          const vars = Array.isArray(res.variations) ? res.variations : [];
          setCached(variationsCache, batchVarAsin, { dimensions: dims, variations: vars });
          dimensions = dims;
          variations = vars;
        }
      });

      batchPromises.push(promise);
    }

    await Promise.all(batchPromises);
  }

  const hasLive =
    Object.keys(items).length > 0 ||
    Object.values(searches).some((list) => list.length > 0) ||
    variations.length > 0;

  return {
    ok: true,
    live: hasLive,
    reason: hasLive ? undefined : firstReason,
    items,
    searches,
    dimensions,
    variations,
  };
}

export async function fetchAmazonVariationsES(
  asin: string
): Promise<AmazonVariationsResult> {
  const cleanAsin = String(asin || "")
    .trim()
    .toUpperCase();
  if (!ASIN_RE.test(cleanAsin)) {
    return { ok: false, live: false, asin: cleanAsin, dimensions: [], variations: [] };
  }

  const cached = getCached(variationsCache, cleanAsin);
  if (cached !== undefined) {
    return {
      ok: true,
      live: cached.variations.length > 0,
      asin: cleanAsin,
      dimensions: cached.dimensions,
      variations: cached.variations,
    };
  }

  return dedupePromise(`variations:${cleanAsin}`, async () => {
    const res = await postAmazonEndpoint<{
      ok?: boolean;
      live?: boolean;
      dimensions?: string[];
      variations?: AmazonVariationItem[];
    }>({
      action: "variations",
      country: "ES",
      partner_tag: AMAZON_TAG_ES,
      asin: cleanAsin,
    });

    const dims = Array.isArray(res?.dimensions) ? res!.dimensions! : [];
    const vars = Array.isArray(res?.variations) ? res!.variations! : [];
    if (res?.ok) {
      setCached(variationsCache, cleanAsin, { dimensions: dims, variations: vars });
    }
    return {
      ok: Boolean(res?.ok),
      live: vars.length > 0,
      asin: cleanAsin,
      dimensions: dims,
      variations: vars,
    };
  });
}

export async function fetchAmazonSearchES(
  keywords: string,
  limit = 4
): Promise<AmazonLiveProduct[]> {
  const clean = keywords.trim();
  if (!clean) return [];
  const cacheKey = clean.toLowerCase();
  const cached = getCached(searchCache, cacheKey);
  if (cached !== undefined) return cached.slice(0, limit);

  return dedupePromise(`search:${cacheKey}:${limit}`, async () => {
    const res = await postAmazonEndpoint<{
      ok?: boolean;
      results?: AmazonLiveProduct[];
    }>({
      action: "search",
      country: "ES",
      partner_tag: AMAZON_TAG_ES,
      keywords: clean,
      limit,
    });

    const results = Array.isArray(res?.results) ? res!.results! : [];
    if (res?.ok) {
      setCached(searchCache, cacheKey, results);
      for (const it of results) {
        if (it?.asin && ASIN_RE.test(it.asin)) {
          setCached(itemCache, it.asin, it);
        }
      }
    }
    return results.slice(0, limit);
  });
}

export function formatFetchedAtES(iso?: string | null): string | null {
  if (!iso) return null;
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
  } catch {
    return null;
  }
}
