import CategoryHero from "@/components/client/category/CategoryHero";
import SubCategorySections from "@/components/client/category/SubCategorySections";
import Footer from "@/components/client/Footer";
import Navbar from "@/components/client/Navbar";
import { categoryHeroItems } from "@/lib/category/categoryHeroData";
import { subCategories } from "@/lib/category/subCategoryData";

export default function page() {
    return (
        <>
            <Navbar />
            <CategoryHero title="Business" items={categoryHeroItems} adImage="/images/temp/ad1.png" />
            <SubCategorySections
                subCategories={subCategories}
                ads={[
                    { image: "/images/temp/ad1.png", href: "/advertisement" },
                    { image: "/images/temp/ad1.png", href: "/advertisement" },
                ]}
            />
            <Footer />
        </>
    )
}