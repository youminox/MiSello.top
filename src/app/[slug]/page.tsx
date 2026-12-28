import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticleLayout from "@/components/ArticleLayout";
import {
  getAllArticleSlugs,
  getArticleBySlug,
  getRelatedPublishedArticles,
  isArticlePublished,
} from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export function generateStaticParams() {
  return getAllArticleSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) return {};

  const published = isArticlePublished(article);
  const canonicalUrl = `${SITE_URL}/${article.slug}/`;

  return {
    title: article.title,
    description: article.metaDescription,
    alternates: { canonical: canonicalUrl },
    robots: published ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      type: "article",
      locale: "es_ES",
      url: canonicalUrl,
      siteName: SITE_DOMAIN,
      title: article.title,
      description: article.metaDescription,
      publishedTime: article.publishedAt || article.releaseAt,
      modifiedTime: article.updatedAt || article.releaseAt,
      ...(article.requiresImage && article.image
        ? { images: [{ url: `${SITE_URL}${article.image}`, width: 840, height: 560 }] }
        : {}),
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) notFound();

  const published = isArticlePublished(article);
  const related = getRelatedPublishedArticles(article, 6);

  return <ArticleLayout article={article} related={related} isPublished={published} />;
}
