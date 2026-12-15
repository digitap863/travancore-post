export interface ListNewsItem {
  id: string | number;
  slug?: string;
  title: string;
  description: string;
  image: string;
  tag: string; // e.g. "Latest News"
}

export const PAGE_SIZE = 10;

const sample = (id: number): ListNewsItem => ({
  id,
  tag: "Latest News",
  title: "‘കാട്ടാനകൾ, കടുവാപ്പുലികൾ, കാട്ടിലിറങ്ങി റീൽ വേണ്ട സ്വാമി: ശബരിമല തീർഥാടകർക്ക് വനംവകുപ്പിന്റെ മുന്നറിയിപ്പ്",
  description:
    "പത്തനംതിട്ട · ശബരിമല യാത്രയ്ക്കിടെ തീർഥാടകർ നിശ്ചിത പാതയിൽനിന്നു മാറി വനത്തിലിറങ്ങി റീലുകളും വിഡിയോയും…",
  image: id % 2 === 0 ? "/images/temp/news2.png" : "/images/temp/news1.png",
});

// Sample data only. In production your API returns just the requested page plus the total count.
export const allSubCategoryNews: ListNewsItem[] = Array.from({ length: 642 }, (_, i) => sample(i + 1));

export function getSubCategoryNewsPage(page: number, pageSize = PAGE_SIZE) {
  const start = (page - 1) * pageSize;
  return {
    items: allSubCategoryNews.slice(start, start + pageSize),
    total: allSubCategoryNews.length,
  };
}