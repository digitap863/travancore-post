export interface SubCategoryNewsItem {
  id: string | number;
  slug?: string;
  title: string;
  image: string;
  time: string; // e.g. "2 hrs ago"
}

export interface SubCategory {
  id: string | number;
  title: string;     // e.g. "Stock Market"
  href: string;      // "View All" link, e.g. "/business/stock-market"
  news: SubCategoryNewsItem[]; // first 4 are shown
}

const item = (id: number): SubCategoryNewsItem => ({
  id,
  title: "ജർമൻ, ലണ്ടൻ എക്സ്ചേഞ്ചുകളെ മറികടന്ന് എൻ.എസ്.ഇ.; വിപണിമൂല്യം ആറുലക്ഷം കോടിയിലേക്ക്",
  image: id % 2 === 0 ? "/images/temp/news2.png" : "/images/temp/news1.png",
  time: "2 hrs ago",
});

export const subCategories: SubCategory[] = [
  { id: "stock-market", title: "Stock Market", href: "/business/stock-market", news: [item(1), item(2), item(3), item(4)] },
  { id: "startups", title: "Startups", href: "/business/startups", news: [item(5), item(6), item(7), item(8)] },
  { id: "economy", title: "Economy", href: "/business/economy", news: [item(9), item(10), item(11), item(12)] },
  { id: "economyone", title: "Economy", href: "/business/economy", news: [item(9), item(10), item(11), item(12)] },
];