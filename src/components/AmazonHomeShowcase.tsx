"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AmazonButton from "@/components/AmazonButton";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  setUserAmazonRegion,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  fetchAmazonBundleES,
  formatFetchedAtES,
  type AmazonLiveProduct,
} from "@/lib/amazon-creators-client";

interface ShowcaseItem {
  id: string;
  name: string;
  badge: string;
  specLine: string;
  description: string;
  queryES: string;
  queryUS: string;
  guideSlug: string;
}

const FLAGSHIP_STAMPS: ShowcaseItem[] = [
  {
    id: "trodat-4912",
    name: "Trodat Printy 4912 Personalizado",
    badge: "Superventas Oficina",
    specLine: "47 × 18 mm · 4–5 líneas CIF/NIF · Recambio 6/4912",
    description:
      "El sello autoentintable más vendido para autónomos y empresas: cambio limpio Click-Out y miles de impresiones nítidas.",
    queryES: "Trodat Printy 4912 personalizado",
    queryUS: "Trodat Printy 4912 custom stamp",
    guideSlug: "trodat-printy-4912-analisis",
  },
  {
    id: "colop-marky",
    name: "Colop Marky Sello Textil Completo",
    badge: "Ropa Escolar",
    specLine: "Tinta textil indeleble · Hasta 1.000 huellas · Incluye cinta",
    description:
      "Kit completo DIY para marcar uniformes, ropa escolar, mascarillas y libros resistentes a lavados frecuentes.",
    queryES: "Colop Marky sello ropa infantil",
    queryUS: "Colop Marky clothing stamp",
    guideSlug: "colop-marky-sello-textil-analisis",
  },
  {
    id: "trodat-4810",
    name: "Trodat Printy 4810 Mini Fechador",
    badge: "Fechador Top",
    specLine: "Altura 3,8 mm · 12 años de vigencia · Almohadilla 6/4910",
    description:
      "Compacto, ergonómico y exacto para fechar facturas, recibos, almacén y registros administrativos diarios.",
    queryES: "Trodat Printy 4810 fechador",
    queryUS: "Trodat Printy 4810 date stamp",
    guideSlug: "trodat-printy-4810-analisis",
  },
  {
    id: "tsukineko-stazon",
    name: "Tsukineko StazOn Jet Black",
    badge: "Tinta Multi-Superficie",
    specLine: "Tinta solvente secado rápido · Plástico, vidrio y metal",
    description:
      "La tinta de referencia para estampar vasos take-away, bolsas Kraft satinadas, cerámica y packaging sin correrse.",
    queryES: "Tsukineko StazOn Jet Black tampon",
    queryUS: "Tsukineko StazOn Jet Black ink pad",
    guideSlug: "tsukineko-stazon-tinta-solvente-analisis",
  },
];

