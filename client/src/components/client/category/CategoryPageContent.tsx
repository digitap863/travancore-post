import CategoryHero from "@/components/client/category/CategoryHero";
import CategoryLatestGrid from "@/components/client/category/CategoryLatestGrid";
import SubCategorySections from "@/components/client/category/SubCategorySections";
import { ROWS_PER_AD } from "@/lib/category/categoryAdCadence";
import type { CategoryPageData } from "@/lib/category/categoryData";

interface CategoryPageContentProps {
  data: CategoryPageData;
}

export default function CategoryPageContent({ data }: CategoryPageContentProps) {
  return (
    <main>
      <CategoryHero title={data.category.name} items={data.topArticles} />
      {data.category.hasSubcategories ? (
        <SubCategorySections
          subCategories={data.subcategorySections}
          adEvery={ROWS_PER_AD}
        />
      ) : data.flatGrid ? (
        <CategoryLatestGrid
          categoryName={data.category.name}
          categorySlug={data.category.slug}
          items={data.flatGrid.items}
          page={data.flatGrid.page}
          totalPages={data.flatGrid.totalPages}
        />
      ) : null}
    </main>
  );
}
