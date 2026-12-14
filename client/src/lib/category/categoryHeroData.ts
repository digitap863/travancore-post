export interface CategoryHeroItem {
  id: string | number;
  slug?: string;
  title: string;
  image: string;
  time: string; // e.g. "2 hrs ago"
}

export const categoryHeroItems: CategoryHeroItem[] = [
  { id: 1, title: "ജർമൻ, ലണ്ടൻ എക്സ്ചേഞ്ചുകളെ മറികടന്ന് എൻ.എസ്.ഇ.; വിപണിമൂല്യം ആറുലക്ഷം കോടിയിലേക്ക്", image: "/images/temp/news1.png", time: "2 hrs ago" },
  { id: 2, title: "ഇന്ത്യയും ജപ്പാനും സംയുക്തമായി ഹൈപ്പർസോണിക് മിസൈൽ വികസിപ്പിച്ചേക്കും", image: "/images/temp/news2.png", time: "2 hrs ago" },
  { id: 3, title: "യൂട്യൂബ് 3 മാസം കൊണ്ട് നീക്കിയത് 1.1 കോടി വീഡിയോ, ഒന്നാമത് ഇന്ത്യ", image: "/images/temp/news1.png", time: "3 hrs ago" },
  { id: 4, title: "ടാറ്റ സൺസിനെതിരെ ഹൈക്കോടതിയെ സമീപിക്കാനൊരുങ്ങി ടാറ്റ ട്രസ്റ്റ്", image: "/images/temp/news2.png", time: "4 hrs ago" },
  { id: 5, title: "സ്വർണവിലയിൽ വൻ തിരിച്ചുകയറ്റം; പവന് 1,280 രൂപ കൂടി", image: "/images/temp/news1.png", time: "6 hrs ago" },
];