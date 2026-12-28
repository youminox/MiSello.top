import type { Metadata } from "next";
import StampDesignSimulator from "@/components/StampDesignSimulator";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Simulador Interactivo de Sellos Personalizados y Costos | ${SITE_DOMAIN}`,
  description:
    "Previsualiza el diseño de tu sello en milímetros reales, elige tipografía, marco y color de tinta o lacre, y calcula el costo exacto de personalización en Trodat, Colop y Shiny.",
  alternates: { canonical: `${SITE_URL}/simulador/` },
};

export default function SimuladorPage() {
  const publishedSlugs = getPublishedArticleIndex().map((a) => a.slug);
  return (
    <div className="pt-20">
      <StampDesignSimulator publishedSlugs={publishedSlugs} />
    </div>
  );
}
