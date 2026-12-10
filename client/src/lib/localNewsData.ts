export interface LocalNewsItem {
  id: string | number;
  slug?: string;
  category: string; // e.g. "NEWS", "KERALA"
  title: string;
  image: string;
  time: string;     // e.g. "6 hrs ago"
}

export const localNews: LocalNewsItem[] = [
  { id: 1, category: "NEWS", title: "ക്ലാസ്മുറിയിൽ വെടിയേറ്റ സംഭവം; വിദ്യാർഥിയുടെ അമ്മയ്ക്കെതിരേ കേസെടുത്തു", image: "/images/temp/news1.png", time: "6 hrs ago" },
  { id: 2, category: "KERALA", title: "ആലപ്പുഴ ജില്ല ജയിലിൽ തടവുകാർക്ക് ചിക്കൻപോക്സ്; പുതിയ തടവുകാരെ…", image: "/images/temp/news2.png", time: "7 hrs ago" },
  { id: 3, category: "NEWS", title: "മംഗളൂരു വിമാനത്താവളത്തിൽ വൻ സ്വർണവേട്ട; മലയാളികൾ ഉൾപ്പെടെ അഞ്ചുപേർ പിടിയിൽ", image: "/images/temp/news1.png", time: "10 hrs ago" },
  { id: 4, category: "NEWS", title: "യാത്രക്കാരുടെ ശ്രദ്ധയ്ക്ക്… പ്ലാറ്റ്ഫോമിൽ വിള്ളലുണ്ട്", image: "/images/temp/news2.png", time: "10 hrs ago" },
  { id: 5, category: "NEWS", title: "സൂപ്രണ്ടിനെതിരേ പ്രതിഷേധം; അതിനിടെ സ്റ്റാഫ് …", image: "/images/temp/news1.png", time: "10 hrs ago" },
  { id: 6, category: "NEWS", title: "ജില്ലയിലെ പ്രധാന വാർത്തകൾ ഒറ്റനോട്ടത്തിൽ", image: "/images/temp/news2.png", time: "11 hrs ago" },
];