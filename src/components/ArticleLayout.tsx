import Link from "next/link";
import ReadingProgress from "@/components/ReadingProgress";
import AmazonLiveComparisonBlock from "@/components/AmazonLiveComparisonBlock";
import { getClusterById, LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";
import { SUBTYPE_LABELS, type ArticleCardDTO, type ArticleData, type ArticleTable } from "@/lib/types";

const STATIC_PRICE_HEADER_RE =
  /^(?:rango de precio|precio aproximado|precio orientativo|costo orientativo|coste orientativo|precio estimado|precio)$/i;

function sanitizeComparisonTable(table?: ArticleTable): ArticleTable | null {
  if (!table || !table.headers?.length || !table.rows?.length) return null;
  const keepIndexes = table.headers
    .map((h, i) => ({ h: h.trim(), i }))
    .filter(({ h, i }) => {
      if (STATIC_PRICE_HEADER_RE.test(h)) return false;
      if (/precio|coste|costo/i.test(h)) {
        const hasStaticCurrency = table.rows.some((r) => /[€$]/.test(String(r[i] || "")));
        if (hasStaticCurrency) return false;
      }
      return true;
    })
    .map(({ i }) => i);

  if (keepIndexes.length === 0) return null;
  return {
    caption: table.caption,
    headers: keepIndexes.map((i) => table.headers[i]),
    rows: table.rows.map((row) => keepIndexes.map((i) => row[i] ?? "")),
  };
}

function slugifyId(text: string, idx: number): string {
  const base = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return base || `seccion-${idx + 1}`;
}

export default function ArticleLayout({
  article,
  related,
  isPublished,
}: {
  article: ArticleData;
  related: ArticleCardDTO[];
  isPublished: boolean;
}) {
  const cluster = getClusterById(article.cluster);
  const cleanComparisonTable = sanitizeComparisonTable(article.comparisonTable);
  const showImage = Boolean(
    article.type === "transactional" && article.requiresImage && article.image
  );

  const tocItems: { id: string; label: string }[] = [];
  if (cleanComparisonTable?.rows?.length) {
    tocItems.push({ id: "tabla-comparativa", label: "Tabla comparativa rápida" });
  }
  if (article.products && article.products.length > 0) {
    tocItems.push({
      id: "modelos-analizados",
      label:
        article.type === "transactional"
          ? article.transactionalSubtype === "single-product"
            ? "Análisis técnico y alternativas en Amazon"
            : article.transactionalSubtype === "vs-comparison"
              ? "Modelos enfrentados cara a cara"
              : "Mejores modelos recomendados en Amazon"
          : "Producto recomendado en Amazon",
    });
  }
  article.sections.forEach((sec, idx) => {
    tocItems.push({ id: sec.id || slugifyId(sec.heading, idx), label: sec.heading });
  });
  if (article.buyersGuide?.heading) {
    tocItems.push({ id: "guia-de-compra", label: article.buyersGuide.heading });
  }
  if (article.faqs?.length) {
    tocItems.push({ id: "preguntas-frecuentes", label: "Preguntas frecuentes" });
  }

  const canonicalUrl = `${SITE_URL}/${article.slug}/`;
  const schemaGraph: Record<string, unknown>[] = [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE_URL}/` },
        ...(cluster
          ? [
              {
                "@type": "ListItem",
                position: 2,
                name: cluster.shortName,
                item: `${SITE_URL}/categoria/${cluster.id}/`,
              },
              { "@type": "ListItem", position: 3, name: article.title, item: canonicalUrl },
            ]
          : [{ "@type": "ListItem", position: 2, name: article.title, item: canonicalUrl }]),
      ],
    },
    {
      "@type": "Article",
      headline: article.title,
      description: article.metaDescription,
      inLanguage: "es",
      datePublished: article.publishedAt || article.releaseAt,
      dateModified: article.updatedAt || article.releaseAt,
      mainEntityOfPage: canonicalUrl,
      ...(showImage && article.image ? { image: [`${SITE_URL}${article.image}`] } : {}),
      author: {
        "@type": "Person",
        name: LEGAL_OWNER.name,
        alternateName: LEGAL_OWNER.shortName,
        url: `${SITE_URL}/carlos-eden-lingan-borja/`,
      },
      publisher: {
        "@type": "Organization",
        name: SITE_NAME,
        url: `${SITE_URL}/`,
      },
    },
  ];

  if (article.type === "transactional" && article.products && article.products.length >= 2) {
    schemaGraph.push({
      "@type": "ItemList",
      name: article.title,
      numberOfItems: article.products.length,
      itemListElement: article.products.map((prod, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: prod.name,
      })),
    });
  }

  const schema = {
    "@context": "https://schema.org",
    "@graph": schemaGraph,
  };

  return (
    <>
      <ReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <article className="pb-20 pt-28 sm:pt-32">
        <div className="wrap max-w-4xl">
          <nav
            aria-label="Ruta de navegación"
            className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#100d0c]/65"
          >
            <Link href="/" className="hover:text-[#c8101a]">
              Inicio
            </Link>
            <span>/</span>
            {cluster && (
              <>
                <Link href={`/categoria/${cluster.id}/`} className="hover:text-[#c8101a]">
                  {cluster.shortName}
                </Link>
                <span>/</span>
              </>
            )}
            <span className="text-[#100d0c] line-clamp-1">{article.title}</span>
          </nav>

          <header
            className={`mt-5 rounded-[2rem] border border-[#100d0c]/12 ${
              showImage
                ? "overflow-hidden bg-white shadow-sm"
                : "bg-gradient-to-br from-[#100d0c] via-[#1c1614] to-[#281b18] p-7 text-[#ece0d8] sm:p-11"
            }`}
          >
            <div className={showImage ? "p-6 sm:p-9" : ""}>
              <div className="flex flex-wrap items-center gap-2">
                {cluster && (
                  <Link
                    href={`/categoria/${cluster.id}/`}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider ${
                      showImage
                        ? "bg-[#100d0c] text-[#ece0d8]"
                        : "bg-[#c8101a] text-white"
                    }`}
                  >
                    <span>{cluster.icon}</span>
                    <span>{cluster.shortName}</span>
                  </Link>
                )}
                {article.transactionalSubtype && (
                  <span
                    className={`inline-flex rounded-full px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider ${
                      showImage
                        ? "bg-[#c8101a]/12 text-[#c8101a]"
                        : "bg-white/12 text-[#ece0d8]"
                    }`}
                  >
                    {SUBTYPE_LABELS[article.transactionalSubtype]}
                  </span>
                )}
                {!isPublished && (
                  <span className="inline-flex rounded-full bg-amber-500/20 px-3 py-1 font-mono text-[11px] font-bold text-amber-300">
                    Programado · {article.releaseAt}
                  </span>
                )}
              </div>

              <h1
                className={`mt-4 font-black tracking-[-0.045em] leading-[1.02] text-3xl sm:text-5xl ${
                  showImage ? "text-[#100d0c]" : "text-white"
                }`}
              >
                {article.title}
              </h1>

              <p
                className={`mt-4 text-base leading-relaxed sm:text-lg ${
                  showImage ? "text-[#100d0c]/75" : "text-[#ece0d8]/85"
                }`}
              >
                {article.metaDescription}
              </p>

              <div
                className={`mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t pt-4 text-xs font-semibold ${
                  showImage
                    ? "border-[#100d0c]/10 text-[#100d0c]/65"
                    : "border-white/15 text-[#ece0d8]/70"
                }`}
              >
                <span>
                  Por{" "}
                  <Link
                    href="/carlos-eden-lingan-borja/"
                    className={
                      showImage
                        ? "font-bold text-[#100d0c] underline decoration-[#c8101a]"
                        : "font-bold text-white underline decoration-[#c8101a]"
                    }
                  >
                    Equipo Editorial {SITE_NAME}
                  </Link>
                </span>
                <span>Actualizado: {article.updatedAt || article.releaseAt}</span>
                <span>{article.readTime}</span>
              </div>

              {article.stampSpecBadge && (
                <div className="mt-5 grid gap-2.5 sm:grid-cols-3">
                  {article.stampSpecBadge.impressionSize && (
                    <div
                      className={`rounded-xl px-3.5 py-2.5 text-xs ${
                        showImage
                          ? "bg-[#f5ede8] text-[#100d0c]"
                          : "bg-white/8 text-[#ece0d8]"
                      }`}
                    >
                      <span className="block font-mono text-[10px] uppercase opacity-65">
                        Formato / Medida
                      </span>
                      <strong className="font-bold">
                        {article.stampSpecBadge.impressionSize}
                      </strong>
                    </div>
                  )}
                  {article.stampSpecBadge.replacementPad && (
                    <div
                      className={`rounded-xl px-3.5 py-2.5 text-xs ${
                        showImage
                          ? "bg-[#f5ede8] text-[#100d0c]"
                          : "bg-white/8 text-[#ece0d8]"
                      }`}
                    >
                      <span className="block font-mono text-[10px] uppercase opacity-65">
                        Recambio / Tinta
                      </span>
                      <strong className="font-bold">
                        {article.stampSpecBadge.replacementPad}
                      </strong>
                    </div>
                  )}
                  {article.stampSpecBadge.idealSurface && (
                    <div
                      className={`rounded-xl px-3.5 py-2.5 text-xs ${
                        showImage
                          ? "bg-[#f5ede8] text-[#100d0c]"
                          : "bg-white/8 text-[#ece0d8]"
                      }`}
                    >
                      <span className="block font-mono text-[10px] uppercase opacity-65">
                        Superficie Óptima
                      </span>
                      <strong className="font-bold">
                        {article.stampSpecBadge.idealSurface}
                      </strong>
                    </div>
                  )}
                </div>
              )}
            </div>

            {showImage && article.image && (
              <figure className="border-t border-[#100d0c]/10 bg-[#e0d4ce]">
                <img
                  src={article.image}
                  alt={article.imageAlt || article.title}
                  width={article.imageWidth || 840}
                  height={article.imageHeight || 560}
                  className="h-auto w-full object-cover"
                />
              </figure>
            )}
          </header>

          <div className="mt-5 rounded-2xl border border-[#100d0c]/10 bg-[#f6eee9] px-5 py-3 text-xs leading-relaxed text-[#100d0c]/75">
            <strong>Transparencia editorial:</strong> analizamos medidas milimétricas, recambios
            y tintas reales en Amazon España y Amazon USA/Latam. Si compras mediante nuestros
            enlaces de afiliado, {SITE_DOMAIN} puede recibir una comisión sin coste adicional para
            ti.{" "}
            <Link href="/aviso-afiliados-amazon/" className="font-bold text-[#c8101a] underline">
              Más información
            </Link>
            .
          </div>

          <section className="mt-6 rounded-[1.75rem] border-l-4 border-[#c8101a] bg-white p-6 shadow-sm sm:p-7">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
              {article.type === "transactional"
                ? "Veredicto Rápido de Estampación"
                : "Respuesta Directa y Claves"}
            </p>
            <p className="mt-2.5 text-base leading-relaxed text-[#100d0c] sm:text-[17px]">
              {article.directAnswer}
            </p>
          </section>

          {tocItems.length > 0 && (
            <nav
              aria-label="Índice del artículo"
              className="mt-6 rounded-[1.5rem] border border-[#100d0c]/12 bg-[#f5ede8] p-5 sm:p-6"
            >
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#100d0c]/70">
                Contenido de esta guía
              </p>
              <ol className="mt-3 grid gap-1.5 text-sm sm:grid-cols-2">
                {tocItems.map((item, idx) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="inline-flex items-baseline gap-2 text-[#100d0c]/85 transition-colors hover:text-[#c8101a]"
                    >
                      <span className="font-mono text-xs font-bold text-[#c8101a]">
                        {String(idx + 1).padStart(2, "0")}.
                      </span>
                      <span className="underline-offset-2 hover:underline">{item.label}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          {cleanComparisonTable && cleanComparisonTable.rows.length > 0 && (
            <section id="tabla-comparativa" className="mt-10 scroll-mt-24">
              <h2 className="text-2xl font-black tracking-tight text-[#100d0c] sm:text-3xl">
                {cleanComparisonTable.caption || "Tabla comparativa rápida"}
              </h2>
              <div className="mt-4 overflow-x-auto rounded-2xl border border-[#100d0c]/15 bg-white shadow-sm">
                <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="bg-[#100d0c] text-[#ece0d8]">
                      {cleanComparisonTable.headers.map((h, i) => (
                        <th key={i} className="px-4 py-3.5 font-mono text-xs uppercase tracking-wide">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#100d0c]/10">
                    {cleanComparisonTable.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-[#faf5f2]">
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className={`px-4 py-3 ${
                              cIdx === 0 ? "font-black text-[#100d0c]" : "text-[#100d0c]/85"
                            }`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {article.products && article.products.length > 0 && (
            <AmazonLiveComparisonBlock
              products={article.products}
              heading={
                article.type === "transactional"
                  ? article.transactionalSubtype === "single-product"
                    ? "Ficha del modelo y alternativas reales en Amazon"
                    : article.transactionalSubtype === "vs-comparison"
                      ? "Modelos enfrentados en detalle"
                      : "Análisis individual de los mejores modelos en Amazon"
                  : "Producto recomendado en Amazon para aplicar esta guía"
              }
            />
          )}

          <div className="mt-12 space-y-10">
            {article.sections.map((sec, idx) => {
              const secId = sec.id || slugifyId(sec.heading, idx);
              return (
                <section key={secId} id={secId} className="scroll-mt-24 space-y-4">
                  {sec.level === 3 ? (
                    <h3 className="text-xl font-black tracking-tight text-[#100d0c] sm:text-2xl">
                      {sec.heading}
                    </h3>
                  ) : (
                    <h2 className="text-2xl font-black tracking-tight text-[#100d0c] sm:text-3xl">
                      {sec.heading}
                    </h2>
                  )}

                  {(sec.paragraphs || []).map((p, pIdx) => (
                    <p
                      key={pIdx}
                      className="text-[16.5px] leading-[1.72] text-[#100d0c]/88"
                    >
                      {p}
                    </p>
                  ))}

                  {sec.bullets && sec.bullets.length > 0 && (
                    <ul className="space-y-2 rounded-2xl border border-[#100d0c]/10 bg-white p-5 text-[15.5px] text-[#100d0c]/88">
                      {sec.bullets.map((b, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-2.5">
                          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#c8101a]" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {sec.callout && (
                    <aside className="rounded-2xl border border-[#0a2a9c]/20 bg-[#0a2a9c]/[0.06] p-5">
                      <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#0a2a9c]">
                        {sec.callout.label}
                      </p>
                      <p className="mt-1.5 text-[15px] leading-relaxed text-[#100d0c]/90">
                        {sec.callout.text}
                      </p>
                    </aside>
                  )}

                  {sec.table && sec.table.rows.length > 0 && (
                    <div className="overflow-x-auto rounded-2xl border border-[#100d0c]/15 bg-white">
                      <table className="w-full min-w-[520px] border-collapse text-left text-sm">
                        <thead>
                          <tr className="bg-[#100d0c] text-[#ece0d8]">
                            {sec.table.headers.map((h, hIdx) => (
                              <th key={hIdx} className="px-4 py-3 font-mono text-xs uppercase">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#100d0c]/10">
                          {sec.table.rows.map((row, rIdx) => (
                            <tr key={rIdx} className="hover:bg-[#faf5f2]">
                              {row.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className={`px-4 py-3 ${
                                    cIdx === 0 ? "font-bold text-[#100d0c]" : "text-[#100d0c]/85"
                                  }`}
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              );
            })}
          </div>

          {article.buyersGuide && (
            <section
              id="guia-de-compra"
              className="mt-12 scroll-mt-24 rounded-[1.75rem] border border-[#100d0c]/12 bg-white p-6 shadow-sm sm:p-8 space-y-4"
            >
              <h2 className="text-2xl font-black tracking-tight text-[#100d0c] sm:text-3xl">
                {article.buyersGuide.heading}
              </h2>
              {article.buyersGuide.paragraphs.map((p, idx) => (
                <p key={idx} className="text-[16px] leading-[1.7] text-[#100d0c]/85">
                  {p}
                </p>
              ))}
              <div className="pt-2">
                <Link
                  href="/simulador/"
                  className="inline-flex items-center gap-2 rounded-full bg-[#100d0c] px-5 py-2.5 text-sm font-black text-[#ece0d8] transition-colors hover:bg-[#c8101a] hover:text-white"
                >
                  Visualizar medidas y costos en el Simulador de Sellos →
                </Link>
              </div>
            </section>
          )}

          {article.faqs && article.faqs.length > 0 && (
            <section id="preguntas-frecuentes" className="mt-12 scroll-mt-24 space-y-4">
              <h2 className="text-2xl font-black tracking-tight text-[#100d0c] sm:text-3xl">
                Preguntas frecuentes
              </h2>
              <div className="space-y-3">
                {article.faqs.map((faq, idx) => (
                  <details
                    key={idx}
                    open={idx === 0}
                    className="group rounded-2xl border border-[#100d0c]/12 bg-white p-5"
                  >
                    <summary className="cursor-pointer list-none font-black text-[#100d0c] flex items-center justify-between gap-4">
                      <span>{faq.question}</span>
                      <span className="text-xl text-[#c8101a] transition-transform group-open:rotate-45">
                        +
                      </span>
                    </summary>
                    <p className="mt-3 text-[15.5px] leading-relaxed text-[#100d0c]/82">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          )}

          <aside className="mt-12 rounded-[1.75rem] border border-[#100d0c]/12 bg-[#f5ede8] p-6 sm:p-7">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
              Autoría y Metodología Verificada
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#100d0c]/85">
              Artículo revisado por el equipo técnico de <strong>{SITE_DOMAIN}</strong>, bajo la
              dirección editorial de{" "}
              <Link
                href="/carlos-eden-lingan-borja/"
                className="font-black text-[#100d0c] underline decoration-[#c8101a]"
              >
                {LEGAL_OWNER.name}
              </Link>
              . Contrastamos medidas de placa en milímetros, códigos de recambio oficial (Trodat,
              Colop, Shiny), química de tintas (agua, solvente, textil, alimentaria) y stock real
              en Amazon España y Amazon USA/Latinoamérica.{" "}
              <Link href="/sobre-nosotros/" className="font-bold text-[#0a2a9c] underline">
                Conoce cómo evaluamos sellos y equipos
              </Link>
              .
            </p>
          </aside>

          {related.length > 0 && (
            <section className="mt-14 space-y-5">
              <h2 className="text-2xl font-black tracking-tight text-[#100d0c]">
                Guías y análisis relacionados en esta categoría
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/${item.slug}/`}
                    className="group flex flex-col justify-between rounded-2xl border border-[#100d0c]/12 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-[#c8101a]/50 hover:shadow-md"
                  >
                    <div>
                      <span className="inline-flex rounded-full bg-[#ece0d8] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#100d0c]">
                        {item.transactionalSubtype
                          ? SUBTYPE_LABELS[item.transactionalSubtype]
                          : "Guía Técnica"}
                      </span>
                      <h3 className="mt-2.5 text-base font-black leading-snug text-[#100d0c] group-hover:text-[#c8101a]">
                        {item.title}
                      </h3>
                    </div>
                    <p className="mt-3 text-xs font-bold text-[#0a2a9c]">Leer artículo →</p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    </>
  );
}
