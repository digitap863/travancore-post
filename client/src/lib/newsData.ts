export interface NewsItem {
  id: string | number;
  slug?: string;
  title: string;
  description?: string;
  image: string;
  category?: string; // e.g. "Latest"
}

export const latestNews: NewsItem[] = [
  {
    id: 1,
    slug: "kerala-high-court-luggage",
    category: "Latest",
    title: "കേന്ദ്രം കോടതിയിൽ",
    description:
      "സൗരവിനെതിരായ ലുക്ക്ഔട്ട് സർക്കുലർ മഹാരാഷ്ട്ര പോലീസിന്റെ അവശ്യപ്രകാരം, പാസ്പോർട്ടിലെ പൊരുത്തക്കേടുകൾ പൗരത്വത്തെ ബാധിച്ചേക്കും: കേന്ദ്രം കോടതിയിൽ",
    image: "/images/temp/news1.png",
  },
  {
    id: 2   ,
    slug: "kerala-high-court-luggage",
    category: "Latest",
    title: "കേന്ദ്രം കോടതിയിൽ",
    description:
      "സൗരവിനെതിരായ ലുക്ക്ഔട്ട് സർക്കുലർ മഹാരാഷ്ട്ര പോലീസിന്റെ അവശ്യപ്രകാരം, പാസ്പോർട്ടിലെ പൊരുത്തക്കേടുകൾ പൗരത്വത്തെ ബാധിച്ചേക്കും: കേന്ദ്രം കോടതിയിൽ",
    image: "/images/temp/news1.png",
  },
  // add more slides here
];

export const trendingNews: NewsItem[] = [
  { id: 1, title: "പാക് പരിപാടികൾ വേണ്ട: നെറ്റ്ഫ്ലിക്സിനോട് കേന്ദ്ര സർക്കാർ", image: "/images/temp/news1.png" },
  { id: 2, title: "മണ്ഡലപുനർനിർണയ… ബിൽ: കേരളത്തിൽ ലോക്സഭാ സീറ്റുകളുടെ എണ്ണം 30 ആകും, ബിജെപി തൂത്തുവാരുമോ?…", image: "/images/temp/news1.png" },
  { id: 3, title: "ജമ്മു കശ്മീരിലെ സംവരണം, പ്രാതിനിധ്യം എന്നിവ സംബന്ധിച്ച രണ്ട് ബില്ലുകൾ പാർലമെന്റ് പാസാക്കി", image: "/images/temp/news1.png" },
  { id: 4, title: "സ്വർണവിലയിടിവ്; തിരിച്ചടി കിട്ടിയത് വായ്പയെടുത്തവർക്ക്: പണയം വച്ചവർക്ക് ബാങ്കുകൾ സന്ദേശം അയച്ചുതുടങ്ങി…", image: "/images/temp/news1.png" },
  { id: 5, title: "‘നല്ല സൈനായി’ സിൽവിയുടെ ദേശഗീതം: വന്ദേമാതരം ആംഗ്യഭാഷയിൽ അവതരിപ്പിച്ച് സിൽവി മാക്സി മേന…", image: "/images/temp/news1.png" },
];