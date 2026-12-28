import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ClusterHubView from "@/components/ClusterHubView";
import { getPublishedArticlesByCluster } from "@/lib/articles";
import { getClusterById, ITEMS_PER_HUB_PAGE, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cluster: string; page: string }>;
}): Promise<Metadata> {
  const { cluster: clusterId, page } = await params;
  const cluster = getClusterById(clusterId);
  if (!cluster) return {};
  const pageNum = Math.max(1, Number(page) || 1);
  return {
    title: `${cluster.shortName} — Página ${pageNum}`,
    description: cluster.seoDescription,
    alternates: {
      canonical:
        pageNum === 1
          ? `${SITE_URL}/categoria/${cluster.id}/`
          : `${SITE_URL}/categoria/${cluster.id}/pagina/${pageNum}/`,
    },
  };
}

export default async function ClusterPaginatedPage({
  params,
}: {
  params: Promise<{ cluster: string; page: string }>;
}) {
  const { cluster: clusterId, page } = await params;
  const cluster = getClusterById(clusterId);
  if (!cluster) notFound();

  const pageNum = Number(page);
  const articles = getPublishedArticlesByCluster(cluster.id);
  const totalPages = Math.max(1, Math.ceil(articles.length / ITEMS_PER_HUB_PAGE));
  if (!Number.isInteger(pageNum) || pageNum < 1 || pageNum > totalPages) {
    notFound();
  }

  return (
    <ClusterHubView
      title={`${cluster.name} — Página ${pageNum}`}
      badge={cluster.badge}
      description={cluster.description}
      articles={articles}
      currentPage={pageNum}
      basePath={`/categoria/${cluster.id}`}
    />
  );
}
