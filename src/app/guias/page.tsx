import type { Metadata } from "next";
import ClusterHubView from "@/components/ClusterHubView";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Guías, Rankings y Análisis de Sellos Personalizados | ${SITE_DOMAIN}`,
  description:
    "Explora todas las comparativas de sellos automáticos Trodat, Colop y Shiny, fechadores, numeradores, tintas indelebles, lacre, relieve en seco y tutoriales de estampado.",
  alternates: { canonical: `${SITE_URL}/guias/` },
};

export default function GuiasPage() {
  const published = getPublishedArticleIndex();
  return (
    <ClusterHubView
      title="Todas las Guías y Comparativas de Sellos"
      badge="Archivo Editorial Activo"
      description="Catálogo completo de rankings, reseñas de modelos específicos en Amazon, duelos directos y guías prácticas de diseño, limpieza y fabricación de sellos."
      articles={published}
      currentPage={1}
      basePath="/guias"
    />
  );
}
