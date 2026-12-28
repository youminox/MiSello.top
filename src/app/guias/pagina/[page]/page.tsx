import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ClusterHubView from "@/components/ClusterHubView";
import { getPublishedArticleIndex } from "@/lib/articles";
import { ITEMS_PER_HUB_PAGE, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ page: string }>;
}): Promise<Metadata> {
  const { page } = await params;
  const pageNum = Math.max(1, Number(page) || 1);
  return {
    title: `Guías y Comparativas de Sellos — Página ${pageNum} | ${SITE_DOMAIN}`,
    description: `Página ${pageNum} del archivo de guías, análisis y comparativas de sellos personalizados y estampado en ${SITE_DOMAIN}.`,
    alternates: {
      canonical: pageNum === 1 ? `${SITE_URL}/guias/` : `${SITE_URL}/guias/pagina/${pageNum}/`,
    },
  };
}

export default async function GuiasPaginatedPage({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page } = await params;
  const pageNum = Number(page);
  const published = getPublishedArticleIndex();
  const totalPages = Math.max(1, Math.ceil(published.length / ITEMS_PER_HUB_PAGE));
  if (!Number.isInteger(pageNum) || pageNum < 1 || pageNum > totalPages) {
    notFound();
  }

  return (
    <ClusterHubView
      title={`Guías y Comparativas — Página ${pageNum}`}
      badge="Archivo Editorial Activo"
      description="Navega por todas las publicaciones activas de sellos automáticos, fechadores, tintas, lacre, relieve en seco y estampado creativo."
      articles={published}
      currentPage={pageNum}
      basePath="/guias"
    />
  );
}
