import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdsProvider } from "@/components/client/ads/AdsProvider";
import SubCategoryPage from "@/components/client/subCategory/SubCategoryPage";
import { SubCategorySkeleton } from "@/components/client/subCategory/SubCategorySkeleton";
import { AD_LAYOUTS } from "@/constants/adSlots";
import { loadSubCategoryPageData } from "@/lib/category/subCategoryData";

interface SubCategoryRouteProps {
  params: Promise<{ slug: string; subCategory: string }>;
  searchParams: Promise<{ page?: string }>;
}

function parsePageParam(rawPage?: string): number {
  const parsed = Number(rawPage);
  if (!Number.isFinite(parsed) || parsed < 1) return 1;
  return Math.floor(parsed);
}

function buildCanonicalUrl(
  categorySlug: string,
  subSlug: string,
  page: number,
): string {
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://travancorepost.in"
  ).replace(/\/+$/, "");
  const basePath = `/category/${categorySlug}/${subSlug}`;
  const path = page <= 1 ? basePath : `${basePath}?page=${page}`;
  return siteUrl ? `${siteUrl}${path}` : path;
}

export async function generateMetadata({
  params,
  searchParams,
}: SubCategoryRouteProps): Promise<Metadata> {
  const [{ slug, subCategory }, sp] = await Promise.all([params, searchParams]);
  const page = parsePageParam(sp.page);
  const data = await loadSubCategoryPageData(slug, subCategory, page);

  if (!data.found) {
    notFound();
  }

  const title = `${data.subCategory.name} - ${data.category.name} - Travancore Post`;
  const description = `Latest ${data.subCategory.name} news, stories, and updates in ${data.category.name} on Travancore Post.`;
  const canonical = buildCanonicalUrl(
    data.category.slug,
    data.subCategory.slug,
    page,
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
                alt: data.subCategory.name,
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

async function SubCategoryPageLoader({
  params,
  searchParams,
}: SubCategoryRouteProps) {
  const [{ slug, subCategory }, sp] = await Promise.all([params, searchParams]);
  const page = parsePageParam(sp.page);
  const data = await loadSubCategoryPageData(slug, subCategory, page);

  if (!data.found) {
    notFound();
  }

  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://travancorepost.in"
  ).replace(/\/+$/, "");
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
      {
        "@type": "ListItem",
        position: 3,
        name: data.subCategory.name,
        item: siteUrl
          ? `${siteUrl}/category/${data.category.slug}/${data.subCategory.slug}`
          : `/category/${data.category.slug}/${data.subCategory.slug}`,
      },
    ],
  };

  return (
    <AdsProvider layout={AD_LAYOUTS.SUBCATEGORY} category={data.category.slug}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <SubCategoryPage
        title={data.subCategory.name}
        items={data.items}
        currentPage={data.page}
        pageSize={data.pageSize}
        totalResults={data.total}
        totalPages={data.totalPages}
        basePath={`/category/${data.category.slug}/${data.subCategory.slug}`}
      />
    </AdsProvider>
  );
}

export default function Page(props: SubCategoryRouteProps) {
  return (
    <Suspense fallback={<SubCategorySkeleton />}>
      <SubCategoryPageLoader {...props} />
    </Suspense>
  );
}