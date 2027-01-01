"use client";

import { useEffect, useMemo, useState } from "react";
import AmazonButton from "@/components/AmazonButton";
import AmazonProductCard from "@/components/AmazonProductCard";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  setUserAmazonRegion,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  fetchAmazonBundleES,
  fetchAmazonVariationsES,
  formatFetchedAtES,
  type AmazonLiveProduct,
  type AmazonVariationItem,
} from "@/lib/amazon-creators-client";
import type { ArticleProduct } from "@/lib/types";

interface ResolvedSlot {
  liveItem: AmazonLiveProduct | null;
  alternatives: AmazonLiveProduct[];
}

export default function AmazonLiveComparisonBlock({
  products,
  heading,
}: {
  products: ArticleProduct[];
  heading: string;
}) {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [loading, setLoading] = useState(false);
  const [slots, setSlots] = useState<Record<number, ResolvedSlot>>({});
  const [variationsByAsin, setVariationsByAsin] = useState<
    Record<string, AmazonVariationItem[]>
  >({});

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);
    return () => window.removeEventListener(REGION_EVENT, onRegion);
  }, []);

  useEffect(() => {
    if (region !== "ES" || products.length === 0) return;
    let active = true;
    setLoading(true);

    const asins = products
      .map((p) => p.asinES)
      .filter((a): a is string => Boolean(a));
    const searchQueries = products
      .map((p) => p.queryES)
      .filter((q): q is string => Boolean(q));
    const firstAsin = asins[0];

    fetchAmazonBundleES({
      asins,
      searchQueries,
      variationAsin: firstAsin,
    })
      .then((bundle) => {
        if (!active) return;
        const nextSlots: Record<number, ResolvedSlot> = {};
        const matchedAsins: string[] = [];

        products.forEach((prod, idx) => {
          const byAsin = prod.asinES
            ? bundle.items[prod.asinES.toUpperCase()] || null
            : null;
          const searchHits = prod.queryES ? bundle.searches[prod.queryES] || [] : [];
          const primary =
            byAsin ||
            searchHits.find((h) => h.in_stock && !h.is_out_of_stock) ||
            searchHits[0] ||
            null;
          const alternatives = searchHits.filter(
            (h) => h.asin !== primary?.asin && h.in_stock && !h.is_out_of_stock
          );
          nextSlots[idx] = { liveItem: primary, alternatives };
          if (primary?.asin && !matchedAsins.includes(primary.asin)) {
            matchedAsins.push(primary.asin);
          }
        });

        setSlots(nextSlots);

        if (firstAsin && bundle.variations.length > 1) {
          setVariationsByAsin((prev) => ({
            ...prev,
            [firstAsin.toUpperCase()]: bundle.variations,
          }));
        }

        // Fetch variations for up to the first 3 matched ASINs so GetVariations works seamlessly
        const toFetchVars = matchedAsins
          .filter((a) => a !== firstAsin?.toUpperCase())
          .slice(0, 3);
        toFetchVars.forEach((asin) => {
          fetchAmazonVariationsES(asin).then((res) => {
            if (active && res.variations.length > 1) {
              setVariationsByAsin((prev) => ({
                ...prev,
                [asin]: res.variations,
              }));
            }
          });
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [region, products]);

  const anyLivePriceES = useMemo(() => {
    if (region !== "ES") return false;
    return Object.values(slots).some((s) => Boolean(s.liveItem?.price_display));
  }, [region, slots]);

  const latestFetchedAt = useMemo(() => {
    if (!anyLivePriceES) return null;
    for (const s of Object.values(slots)) {
      if (s.liveItem?.fetched_at) {
        const fmt = formatFetchedAtES(s.liveItem.fetched_at);
        if (fmt) return fmt;
      }
    }
    return null;
  }, [anyLivePriceES, slots]);

  return (
    <section id="modelos-analizados" className="mt-12 scroll-mt-24 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-black tracking-tight text-[#100d0c] sm:text-3xl">
            {heading}
          </h2>
          <p className="text-xs font-semibold text-[#100d0c]/65">
            {region === "ES"
              ? "Datos verificados de Amazon España (EUR) · Enlaces de afiliado sin coste extra"
              : "Enlaces verificados para Amazon USA / Latinoamérica"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {products.length > 1 && (
            <div
              role="tablist"
              aria-label="Modo de visualización de productos"
              className="inline-flex items-center rounded-full border border-[#100d0c]/15 bg-white p-1 text-xs font-bold shadow-xs"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "cards"}
                onClick={() => setViewMode("cards")}
                className={`rounded-full px-3.5 py-1.5 transition-colors ${
                  viewMode === "cards"
                    ? "bg-[#c8101a] text-white"
                    : "text-[#100d0c]/75 hover:text-[#100d0c]"
                }`}
              >
                Tarjetas
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "table"}
                onClick={() => setViewMode("table")}
                className={`rounded-full px-3.5 py-1.5 transition-colors ${
                  viewMode === "table"
                    ? "bg-[#c8101a] text-white"
                    : "text-[#100d0c]/75 hover:text-[#100d0c]"
                }`}
              >
                Tabla Comparativa
              </button>
            </div>
          )}

          <div className="inline-flex items-center gap-1 rounded-full border border-[#100d0c]/12 bg-[#ece0d8]/80 p-1 text-[11px] font-bold">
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
      </div>

      {viewMode === "cards" ? (
        <div className="space-y-5">
          {products.map((prod, idx) => {
            const slot = slots[idx];
            const liveItem = slot?.liveItem || null;
            const vars = liveItem?.asin ? variationsByAsin[liveItem.asin] || [] : [];
            return (
              <AmazonProductCard
                key={`${prod.name}-${idx}`}
                product={prod}
                index={idx}
                region={region}
                liveItem={liveItem}
                liveAlternatives={slot?.alternatives || []}
                liveVariations={vars}
                liveLoading={loading}
                managed
              />
            );
          })}
        </div>
      ) : (
        <div className="overflow-hidden rounded-[1.5rem] border border-[#100d0c]/15 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="bg-[#100d0c] text-[#ece0d8]">
                  <th className="px-4 py-3.5 font-mono text-xs uppercase tracking-wide">
                    Modelo
                  </th>
                  <th className="px-4 py-3.5 font-mono text-xs uppercase tracking-wide">
                    Ideal para
                  </th>
                  <th className="px-4 py-3.5 font-mono text-xs uppercase tracking-wide">
                    Claves técnicas
                  </th>
                  {anyLivePriceES && (
                    <th className="px-4 py-3.5 font-mono text-xs uppercase tracking-wide">
                      Amazon.es
                    </th>
                  )}
                  <th className="px-4 py-3.5 font-mono text-xs uppercase tracking-wide text-right">
                    Enlace
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#100d0c]/10">
                {products.map((prod, idx) => {
                  const slot = slots[idx];
                  const live = region === "ES" ? slot?.liveItem || null : null;
                  const img = live?.image_medium_url || live?.image_large_url || null;
                  const hasLivePrice = Boolean(region === "ES" && live?.price_display);

                  return (
                    <tr key={`${prod.name}-${idx}`} className="align-top hover:bg-[#faf5f2]">
                      <td className="px-4 py-4">
                        <div className="flex items-start gap-3">
                          {img && (
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#100d0c]/10 bg-white p-1">
                              <img
                                src={img}
                                alt={prod.name}
                                loading="lazy"
                                className="max-h-full max-w-full object-contain"
                              />
                            </div>
                          )}
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#100d0c] font-mono text-[10px] font-bold text-[#ece0d8]">
                                {idx + 1}
                              </span>
                              {prod.badge && (
                                <span className="rounded-full bg-[#c8101a]/10 px-2 py-0.5 text-[10px] font-bold text-[#c8101a]">
                                  {prod.badge}
                                </span>
                              )}
                            </div>
                            <p className="font-black text-[#100d0c] leading-snug">{prod.name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-xs leading-relaxed text-[#100d0c]/85">
                        {prod.bestFor}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-1.5">
                          {(prod.keySpecs || []).slice(0, 3).map((s, i) => (
                            <span
                              key={i}
                              className="rounded-md border border-[#100d0c]/10 bg-[#faf5f2] px-2 py-0.5 font-mono text-[11px] text-[#100d0c]/80"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </td>
                      {anyLivePriceES && (
                        <td className="px-4 py-4 whitespace-nowrap">
                          {hasLivePrice && live ? (
                            <div className="space-y-1">
                              <div className="flex items-center gap-1.5">
                                <span className="text-base font-black text-[#100d0c]">
                                  {live.price_display}
                                </span>
                                {live.savings_percentage && live.savings_percentage > 0 && (
                                  <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 font-mono text-[10px] font-black text-white">
                                    -{live.savings_percentage}%
                                  </span>
                                )}
                              </div>
                              {live.list_price_display &&
                                live.list_price_display !== live.price_display && (
                                  <p className="text-[11px] text-[#100d0c]/45 line-through">
                                    {live.list_price_display}
                                  </p>
                                )}
                              {live.is_out_of_stock ? (
                                <p className="text-[11px] font-bold text-amber-700">
                                  Temporalmente sin stock
                                </p>
                              ) : live.in_stock ? (
                                <p className="text-[11px] font-bold text-emerald-700">
                                  ✓ En stock
                                </p>
                              ) : null}
                            </div>
                          ) : (
                            <span className="text-xs font-semibold text-[#100d0c]/50">
                              Consultar en Amazon
                            </span>
                          )}
                        </td>
                      )}
                      <td className="px-4 py-4 text-right whitespace-nowrap">
                        <AmazonButton
                          queryES={prod.queryES}
                          queryUS={prod.queryUS}
                          asinES={live?.asin || prod.asinES}
                          asinUS={prod.asinUS}
                          hrefOverride={live?.detail_page_url}
                          regionOverride={region}
                          label="Ver oferta"
                          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-[#c8101a] px-4 py-2 text-xs font-black text-white transition-all hover:bg-[#a90c15]"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {latestFetchedAt && (
            <div className="border-t border-[#100d0c]/10 bg-[#faf5f2] px-4 py-2.5 text-[11px] text-[#100d0c]/60">
              Precios y disponibilidad de Amazon.es actualizados el {latestFetchedAt}. Sujetos a
              cambios en el momento de la compra.
            </div>
          )}
        </div>
      )}
    </section>
  );
}
