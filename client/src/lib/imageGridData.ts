export interface ImageGridItem {
  id: string | number;
  slug?: string;
  category: string; // red tag on the card, e.g. "Business"
  title: string;
  image: string;
  time: string;     // e.g. "6 hrs ago"
}

export const businessItems: ImageGridItem[] = [
  {
    id: 1,
    category: "Business",
    title: "ബുർജ് ഖലീഫയിൽ ബിസിനസ് സംഗമത്തിന് ഒരുങ്ങി വേൾഡ് മലയാളി ഫെഡറേഷൻ",
    image: "/images/temp/news1.png",
    time: "6 hrs ago",
  },
  {
    id: 2,
    category: "Business",
    title: "കൊച്ചിയിൽ ആദ്യ ‘ഡൊമിസിൽ ഹോം’ ഫ്ലാഗ്ഷിപ്പ് സ്റ്റോർ തുറന്ന് എച്ച്.ടി.എൽ ഗ്രൂപ്പ്",
    image: "/images/temp/news2.png",
    time: "6 hrs ago",
  },
  {
    id: 3,
    category: "Business",
    title: "വനിതകളുടെ ആരോഗ്യവും സാമ്പത്തിക സ്വാതന്ത്ര്യവും ലക്ഷ്യമിട്ട് സൈഡസ് പിങ്കത്തോൺ ജനുവരി 10ന്",
    image: "/images/temp/news1.png",
    time: "6 hrs ago",
  },
];