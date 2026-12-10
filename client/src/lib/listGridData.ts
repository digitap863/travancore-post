export interface ListGridItem {
  id: string | number;
  slug?: string;
  category: string;      // bold part, e.g. "Wealth"
  subCategory?: string;  // lighter part after the "|", e.g. "Stock Market"
  title: string;
  description?: string;  // only some cards have one
  image: string;
  time: string;          // e.g. "2 hrs ago"
}

export const listGridItems: ListGridItem[] = [
  {
    id: 1,
    category: "Wealth",
    subCategory: "Stock Market",
    title: "ജർമൻ, ലണ്ടൻ എക്സ്ചേഞ്ചുകളെ മറികടന്ന് എൻ.എസ്.ഇ.; വിപണിമൂല്യം ആറുലക്ഷം കോടിയിലേക്ക്",
    description: "ജർമൻ, ലണ്ടൻ എക്സ്ചേഞ്ചുകളെ മറികടന്ന് എൻ.എസ്.ഇ. വിപണിമൂല്യത്തിൽ ലോകത്തെ…",
    image: "/images/temp/news1.png",
    time: "2 hrs ago",
  },
  {
    id: 2,
    category: "Health",
    subCategory: "Features",
    title: "ബാഗിൽ പേനയ്ക്കും പുസ്തകങ്ങൾക്കുമൊപ്പം സൺസ്ക്രീനും ലിപ്സ്റ്റിക്കും; മെയ്ക്കപ്പ് അല്ല ആത്മവിശ്വാസം, തിരിച്ചറിയണം",
    image: "/images/temp/news2.png",
    time: "2 hrs ago",
  },
  {
    id: 3,
    category: "Technology",
    subCategory: "Defence",
    title: "ഇന്ത്യയും ജപ്പാനും സംയുക്തമായി ഹൈപ്പർസോണിക് മിസൈൽ വികസിപ്പിച്ചേക്കും; തന്ത്രപ്രധാനമായ നീക്കം",
    image: "/images/temp/news1.png",
    time: "2 hrs ago",
  },
  {
    id: 4,
    category: "Movies-Music",
    subCategory: "News",
    title: "ചിത്രീകരണത്തിനിടെ പോലീസ് കൈക്കൂലി ആവശ്യപ്പെട്ടെന്ന് നടൻ",
    image: "/images/temp/news2.png",
    time: "2 hrs ago",
  },
  {
    id: 5,
    category: "Technology",
    subCategory: "News",
    title: "യൂട്യൂബ് 3 മാസം കൊണ്ട് നീക്കിയത് 1.1 കോടി വീഡിയോ, ഒന്നാമത് ഇന്ത്യ; കണക്കുകൾ പുറത്ത്",
    description: "ആഗോളതലത്തിൽ നീക്കം ചെയ്ത വീഡിയോകളിൽ 68.2 ശതമാനവും കുട്ടികളുടെ സുരക്ഷയുമായി…",
    image: "/images/temp/news1.png",
    time: "2 hrs ago",
  },
  {
    id: 6,
    category: "News",
    subCategory: "India",
    title: "ടാറ്റ സൺസിനെതിരെ ഹൈക്കോടതിയെ സമീപിക്കാനൊരുങ്ങി ടാറ്റ ട്രസ്റ്റ്; 65 കോടി നഷ്ടപരിഹാരം നൽകണമെന്നാവശ്യം",
    image: "/images/temp/news2.png",
    time: "2 hrs ago",
  },
];