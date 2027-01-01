import type { Metadata } from "next";
import Link from "next/link";
import {
  getFeaturedInformationalArticles,
  getFeaturedTransactionalArticlesWithImages,
  getPublishedArticleIndex,
} from "@/lib/articles";
import { CLUSTERS, LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";
import { SUBTYPE_LABELS } from "@/lib/types";
import RavelStampScrollFilm from "@/components/home/RavelStampScrollFilm";
import RavelStampFormatsSection from "@/components/home/RavelStampFormatsSection";
import StampDesignSimulator from "@/components/StampDesignSimulator";
import AmazonHomeShowcase from "@/components/AmazonHomeShowcase";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `${SITE_DOMAIN} — Simulador de Sellos Personalizados, Comparativas y Estampado`,
  description:
    "Diseña tu sello personalizado, calcula costos de personalización y compara sellos automáticos Trodat, Colop y Shiny, fechadores, numeradores, tintas indelebles y kits de lacre en Amazon.",
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/`,
    title: `${SITE_DOMAIN} — Simulador de Sellos y Comparativas Reales`,
    description:
      "Guía completa en español sobre sellos personalizados, tintas, lacre, relieve en seco y estampado creativo con simulador interactivo y análisis reales en Amazon ES y US.",
  },
};

const HOME_FAQS = [
  {
    q: "¿Qué tamaño de sello automático conviene más para una empresa o autónomo?",
    a: "La medida estándar más vendida para datos fiscales (razón social, CIF/NIF o RUC, dirección y teléfono en 4 o 5 líneas) es 47 × 18 mm, correspondiente al Trodat Printy 4912, Colop Printer 30 o Shiny S-843. Si incluyes logotipo lateral o 6 líneas, sube a 58 × 22 mm (Trodat 4913 / Colop Printer 40).",
  },
  {
    q: "¿Cuál es la diferencia entre Trodat Printy, Colop Printer y Shiny?",
    a: "Las tres marcas son fiables y comparten formatos equivalentes. Trodat Printy destaca por su fabricación climáticamente neutra y cambio limpio de almohadilla Click-Out; Colop Printer sobresale por su amplia ventana de personalización y gama antibacteriana Microban; y Shiny ofrece una excelente relación calidad-precio con mecanismos suaves y repuestos económicos.",
  },
  {
    q: "¿Qué tinta se necesita para estampar bolsas de plástico, vasos take-away o tela?",
    a: "La tinta normal de oficina es base agua y solo seca en papel poroso. Para vasos de plástico PET, vidrio, metal o bolsas satinadas necesitas tinta solvente de secado rápido como Tsukineko StazOn o Noris Color 191/196 con tampón especial. Para ropa escolar y algodón necesitas tinta textil indeleble como Colop Marky o Trodat Clothing Marker.",
  },
  {
    q: "¿Puedo enviar invitaciones de boda con sello de lacre por correo postal sin que se rompan?",
    a: "Sí, siempre que utilices cera de lacre flexible (como J. Herbin flexible o barras para pistola de lacre con polímero elástico) en lugar de lacre rígido antiguo, y protejas la invitación dentro de un sobre exterior rígido o acolchado para que los rodillos clasificadores no despeguen el relieve.",
  },
];

export default function HomePage() {
  const published = getPublishedArticleIndex();
  const featuredWithPhotos = getFeaturedTransactionalArticlesWithImages(20);
  const featuredInfos = getFeaturedInformationalArticles(8);
  const publishedSlugs = published.map((a) => a.slug);

  const countByCluster = new Map<string, number>();
  for (const a of published) {
    countByCluster.set(a.cluster, (countByCluster.get(a.cluster) || 0) + 1);
  }

  const homeSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        alternateName: SITE_DOMAIN,
        inLanguage: "es",
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        founder: {
          "@type": "Person",
          name: LEGAL_OWNER.name,
          alternateName: LEGAL_OWNER.shortName,
          url: `${SITE_URL}/carlos-eden-lingan-borja/`,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeSchema) }}
      />

      {/* 1. Ravel-Style Pinned Scroll-Scrubbed Stamp Film (700svh) + Fixed Red Seal Rail */}
      <RavelStampScrollFilm />

      {/* 2. Ravel-Style Dual Showcase + Self-Drawing Red Ink/Wax Thread */}
      <RavelStampFormatsSection />

      {/* 3. Interactive Custom Stamp Designer & Cost Calculator */}
      <StampDesignSimulator publishedSlugs={publishedSlugs} />

      {/* 3b. Live Amazon ES Flagship Stamps Showcase */}
      <AmazonHomeShowcase />

      {/* 4. Mandatory Visual Gallery: EXCLUSIVELY the 20 Day-1 Transactional Articles with Real WebP Photos */}
      {featuredWithPhotos.length > 0 && (
        <section
          id="analisis-visuales"
          className="relative z-10 scroll-mt-24 bg-[#ece0d8] py-16 sm:py-24"
        >
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                  Rankings y Modelos Estrella · Selección Visual
                </span>
                <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
                  Comparativas con foto real.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
                  Los 20 análisis comerciales clave de nuestra guía: rankings por categoría y
                  pruebas técnicas profundas de Trodat, Colop, Shiny, Reiner, StazOn, J. Herbin,
                  Vaessen y Silhouette en Amazon.
                </p>
              </div>
              <Link href="/guias/" className="more">
                Ver catálogo completo ({published.length} activas)
              </Link>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredWithPhotos.map((item) => (
                <Link
                  key={item.slug}
                  href={`/${item.slug}/`}
                  data-reveal=""
                  className="group flex flex-col overflow-hidden rounded-[1.5rem] border border-[#100d0c]/12 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/55 hover:shadow-xl"
                >
                  <div className="aspect-[3/2] w-full overflow-hidden bg-[#e0d4ce]">
                    <img
                      src={item.image!}
                      alt={item.imageAlt || item.title}
                      width={item.imageWidth || 840}
                      height={item.imageHeight || 560}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <span className="inline-flex rounded-full bg-[#c8101a]/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#c8101a]">
                        {item.transactionalSubtype
                          ? SUBTYPE_LABELS[item.transactionalSubtype]
                          : "Comparativa"}
                      </span>
                      <h3 className="mt-2.5 text-base font-black leading-snug text-[#100d0c] group-hover:text-[#c8101a]">
                        {item.title}
                      </h3>
                    </div>
                    <p className="mt-4 text-xs font-black text-[#0a2a9c] group-hover:text-[#c8101a]">
                      Leer análisis →
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. 8 Thematic Clusters / Silos */}
      <section className="relative z-10 border-t border-[#100d0c]/10 bg-[#f5ede8] py-16 sm:py-24">
        <div className="wrap">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full bg-[#100d0c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#ece0d8]">
              Arquitectura Temática · 8 Especialidades
            </span>
            <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
              Explora por categoría.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
              Cada especialidad agrupa rankings, análisis por modelo exacto, duelos directos y
              tutoriales técnicos de mantenimiento, diseño y fabricación.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CLUSTERS.map((cluster) => (
              <Link
                key={cluster.id}
                href={`/categoria/${cluster.id}/`}
                data-reveal=""
                className="group flex flex-col justify-between rounded-[1.5rem] border border-[#100d0c]/12 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/50 hover:shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-3xl">{cluster.icon}</span>
                    <span className="rounded-full bg-[#ece0d8] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#100d0c]">
                      {countByCluster.get(cluster.id) || 0} guías
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-black leading-snug text-[#100d0c] group-hover:text-[#c8101a]">
                    {cluster.shortName}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#100d0c]/75">
                    {cluster.description}
                  </p>
                </div>
                <p className="mt-4 text-xs font-black text-[#0a2a9c] group-hover:text-[#c8101a]">
                  Abrir especialidad →
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Trending Informational Guides */}
      {featuredInfos.length > 0 && (
        <section className="relative z-10 bg-[#ece0d8] py-16 sm:py-24">
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="inline-flex rounded-full bg-[#0a2a9c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                  Tendencias y Tutoriales Prácticos
                </span>
                <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
                  Guías técnicas de estampado.
                </h2>
              </div>
              <Link href="/guias/" className="more">
                Explorar todas las guías
              </Link>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredInfos.map((info) => (
                <Link
                  key={info.slug}
                  href={`/${info.slug}/`}
                  data-reveal=""
                  className="group flex flex-col justify-between rounded-[1.5rem] border border-[#100d0c]/12 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-[#0a2a9c]/50 hover:shadow-md"
                >
                  <div>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0a2a9c]">
                      Guía Técnica · {info.readTime}
                    </span>
                    <h3 className="mt-2.5 text-base font-black leading-snug text-[#100d0c] group-hover:text-[#c8101a]">
                      {info.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#100d0c]/75">
                      {info.metaDescription}
                    </p>
                  </div>
                  <p className="mt-4 text-xs font-black text-[#100d0c] group-hover:text-[#c8101a]">
                    Leer guía →
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. Home FAQs + E-E-A-T */}
      <section className="relative z-10 border-t border-[#100d0c]/10 bg-[#f5ede8] py-16 sm:py-24">
        <div className="wrap max-w-4xl">
          <h2 className="ravel-h text-4xl sm:text-6xl">Preguntas clave.</h2>
          <div className="mt-8 space-y-3">
            {HOME_FAQS.map((faq, idx) => (
              <details
                key={idx}
                open={idx === 0}
                className="group rounded-2xl border border-[#100d0c]/12 bg-white p-5"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-black text-[#100d0c]">
                  <span>{faq.q}</span>
                  <span className="text-xl text-[#c8101a] transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-[#100d0c]/82">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
