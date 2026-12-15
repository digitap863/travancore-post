import SubCategoryPage from "@/components/client/subCategory/SubCategoryPage";
import { getSubCategoryNewsPage, PAGE_SIZE } from "@/lib/subCategoryListData";


export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; subCategory: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { slug, subCategory } = await params;
  const { page } = await searchParams;
  const currentPage = Math.max(1, Number(page) || 1);

  const { items, total } = getSubCategoryNewsPage(currentPage); // later: API with page and limit

  return (
    <SubCategoryPage
      title="Sabarimala Pilgrimage"
      items={items}
      currentPage={currentPage}
      pageSize={PAGE_SIZE}
      totalResults={total}
      basePath={`/category/${slug}/${subCategory}`}
      sidebarAdImage="/images/temp/news2.png"
      sidebarVideoAdImage="/images/home/breaking.png"
      bottomAdImage="/images/temp/ad1.png"
    />
  );
}