import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedArticleIndex } from "@/lib/articles";
import { CLUSTERS, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Mapa del Sitio HTML | ${SITE_DOMAIN}`,
  description: `Índice HTML completo de páginas principales, especialidades y artículos activos publicados en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/mapa-del-sitio/` },
};

export default function MapaDelSitioPage() {
  const published = getPublishedArticleIndex();

  return (
    <section className="pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-5xl space-y-10">
        <div className="rounded-[2rem] bg-[#100d0c] p-7 text-[#ece0d8] sm:p-10">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
            Rastreo HTML Limpio
          </span>
          <h1 className="mt-4 text-3xl font-black tracking-[-0.045em] text-white sm:text-5xl">
            Mapa del Sitio de {SITE_DOMAIN}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#ece0d8]/80">
            Acceso directo a todas las secciones, hubs temáticos y {published.length} artículos
            activos e indexables hoy en nuestra plataforma.
          </p>
        </div>

        <div className="rounded-[1.75rem] border border-[#100d0c]/12 bg-white p-6 sm:p-8">
          <h2 className="text-xl font-black text-[#100d0c]">Páginas Principales y Legales</h2>
          <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
            <li><Link href="/" className="font-bold text-[#0a2a9c] hover:text-[#c8101a]">Inicio ({SITE_DOMAIN})</Link></li>
            <li><Link href="/simulador/" className="font-bold text-[#0a2a9c] hover:text-[#c8101a]">Simulador Interactivo de Sellos</Link></li>
            <li><Link href="/guias/" className="font-bold text-[#0a2a9c] hover:text-[#c8101a]">Todas las Guías y Comparativas</Link></li>
            <li><Link href="/carlos-eden-lingan-borja/" className="font-bold text-[#0a2a9c] hover:text-[#c8101a]">Propietario: CARLOS EDEN LINGAN BORJA</Link></li>
            <li><Link href="/sobre-nosotros/" className="font-bold text-[#0a2a9c] hover:text-[#c8101a]">Sobre Nosotros y Metodología</Link></li>
            <li><Link href="/aviso-afiliados-amazon/" className="font-bold text-[#0a2a9c] hover:text-[#c8101a]">Aviso de Afiliados de Amazon</Link></li>
            <li><Link href="/politica-de-privacidad/" className="font-bold text-[#0a2a9c] hover:text-[#c8101a]">Política de Privacidad</Link></li>
            <li><Link href="/terminos-y-condiciones/" className="font-bold text-[#0a2a9c] hover:text-[#c8101a]">Términos y Condiciones</Link></li>
            <li><Link href="/aviso-legal/" className="font-bold text-[#0a2a9c] hover:text-[#c8101a]">Aviso Legal y Contacto</Link></li>
          </ul>
        </div>

        <div className="space-y-6">
          {CLUSTERS.map((cluster) => {
            const items = published.filter((a) => a.cluster === cluster.id);
            return (
              <div
                key={cluster.id}
                className="rounded-[1.75rem] border border-[#100d0c]/12 bg-white p-6 sm:p-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xl font-black text-[#100d0c]">
                    <Link
                      href={`/categoria/${cluster.id}/`}
                      className="hover:text-[#c8101a]"
                    >
                      {cluster.icon} {cluster.name}
                    </Link>
                  </h2>
                  <span className="font-mono text-xs font-bold text-[#100d0c]/60">
                    {items.length} activas
                  </span>
                </div>
                <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                  {items.map((art) => (
                    <li key={art.slug}>
                      <Link
                        href={`/${art.slug}/`}
                        className="text-[#100d0c]/85 hover:text-[#c8101a] hover:underline"
                      >
                        {art.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