export default function AmazonHomeShowcase() {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [liveByQuery, setLiveByQuery] = useState<Record<string, AmazonLiveProduct | null>>({});
  const [loading, setLoading] = useState(false);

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
    if (region !== "ES") return;
    let active = true;
    setLoading(true);
    fetchAmazonBundleES({
      searchQueries: FLAGSHIP_STAMPS.map((s) => s.queryES),
    })
      .then((bundle) => {
        if (!active || !bundle.ok) return;
        const map: Record<string, AmazonLiveProduct | null> = {};
        for (const item of FLAGSHIP_STAMPS) {
          const hits = bundle.searches[item.queryES] || [];
          map[item.queryES] =
            hits.find((h) => h.in_stock && !h.is_out_of_stock) || hits[0] || null;
        }
        setLiveByQuery(map);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [region]);

  const latestFetchedAt =
    region === "ES"
      ? (() => {
          for (const item of Object.values(liveByQuery)) {
            if (item?.price_display && item.fetched_at) {
              return formatFetchedAtES(item.fetched_at);
            }
          }
          return null;
        })()
      : null;

  return (
    <section
      id="vitrina-amazon"
      className="relative z-10 scroll-mt-24 border-t border-[#100d0c]/10 bg-[#f5ede8] py-16 sm:py-24"
    >
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full bg-[#100d0c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#ece0d8]">
              Selección Viva en Amazon · Top Estampado
            </span>
            <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
              Sellos y tintas estrella.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
              Cuatro referencias clave de nuestro catálogo técnico para oficina, ropa escolar,
              fechado y superficies no porosas con disponibilidad consultada en tiempo real.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 rounded-full border border-[#100d0c]/15 bg-white p-1 text-xs font-bold shadow-xs">
            <button
              type="button"
              onClick={() => setUserAmazonRegion("ES")}
              className={`rounded-full px-3 py-1.5 transition-colors ${
                region === "ES"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#100d0c]/70 hover:text-[#100d0c]"
              }`}
            >
              🇪🇸 Amazon España
            </button>
            <button
              type="button"
              onClick={() => setUserAmazonRegion("US")}
              className={`rounded-full px-3 py-1.5 transition-colors ${
                region === "US"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#100d0c]/70 hover:text-[#100d0c]"
              }`}
            >
              🌎 USA / Latam
            </button>
          </div>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FLAGSHIP_STAMPS.map((item) => {
            const live = region === "ES" ? liveByQuery[item.queryES] || null : null;
            const img = live?.image_large_url || live?.image_medium_url || null;
            const showLivePrice = Boolean(region === "ES" && live?.price_display);

            return (
              <article
                key={item.id}
                className="flex flex-col justify-between overflow-hidden rounded-[1.5rem] border border-[#100d0c]/12 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/50 hover:shadow-xl"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex rounded-full bg-[#c8101a]/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#c8101a]">
                      {item.badge}
                    </span>
                    {showLivePrice && live?.savings_percentage && live.savings_percentage > 0 && (
                      <span className="rounded-full bg-emerald-600 px-2 py-0.5 font-mono text-[10px] font-black text-white">
                        -{live.savings_percentage}%
                      </span>
                    )}
                  </div>

                  {region === "ES" && (img || loading) && (
                    <div className="mt-3 flex h-40 w-full items-center justify-center rounded-xl border border-[#100d0c]/10 bg-white p-3">
                      {img ? (
                        <img
                          src={img}
                          alt={live?.title || item.name}
                          loading="lazy"
                          className="max-h-full max-w-full object-contain"
                        />
                      ) : (
                        <div className="h-24 w-24 animate-pulse rounded-lg bg-[#ece0d8]" />
                      )}
                    </div>
                  )}

                  <h3 className="mt-3.5 text-lg font-black leading-snug text-[#100d0c]">
                    {item.name}
                  </h3>
                  <p className="mt-1 font-mono text-[11px] font-semibold text-[#0a2a9c]">
                    {item.specLine}
                  </p>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#100d0c]/75">
                    {item.description}
                  </p>

                  {showLivePrice && live && (
                    <div className="mt-3.5 flex flex-wrap items-baseline gap-2 border-t border-[#100d0c]/10 pt-3">
                      <span className="text-xl font-black text-[#100d0c]">
                        {live.price_display}
                      </span>
                      {live.list_price_display &&
                        live.list_price_display !== live.price_display && (
                          <span className="text-xs font-semibold text-[#100d0c]/45 line-through">
                            {live.list_price_display}
                          </span>
                        )}
                      {live.is_out_of_stock ? (
                        <span className="text-[11px] font-bold text-amber-700">
                          Sin stock temporal
                        </span>
                      ) : live.in_stock ? (
                        <span className="text-[11px] font-bold text-emerald-700">✓ En stock</span>
                      ) : null}
                    </div>
                  )}
                </div>

                <div className="mt-4 space-y-2.5 pt-2">
                  <AmazonButton
                    queryES={item.queryES}
                    queryUS={item.queryUS}
                    asinES={live?.asin}
                    hrefOverride={live?.detail_page_url}
                    regionOverride={region}
                    label={showLivePrice ? "Ver oferta en Amazon" : "Ver precio en Amazon"}
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-[#c8101a] px-4 py-2 text-xs font-black text-white transition-all hover:bg-[#a90c15]"
                  />
                  <Link
                    href={`/${item.guideSlug}/`}
                    className="block text-center text-xs font-bold text-[#0a2a9c] underline-offset-4 hover:text-[#c8101a] hover:underline"
                  >
                    Leer análisis técnico completo →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {latestFetchedAt && (
          <p className="mt-5 text-xs text-[#100d0c]/60">
            Precios y disponibilidad de Amazon España actualizados el {latestFetchedAt}. Sujetos a
            cambios. Enlaces de afiliado sin coste extra.
          </p>
        )}
      </div>
    </section>
  );
}
