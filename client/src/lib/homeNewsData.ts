export interface CategoryArticle {
  id: string | number;
  slug?: string;
  title: string;
  image: string;
  category: string; // label shown on cards, e.g. "Movies-Music"
  time: string;     // e.g. "34 min ago"
}

export interface CategoryNews {
  featured: CategoryArticle;
  list: CategoryArticle[];
}

const listItem = (id: number): CategoryArticle => ({
  id,
  category: "Movies-Music",
  title: "പാക് പരിപാടികൾ വേണ്ട: നെറ്റ്ഫ്ലിക്സിനോട് കേന്ദ്ര സർക്കാർ",
  image: "/images/temp/news2.png",
  time: "34 min ago",
});

export const trendingColumn: CategoryNews = {
  featured: {
    id: "f1",
    category: "Trending",
    title: "ചക്കക്കൊമ്പൻ ദൗത്യം നിർണായക ഘട്ടത്തിൽ; ഇന്നുതന്നെ അവസാനിപ്പിക്കാൻ വനംവകുപ്പ്.",
    image: "/images/temp/news1.png",
    time: "6 hrs ago",
  },
  list: [listItem(1), listItem(2), listItem(3)],
};

export const businessColumn: CategoryNews = {
  featured: {
    id: "f2",
    category: "Business",
    title: "സ്വർണവിലയിൽ വൻ തിരിച്ചുകയറ്റം; പവന് 1,280 രൂപ കൂടി, പുതിയ വില 92,800 രൂപ",
    image: "/images/temp/news2.png",
    time: "6 hrs ago",
  },
  list: [listItem(4), listItem(5), listItem(6)],
};