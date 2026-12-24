import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdsProvider } from "@/components/client/ads/AdsProvider";
import { ArticleViewTracker } from "@/components/client/ArticleViewTracker";
import { ArticleDetailSkeleton } from "@/components/client/detail/ArticleDetailSkeleton";
import NewsDetail from "@/components/client/detail/NewsDetail";
import { AD_LAYOUTS } from "@/constants/adSlots";
import { loadArticleDetailData } from "@/lib/articleDetail";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

function buildCanonicalUrl(slug: string): string {
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://travancorepost.in"
  ).replace(/\/+$/, "");
  const path = `/news/${slug}`;
  return siteUrl ? `${siteUrl}${path}` : path;
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await loadArticleDetailData(slug);

  if (!data.found) {
    notFound();
  }

  if (!data.article) {
    return {
      title: "Article - Travancore Post",
    };
  }

  const { article } = data;
  const title = article.seo?.metaTitle || `${article.title} - Travancore Post`;
  const description = article.seo?.metaDescription || article.summary;
  const canonical = buildCanonicalUrl(article.slug);

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "article",
      ...(article.publishedAt ? { publishedTime: article.publishedAt } : {}),
      ...(article.ogImage
        ? {
            images: [
              {
                url: article.ogImage,
                alt: article.heroImageAlt,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: article.ogImage ? "summary_large_image" : "summary",
      title,
      description,
      ...(article.ogImage ? { images: [article.ogImage] } : {}),
    },
  };
}

async function ArticleDetailLoader({ params }: ArticlePageProps) {
  const { slug } = await params;
  const data = await loadArticleDetailData(slug);

  if (!data.found) {
    notFound();
  }

  if (!data.article) {
    return (
      <AdsProvider layout={AD_LAYOUTS.ARTICLE}>
        <main className="w-full bg-[#F4F5F7] dark:bg-[#0B1220]">
          <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-16 text-center text-[14px] text-[#6B7280] dark:text-[#9CA3AF]">
            Unable to load this article right now. Please try again later.
          </div>
        </main>
      </AdsProvider>
    );
  }

  const { article } = data;
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://travancorepost.in"
  ).replace(/\/+$/, "");
  const articleUrl = buildCanonicalUrl(article.slug);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "NewsArticle",
      headline: article.title,
      description: article.summary,
      ...(article.ogImage ? { image: [article.ogImage] } : {}),
      ...(article.publishedAt ? { datePublished: article.publishedAt } : {}),
      ...(article.authorName
        ? { author: { "@type": "Person", name: article.authorName } }
        : {}),
      mainEntityOfPage: articleUrl,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: siteUrl ? `${siteUrl}/` : "/",
        },
        ...(article.category
          ? [
              {
                "@type": "ListItem",
                position: 2,
                name: article.category.name,
                item: siteUrl
                  ? `${siteUrl}/category/${article.category.slug}`
                  : `/category/${article.category.slug}`,
              },
            ]
          : []),
        {
          "@type": "ListItem",
          position: article.category ? 3 : 2,
          name: article.title,
          item: articleUrl,
        },
      ],
    },
  ];

  return (
    <AdsProvider layout={AD_LAYOUTS.ARTICLE} category={article.category?.slug}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ArticleViewTracker articleId={article.id} />
      <main>
        <NewsDetail
          article={article}
          related={data.related}
          recommended={data.recommended}
        />
      </main>
    </AdsProvider>
  );
}

export default function ArticleDetailPage(props: ArticlePageProps) {
  return (
    <Suspense fallback={<ArticleDetailSkeleton />}>
      <ArticleDetailLoader {...props} />
    </Suspense>
  );
}
