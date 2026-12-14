import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdsProvider } from "@/components/client/ads/AdsProvider";
import CategoryPageContent from "@/components/client/category/CategoryPageContent";
import { CategorySkeleton } from "@/components/client/category/CategorySkeleton";
import Footer from "@/components/client/Footer";
import Navbar from "@/components/client/Navbar";
import { loadCategoryPageData } from "@/lib/category/categoryData";

interface CategoryRouteProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

function parsePageParam(rawPage?: string): number {
  const parsed = Number(rawPage);
  if (!Number.isFinite(parsed) || parsed < 1) return 1;
  return Math.floor(parsed);
}

function buildCanonicalUrl(slug: string, page: number, hasSubcategories: boolean): string {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") || "";
  const path =
    hasSubcategories || page <= 1
      ? `/category/${slug}`
      : `/category/${slug}?page=${page}`;
  return siteUrl ? `${siteUrl}${path}` : path;
}

export async function generateMetadata({
  params,
  searchParams,
}: CategoryRouteProps): Promise<Metadata> {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const page = parsePageParam(sp.page);
  const data = await loadCategoryPageData(slug, page);

  if (!data.found) {
    notFound();
  }

  const title = `${data.category.name} - Travancore Post`;
  const description = `Latest ${data.category.name} news, stories, and updates on Travancore Post.`;
  const canonical = buildCanonicalUrl(
    data.category.slug,
    page,
    data.category.hasSubcategories,
  );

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
      type: "website",
      ...(data.ogImage
        ? {
            images: [
              {
                url: data.ogImage,
                alt: data.category.name,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: data.ogImage ? "summary_large_image" : "summary",
      title,
      description,
      ...(data.ogImage ? { images: [data.ogImage] } : {}),
    },
  };
}

async function CategoryPageLoader({
  params,
  searchParams,
}: CategoryRouteProps) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const page = parsePageParam(sp.page);
  const data = await loadCategoryPageData(slug, page);

  if (!data.found) {
    notFound();
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") || "";
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: siteUrl ? `${siteUrl}/` : "/",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: data.category.name,
        item: siteUrl
          ? `${siteUrl}/category/${data.category.slug}`
          : `/category/${data.category.slug}`,
      },
    ],
  };

  return (
    <AdsProvider layout={data.category.layout} category={data.category.slug}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Navbar />
      <CategoryPageContent data={data} />
      <Footer />
    </AdsProvider>
  );
}

export default function CategoryPage(props: CategoryRouteProps) {
  return (
    <Suspense fallback={<CategorySkeleton />}>
      <CategoryPageLoader {...props} />
    </Suspense>
  );
}
