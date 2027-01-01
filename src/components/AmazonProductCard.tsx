"use client";

import { useEffect, useMemo, useState } from "react";
import AmazonButton from "@/components/AmazonButton";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  setUserAmazonRegion,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  fetchAmazonBundleES,
  fetchAmazonSearchES,
  fetchAmazonVariationsES,
  formatFetchedAtES,
  type AmazonLiveProduct,
  type AmazonVariationItem,
} from "@/lib/amazon-creators-client";
import type { ArticleProduct } from "@/lib/types";

export interface AmazonProductCardProps {
  product: ArticleProduct;
  index?: number;
  region?: AmazonRegion;
  liveItem?: AmazonLiveProduct | null;
  liveAlternatives?: AmazonLiveProduct[];
  liveVariations?: AmazonVariationItem[];
  liveLoading?: boolean;
  managed?: boolean;
}

export default function AmazonProductCard({
  product,
  index,
  region: externalRegion,
  liveItem: externalLiveItem,
  liveAlternatives: externalAlternatives,
  liveVariations: externalVariations,
  liveLoading = false,
  managed = false,
}: AmazonProductCardProps) {
  const [internalRegion, setInternalRegion] = useState<AmazonRegion>("ES");
  const [standaloneLive, setStandaloneLive] = useState<AmazonLiveProduct | null>(null);
  const [standaloneAlts, setStandaloneAlts] = useState<AmazonLiveProduct[]>([]);
  const [extraAlts, setExtraAlts] = useState<AmazonLiveProduct[]>([]);
  const [localVariations, setLocalVariations] = useState<AmazonVariationItem[]>([]);
  const [selectedVarAsin, setSelectedVarAsin] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);

  const region = externalRegion ?? internalRegion;

  useEffect(() => {
    if (externalRegion !== undefined) return;
    setInternalRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setInternalRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);
    return () => window.removeEventListener(REGION_EVENT, onRegion);
  }, [externalRegion]);

  useEffect(() => {
    if (managed || region !== "ES") return;
    let active = true;
    fetchAmazonBundleES({
      asins: product.asinES ? [product.asinES] : [],
      searchQueries: product.queryES ? [product.queryES] : [],
      variationAsin: product.asinES,
    }).then((bundle) => {
      if (!active || !bundle.ok) return;
      const byAsin = product.asinES ? bundle.items[product.asinES.toUpperCase()] : null;
      const searchHits = product.queryES ? bundle.searches[product.queryES] || [] : [];
      const chosen =
        byAsin || searchHits.find((x) => x.in_stock && !x.is_out_of_stock) || searchHits[0] || null;
      setStandaloneLive(chosen);
      setStandaloneAlts(
        searchHits.filter((x) => x.asin !== chosen?.asin && x.in_stock && !x.is_out_of_stock)
      );
      if (bundle.variations.length > 1) {
        setLocalVariations(bundle.variations);
      } else if (chosen?.asin) {
        fetchAmazonVariationsES(chosen.asin).then((v) => {
          if (active && v.variations.length > 1) setLocalVariations(v.variations);
        });
      }
    });
    return () => {
      active = false;
    };
  }, [managed, region, product.asinES, product.queryES]);

  const baseLiveItem = managed ? externalLiveItem ?? null : standaloneLive;
  const variations = useMemo(() => {
    if (region !== "ES") return [];
    const list =
      externalVariations && externalVariations.length > 1
        ? externalVariations
        : localVariations.length > 1
          ? localVariations
          : [];
    return list;
  }, [region, externalVariations, localVariations]);

  const selectedVariation = useMemo(
    () => (selectedVarAsin ? variations.find((v) => v.asin === selectedVarAsin) || null : null),
    [selectedVarAsin, variations]
  );

  const activeImageUrl =
    region === "ES"
      ? selectedVariation?.image_url ||
        baseLiveItem?.image_large_url ||
        baseLiveItem?.image_medium_url ||
        null
      : null;

  useEffect(() => {
    setImgError(false);
  }, [activeImageUrl]);

  const activePriceDisplay =
    region === "ES"
      ? selectedVariation
        ? selectedVariation.price_display
        : baseLiveItem?.price_display || null
      : null;

  const activeListPrice =
    region === "ES"
      ? selectedVariation
        ? selectedVariation.list_price_display
        : baseLiveItem?.list_price_display || null
      : null;

  const activeSavingsPct =
    region === "ES"
      ? selectedVariation
        ? selectedVariation.savings_percentage
        : baseLiveItem?.savings_percentage ?? null
      : null;

  const activeInStock =
    region === "ES"
      ? selectedVariation
        ? selectedVariation.in_stock && !selectedVariation.is_out_of_stock
        : Boolean(baseLiveItem?.in_stock && !baseLiveItem?.is_out_of_stock)
      : false;

  const activeOutOfStock =
    region === "ES"
      ? selectedVariation
        ? selectedVariation.is_out_of_stock
        : Boolean(baseLiveItem?.is_out_of_stock)
      : false;

  const showLivePrice = Boolean(region === "ES" && activePriceDisplay);
  const fetchedAtLabel = showLivePrice ? formatFetchedAtES(baseLiveItem?.fetched_at) : null;

  const activeHrefOverride =
    region === "ES"
      ? selectedVariation?.detail_page_url || baseLiveItem?.detail_page_url || null
      : null;

  const activeAsin = selectedVariation?.asin || baseLiveItem?.asin || product.asinES;

  const mergedAlternatives = useMemo(() => {
    if (region !== "ES") return [];
    const source = [
      ...(externalAlternatives || []),
      ...standaloneAlts,
      ...extraAlts,
    ];
    const seen = new Set<string>();
    const out: AmazonLiveProduct[] = [];
    for (const item of source) {
      if (!item?.asin || item.asin === activeAsin) continue;
      if (!item.in_stock || item.is_out_of_stock) continue;
      if (seen.has(item.asin)) continue;
      seen.add(item.asin);
      out.push(item);
      if (out.length >= 3) break;
    }
    return out;
  }, [region, externalAlternatives, standaloneAlts, extraAlts, activeAsin]);

  useEffect(() => {
    if (region !== "ES" || !activeOutOfStock || mergedAlternatives.length > 0) return;
    let active = true;
    const q = product.queryES || product.name;
    fetchAmazonSearchES(q, 4).then((results) => {
      if (!active) return;
      const inStock = results.filter(
        (r) => r.asin !== activeAsin && r.in_stock && !r.is_out_of_stock
      );
      if (inStock.length > 0) setExtraAlts(inStock);
    });
    return () => {
      active = false;
    };
  }, [region, activeOutOfStock, mergedAlternatives.length, product.queryES, product.name, activeAsin]);

  return (
    <article className="group relative overflow-hidden rounded-[1.75rem] border border-[#100d0c]/12 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c8101a]/35 hover:shadow-lg sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            {typeof index === "number" && (
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#100d0c] font-mono text-xs font-bold text-[#ece0d8]">
                #{index + 1}
              </span>
            )}
            {product.badge && (
              <span className="inline-flex rounded-full bg-[#c8101a]/10 px-3 py-1 text-xs font-bold text-[#c8101a]">
                {product.badge}
              </span>
            )}
            {showLivePrice && activeInStock && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
                ✓ En stock
              </span>
            )}
            {showLivePrice && activeSavingsPct && activeSavingsPct > 0 && (
              <span className="inline-flex rounded-full bg-emerald-600 px-2.5 py-1 font-mono text-[11px] font-black text-white">
                -{activeSavingsPct}%
              </span>
            )}
          </div>
          <h3 className="text-xl font-black tracking-tight text-[#100d0c] sm:text-2xl">
            {product.name}
          </h3>
          <p className="text-sm font-semibold text-[#0a2a9c]">
            Ideal para:{" "}
            <span className="font-semibold text-[#100d0c]/80">{product.bestFor}</span>
          </p>
        </div>

        <div className="inline-flex items-center gap-1 rounded-full border border-[#100d0c]/12 bg-[#ece0d8]/70 p-1 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => setUserAmazonRegion("ES")}
            className={`rounded-full px-2.5 py-1 transition-colors ${
              region === "ES"
                ? "bg-[#100d0c] text-[#ece0d8]"
                : "text-[#100d0c]/70 hover:text-[#100d0c]"
            }`}
          >
            🇪🇸 ES
          </button>
          <button
            type="button"
            onClick={() => setUserAmazonRegion("US")}
            className={`rounded-full px-2.5 py-1 transition-colors ${
              region === "US"
                ? "bg-[#100d0c] text-[#ece0d8]"
                : "text-[#100d0c]/70 hover:text-[#100d0c]"
            }`}
          >
            🌎 US·LATAM
          </button>
        </div>
      </div>

      {/* Live ES visual header: HD product image in crisp white frame + live EUR pricing */}
      {region === "ES" && (activeImageUrl || showLivePrice || liveLoading) && (
        <div className="mt-4 flex flex-col gap-4 rounded-2xl border border-[#100d0c]/10 bg-[#faf5f2] p-4 sm:flex-row sm:items-center">
          {activeImageUrl && !imgError && (
            <div className="flex h-36 w-full shrink-0 items-center justify-center rounded-xl border border-[#100d0c]/10 bg-white p-3 sm:h-32 sm:w-36">
              <img
                src={activeImageUrl}
                alt={selectedVariation?.title || baseLiveItem?.title || product.name}
                loading="lazy"
                onError={() => setImgError(true)}
                className="max-h-full max-w-full object-contain"
              />
            </div>
          )}

          <div className="flex-1 space-y-2">
            {showLivePrice ? (
              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className="text-2xl font-black tracking-tight text-[#100d0c]">
                  {activePriceDisplay}
                </span>
                {activeListPrice && activeListPrice !== activePriceDisplay && (
                  <span className="text-sm font-semibold text-[#100d0c]/50 line-through">
                    {activeListPrice}
                  </span>
                )}
                {activeSavingsPct && activeSavingsPct > 0 && (
                  <span className="rounded-full bg-emerald-600 px-2 py-0.5 font-mono text-[11px] font-black text-white">
                    -{activeSavingsPct}%
                  </span>
                )}
                {activeInStock && (
                  <span className="text-xs font-bold text-emerald-700">✓ En stock</span>
                )}
              </div>
            ) : liveLoading ? (
              <div className="h-6 w-40 animate-pulse rounded-lg bg-[#100d0c]/10" />
            ) : null}

            {baseLiveItem?.title && (
              <p className="line-clamp-2 text-xs font-semibold text-[#100d0c]/75">
                Amazon.es: {selectedVariation?.title || baseLiveItem.title}
              </p>
            )}

            {fetchedAtLabel && (
              <p className="text-[11px] text-[#100d0c]/55">
                Precio y disponibilidad actualizados en Amazon.es el {fetchedAtLabel}. Sujetos a
                cambios.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Out of stock amber alert + automatic in-stock alternatives */}
      {region === "ES" && activeOutOfStock && (
        <div className="mt-4 rounded-2xl border border-amber-400/60 bg-amber-50 p-4">
          <p className="flex items-center gap-2 text-xs font-black uppercase tracking-wide text-amber-900">
            <span>⚠️</span>
            <span>Temporalmente sin stock en Amazon.es</span>
          </p>
          {mergedAlternatives.length > 0 && (
            <div className="mt-3 space-y-2">
              <p className="text-xs font-semibold text-amber-900/80">
                Alternativas equivalentes disponibles ahora mismo en stock:
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {mergedAlternatives.map((alt) => (
                  <a
                    key={alt.asin}
                    href={alt.detail_page_url || `https://www.amazon.es/dp/${alt.asin}?tag=charlielingan-21`}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    className="flex items-center gap-3 rounded-xl border border-amber-300/60 bg-white p-2.5 transition-colors hover:border-[#c8101a]"
                  >
                    {(alt.image_medium_url || alt.image_large_url) && (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#100d0c]/10 bg-white p-1">
                        <img
                          src={(alt.image_medium_url || alt.image_large_url)!}
                          alt={alt.title || "Alternativa en stock"}
                          loading="lazy"
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-xs font-bold text-[#100d0c]">
                        {alt.title || alt.asin}
                      </p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                        {alt.price_display && (
                          <span className="font-mono text-xs font-black text-[#c8101a]">
                            {alt.price_display}
                          </span>
                        )}
                        <span className="text-[10px] font-bold text-emerald-700">✓ En stock</span>
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Interactive GetVariations selector */}
      {region === "ES" && variations.length > 1 && (
        <div className="mt-4 rounded-2xl border border-[#100d0c]/10 bg-[#faf5f2] p-3.5">
          <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#100d0c]/65">
            Opciones y variantes disponibles en Amazon.es
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {variations.slice(0, 8).map((v) => {
              const isSelected = (selectedVariation?.asin || baseLiveItem?.asin) === v.asin;
              return (
                <button
                  key={v.asin}
                  type="button"
                  onClick={() => setSelectedVarAsin(v.asin)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-all ${
                    isSelected
                      ? "border-[#c8101a] bg-[#c8101a] text-white shadow-sm"
                      : "border-[#100d0c]/15 bg-white text-[#100d0c] hover:border-[#c8101a]/60"
                  } ${v.is_out_of_stock ? "opacity-60" : ""}`}
                >
                  <span className="max-w-[160px] truncate">{v.label}</span>
                  {v.price_display && (
                    <span
                      className={`font-mono text-[10px] ${
                        isSelected ? "text-white/90" : "text-[#100d0c]/65"
                      }`}
                    >
                      · {v.price_display}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {product.keySpecs && product.keySpecs.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {product.keySpecs.map((spec, idx) => (
            <span
              key={idx}
              className="rounded-lg border border-[#100d0c]/10 bg-[#faf5f2] px-2.5 py-1 font-mono text-xs text-[#100d0c]/85"
            >
              {spec}
            </span>
          ))}
        </div>
      )}

      <p className="mt-4 text-[15px] leading-relaxed text-[#100d0c]/85">{product.analysis}</p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-emerald-900/10 bg-emerald-50/60 p-4">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-900">
            Puntos fuertes
          </p>
          <ul className="mt-2 space-y-1.5 text-sm text-[#100d0c]/85">
            {(product.pros || []).map((pro, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-0.5 font-black text-emerald-700">+</span>
                <span>{pro}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-[#c8101a]/15 bg-[#c8101a]/[0.04] p-4">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#c8101a]">
            A tener en cuenta
          </p>
          <ul className="mt-2 space-y-1.5 text-sm text-[#100d0c]/85">
            {(product.cons || []).map((con, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-0.5 font-black text-[#c8101a]">−</span>
                <span>{con}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#100d0c]/10 pt-4">
        <span className="text-xs font-semibold text-[#100d0c]/60">
          Enlace verificado de afiliado Amazon · Sin coste extra para ti
        </span>
        <AmazonButton
          queryES={product.queryES}
          queryUS={product.queryUS}
          asinES={activeAsin}
          asinUS={product.asinUS}
          hrefOverride={activeHrefOverride}
          regionOverride={region}
          label={showLivePrice ? `Ver en Amazon · ${activePriceDisplay}` : "Ver precio en Amazon"}
        />
      </div>
    </article>
  );
}
