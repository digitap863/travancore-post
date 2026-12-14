export type ArticleBlock =
  | { type: "p"; text: string }
  | { type: "ad"; src: string; href?: string };

export interface RelatedStory {
  id: string | number;
  slug?: string;
  category: string; // e.g. "Marketing Feature"
  title: string;
  image: string;
  date: string;     // e.g. "Dec 01, 2026"
}

export interface RecommendedItem {
  id: string | number;
  slug?: string;
  title: string;
  image: string;
}

export interface NewsArticle {
  id: string | number;
  title: string;
  heroImage?: string;
  youtubeUrl?: string;
  blocks: ArticleBlock[];
  related?: RelatedStory;
}

export const sampleArticle: NewsArticle = {
  id: 1,
  title: "ഫണ്ട് നിശ്ചയിക്കുമോ, കാമ്പസുകൾ എത്ര? സ്വകാര്യ സർവകലാശാലാ ബില്ലിൽ നിയമസഭയിൽ തർക്കം",
  heroImage: "/images/temp/news1.png",
  youtubeUrl: "https://www.youtube.com/watch?v=M7lc1UVf-VE",
  blocks: [
    { type: "p", text: "തിരുവനന്തപുരം: സ്വകാര്യ സർവകലാശാലക്കുള്ള ഇളവിൽ നിയമസഭയിൽ ഭരണ-പ്രതിപക്ഷ വാദപ്രതിവാദം. മുൻമന്ത്രിമാരായ കെ.എൻ. ബാലഗോപാലിനും കെ. രാജനും സംസാരിക്കാനുള്ള…" },
    { type: "p", text: "ഇപ്പോൾ വിദ്യാഭ്യാസമായി കുടിയാലോചനയും പഠനവുമൊക്കെ നടത്തിയിട്ടുണ്ടെന്ന് റോജി എം. ജോൺ മറുപടി നൽകി. ബഹളം തുടരുന്നതിനിടെ, നിങ്ങൾ വേണമെങ്കിൽ ഇറങ്ങിപ്പോയിക്കോയ…" },
    { type: "ad", src: "/images/temp/ramad.png" },
    { type: "p", text: "ഇപ്പോൾ വിദ്യാഭ്യാസമായി കുടിയാലോചനയും പഠനവുമൊക്കെ നടത്തിയിട്ടുണ്ടെന്ന് റോജി എം. ജോൺ മറുപടി നൽകി." },
    { type: "p", text: "പ്രതിപക്ഷത്തെ ആശങ്ക; മന്ത്രിയുടെ മറുപടി\n\n1. പ്രതിപക്ഷം: എൽ.ഡി.എഫ്. ബില്ലിൽ പത്തേക്കർ ഭൂമിയും 25 കോടി ഫണ്ടും സർവകലാശാല സ്ഥാപിക്കാൻ വേണമായിരുന്നു.\nമന്ത്രി: എല്ലാ സർവകലാശാലയും ഒരേ മാനദണ്ഡത്തിൽ കാണാനാവില്ല." },
  ],
  related: {
    id: 2,
    category: "Marketing Feature",
    title: "കേരളത്തിലെ ഏറ്റവും വലിയ പുതുവത്സര ആഘോഷം ഇത്തവണ ആലപ്പുഴയിൽ! ക്ലബ് ട്രാവലറ്റിന്റെ ഗ്രാൻഡ് കാണിവലാണ് 2027",
    image: "/images/temp/news2.png",
    date: "Dec 01, 2026",
  },
};

export const recommended: RecommendedItem[] = [
  { id: 1, title: "പാക് പരിപാടികൾ വേണ്ട: നെറ്റ്ഫ്ലിക്സിനോട് കേന്ദ്ര സർക്കാർ", image: "/images/temp/news1.png" },
  { id: 2, title: "മണ്ഡലപുനർനിർണയ… ബിൽ: കേരളത്തിൽ ലോക്സഭാ സീറ്റുകളുടെ എണ്ണം 30 ആകും", image: "/images/temp/news2.png" },
  { id: 3, title: "ജമ്മു കശ്മീരിലെ സംവരണം, പ്രാതിനിധ്യം എന്നിവ സംബന്ധിച്ച രണ്ട് ബില്ലുകൾ പാസാക്കി", image: "/images/temp/news1.png" },
  { id: 4, title: "സ്വർണവിലയിടിവ്; തിരിച്ചടി കിട്ടിയത് വായ്പയെടുത്തവർക്ക്", image: "/images/temp/news2.png" },
  { id: 5, title: "‘നല്ല സൈനായി’ സിൽവിയുടെ ദേശഗീതം: വന്ദേമാതരം ആംഗ്യഭാഷയിൽ", image: "/images/temp/news1.png" },
];