import crypto from "node:crypto";
import bcrypt from "bcrypt";
import { v2 as cloudinary } from "cloudinary";
import mongoose, { Types } from "mongoose";
import sharp from "sharp";
import { connectDatabase } from "../config/db.js";
import { env } from "../config/env.js";
import { getAdFormatSpec } from "../constants/adFormats.js";
import { Ad } from "../models/Ad.js";
import { Article, type ArticleStatus } from "../models/Article.js";
import { Category } from "../models/Category.js";
import {
  ContactMessage,
  type ContactEmailStatus,
  type ContactMessageStatus,
} from "../models/ContactMessage.js";
import { Event } from "../models/Event.js";
import type { ContactIndustry } from "../constants/contact.js";
import { Slot, type ISlot } from "../models/Slot.js";
import { Subcategory } from "../models/Subcategory.js";
import { Tag } from "../models/Tag.js";
import { User } from "../models/User.js";
import { normalizeKeywords } from "../utils/keywords.js";

const SEED_EDITOR_EMAIL = "seed.editor@travancorepost.test";
const SEED_CLOUDINARY_PREFIX = "travancore-post/seed";

interface CategoryDef {
  slug: string;
  en: string;
  ml: string;
  order: number;
}

const REQUIRED_CATEGORIES: CategoryDef[] = [
  { slug: "kerala", en: "Kerala", ml: "കേരളം", order: 1 },
  { slug: "india", en: "India", ml: "ഇന്ത്യ", order: 2 },
  { slug: "politics", en: "Politics", ml: "രാഷ്ട്രീയം", order: 3 },
  { slug: "crime", en: "Crime", ml: "കുറ്റകൃത്യം", order: 4 },
  { slug: "local", en: "Local", ml: "പ്രാദേശികം", order: 5 },
  { slug: "business", en: "Business", ml: "ബിസിനസ്", order: 6 },
  { slug: "health", en: "Health", ml: "ആരോഗ്യം", order: 7 },
  { slug: "technology", en: "Technology", ml: "സാങ്കേതികവിദ്യ", order: 8 },
  { slug: "movies-music", en: "Movies & Music", ml: "സിനിമ-സംഗീതം", order: 9 },
  { slug: "ernakulam", en: "Ernakulam", ml: "എറണാകുളം", order: 10 },
];

const SEED_TAGS = [
  { slug: "seed-kochi", en: "Kochi", ml: "കൊച്ചി" },
  { slug: "seed-gold-price", en: "Gold Price", ml: "സ്വർണവില" },
  { slug: "seed-budget", en: "Budget", ml: "ബജറ്റ്" },
  { slug: "seed-cinema", en: "Cinema", ml: "സിനിമ" },
  { slug: "seed-cricket", en: "Cricket", ml: "ക്രിക്കറ്റ്" },
  { slug: "seed-monsoon", en: "Monsoon", ml: "കാലവർഷം" },
  { slug: "seed-stock-market", en: "Stock Market", ml: "ഓഹരി വിപണി" },
  { slug: "seed-technology", en: "Technology", ml: "സാങ്കേതികവിദ്യ" },
  { slug: "seed-health-tips", en: "Health Tips", ml: "ആരോഗ്യ ടിപ്പുകൾ" },
  { slug: "seed-elections", en: "Elections", ml: "തിരഞ്ഞെടുപ്പ്" },
  { slug: "seed-education", en: "Education", ml: "വിദ്യാഭ്യാസം" },
  { slug: "seed-travel", en: "Travel", ml: "യാത്ര" },
];

interface ArticleTemplate {
  categorySlug: string;
  slug: string;
  mlTitle: string;
  mlSummary: string;
  enSlug?: string;
  enTitle?: string;
  enSummary?: string;
  keywords?: string[];
  noCover?: boolean;
}

const SHARED_SEED_KEYWORDS_BY_CATEGORY: Record<string, string[]> = {
  local: ["kerala local news", "civic updates", "district news"],
  business: ["kerala business", "gold rate", "market news"],
  kerala: ["kerala news", "state updates", "malayalam news"],
  india: ["india news", "national updates", "policy news"],
  politics: ["kerala politics", "assembly news", "governance"],
  health: ["kerala health", "medical update", "public health"],
  technology: ["malayalam tech", "digital kerala", "innovation"],
  "movies-music": ["malayalam cinema", "mollywood", "kerala arts"],
  crime: ["kerala police", "crime alert", "ernakulam news"],
  ernakulam: ["kochi", "ernakulam news", "kochi metro"],
};

const EXTRA_KEYWORDS_BY_SLUG: Record<string, string[]> = {
  "seed-local-01-bridge-repair": ["kottayam", "bridge repair", "traffic kottayam"],
  "seed-local-02-water-supply": ["thrissur", "drinking water", "kerala water"],
  "seed-local-03-market-modernization": ["palakkad", "market cleanup", "municipality"],
  "seed-local-04-solar-streetlights": ["malappuram", "solar light", "grama panchayat"],
  "seed-local-05-library-digital": ["alappuzha", "digital library", "students kerala"],
  "seed-local-06-ferry-timetable": ["kollam", "water boat", "ferry timing"],
  "seed-business-01-startup-export": ["kochi", "kochi startups", "export support"],
  "seed-business-02-spice-prices": ["idukki", "cardamom price", "pepper rate"],
  "seed-business-03-retail-payments": ["upi kerala", "qr payment", "digital retail"],
  "seed-business-04-tourism-booking": ["monsoon tourism", "homestay kerala", "travel booking"],
  "seed-business-05-coir-handloom": ["coir board", "handloom kerala", "cooperatives"],
  "seed-kerala-01-monsoon-prep": ["kerala rain", "monsoon alert", "disaster control"],
  "seed-kerala-02-rail-punctuality": ["indian railways", "trivandrum kannur", "rail passengers"],
  "seed-kerala-03-school-science": ["kerala schools", "science lab", "higher secondary"],
  "seed-kerala-04-waste-recycling": ["haritha karma sena", "plastic recycling"],
  "seed-india-01-solar-grid": ["solar power", "national grid", "clean energy"],
  "seed-india-02-highspeed-freight": ["freight corridor", "logistics india"],
  "seed-india-03-river-conservation": ["river protection", "coastal ecology"],
  "seed-politics-01-assembly-committee": ["niyamasabha", "assembly panel"],
  "seed-politics-02-localbody-grant": ["local body fund", "panchayat grant"],
  "seed-politics-03-youth-parliament": ["youth parliament", "college students"],
  "seed-health-01-monsoon-clinic": ["fever clinic", "kerala rain", "monsoon health"],
  "seed-health-02-telemedicine": ["telemedicine", "hills healthcare"],
  "seed-health-03-nutrition-drive": ["anganwadi", "child nutrition"],
  "seed-tech-01-malayalam-ai": ["malayalam ai", "speech recognition", "open source"],
  "seed-tech-02-cyber-safety": ["cyber safety", "online fraud", "phishing alert"],
  "seed-tech-03-rural-fiber": ["kfon", "rural broadband", "e governance"],
  "seed-movies-01-film-festival": ["iffk", "indie film", "short films"],
  "seed-movies-02-classical-fusion": ["malayalam music", "fusion album"],
  "seed-movies-03-theatre-sound": ["cinema theatre", "dolby sound"],
  "seed-crime-01-traffic-cameras": ["ai camera", "highway traffic", "motor vehicles"],
  "seed-crime-02-cyber-cell": ["cyber cell", "job scam", "kochi"],
  "seed-ernakulam-01-metro-feeder": ["kochi", "feeder bus", "metro station"],
  "seed-ernakulam-02-marine-drive": ["kochi", "marine drive", "marine drive walkway"],
};

function buildSeedKeywords(slug: string, categorySlug: string): string[] {
  const raw = [
    ...(EXTRA_KEYWORDS_BY_SLUG[slug] ?? [slug.replace(/^seed-/, "").replace(/-/g, " ")]),
    ...(SHARED_SEED_KEYWORDS_BY_CATEGORY[categorySlug] ?? ["kerala news"]),
  ];
  return normalizeKeywords(raw).keywords.slice(0, 6);
}

const ML_ARTICLE_SPECS: ArticleTemplate[] = [
  // local (6)
  {
    categorySlug: "local",
    slug: "seed-local-01-bridge-repair",
    mlTitle: "കോട്ടയം നഗരത്തിലെ പഴയ പാലത്തിന്റെ അറ്റകുറ്റപ്പണികൾ വേഗത്തിലാക്കാൻ പ്രത്യേക സമിതി രൂപീകരിച്ചു",
    mlSummary: "ഗതാഗതക്കുരുക്ക് ഒഴിവാക്കാൻ രാത്രികാല പ്രവൃത്തികൾ ഉൾപ്പെടെ പുതിയ കർമ്മപദ്ധതി തയ്യാറാക്കി.",
    enSlug: "seed-en-local-01-bridge-repair",
    enTitle: "Special committee formed to speed up repair works on Kottayam town bridge",
    enSummary: "Night-time construction shifts have been scheduled to reduce daytime traffic congestion across the town.",
  },
  {
    categorySlug: "local",
    slug: "seed-local-02-water-supply",
    mlTitle: "തൃശൂർ തീരദേശ മേഖലകളിൽ കുടിവെള്ള വിതരണം മെച്ചപ്പെടുത്താൻ പുതിയ പൈപ്പ് ലൈൻ പദ്ധതി തുടങ്ങി",
    mlSummary: "വേനൽക്കാലത്തിന് മുന്നോടിയായി എല്ലാ വാർഡുകളിലും ശുദ്ധജല ലഭ്യത ഉറപ്പാക്കുകയാണ് ലക്ഷ്യം.",
  },
  {
    categorySlug: "local",
    slug: "seed-local-03-market-modernization",
    mlTitle: "പാലക്കാട് പ്രധാന മാർക്കറ്റിൽ മാലിന്യ സംസ്കരണവും ശുചിത്വ സംവിധാനങ്ങളും ആധുനികവൽക്കരിക്കുന്നു",
    mlSummary: "വ്യാപാരികളുടെയും നഗരസഭയുടെയും സംയുക്ത സഹകരണത്തോടെയാണ് നവീകരണ പ്രവർത്തനങ്ങൾ നടക്കുന്നത്.",
  },
  {
    categorySlug: "local",
    slug: "seed-local-04-solar-streetlights",
    mlTitle: "മലപ്പുറം ഗ്രാമപഞ്ചായത്തുകളിൽ സോളാർ തെരുവുവിളക്കുകൾ സ്ഥാപിക്കുന്ന പദ്ധതിയുടെ ആദ്യഘട്ടം പൂർത്തിയായി",
    mlSummary: "വൈദ്യുതി ചെലവ് കുറയ്ക്കാനും രാത്രികാല യാത്ര സുരക്ഷിതമാക്കാനും പദ്ധതി സഹായകമാകും.",
  },
  {
    categorySlug: "local",
    slug: "seed-local-05-library-digital",
    mlTitle: "ആലപ്പുഴയിലെ പൊതുവായനശാലകളിൽ ഡിജിറ്റൽ പുസ്തകശേഖരവും സൗജന്യ പഠനകേന്ദ്രങ്ങളും ആരംഭിക്കുന്നു",
    mlSummary: "വിദ്യാർത്ഥികൾക്കും ഗവേഷകർക്കും ഉപകാരപ്പെടുന്ന രീതിയിൽ ഓൺലൈൻ സൗകര്യങ്ങൾ ഒരുക്കും.",
  },
  {
    categorySlug: "local",
    slug: "seed-local-06-ferry-timetable",
    mlTitle: "കൊല്ലം കായൽ മേഖലയിലെ യാത്രാബോട്ട് സർവീസുകളുടെ സമയക്രമം യാത്രക്കാരുടെ ആവശ്യപ്രകാരം പരിഷ്കരിച്ചു",
    mlSummary: "രാവിലെയും വൈകുന്നേരവും ഓഫീസ് സമയങ്ങളിൽ കൂടുതൽ സർവീസുകൾ ഉണ്ടായിരിക്കും.",
    noCover: true,
  },

  // business (5)
  {
    categorySlug: "business",
    slug: "seed-business-01-startup-export",
    mlTitle: "കൊച്ചിയിലെ ചെറുകിട സ്റ്റാർട്ടപ്പുകൾക്ക് അന്താരാഷ്ട്ര വിപണിയിലേക്ക് കടക്കാൻ പ്രത്യേക സഹായപദ്ധതി പ്രഖ്യാപിച്ചു",
    mlSummary: "സാങ്കേതിക പരിശീലനവും വിദേശ പ്രദർശനങ്ങളിൽ പങ്കെടുക്കാനുള്ള സാമ്പത്തിക പിന്തുണയും ലഭിക്കും.",
    enSlug: "seed-en-business-01-startup-export",
    enTitle: "Special export support program announced for small startups in Kochi",
    enSummary: "Early-stage firms will receive technical mentorship and funding support for international trade expos.",
  },
  {
    categorySlug: "business",
    slug: "seed-business-02-spice-prices",
    mlTitle: "ഇടുക്കിയിലെ ഏലം, കുരുമുളക് വിപണികളിൽ ഉത്സവകാലത്തിന് മുന്നോടിയായി വിലയിൽ നേരിയ ഉണർവ് രേഖപ്പെടുത്തി",
    mlSummary: "ആഭ്യന്തര വിപണിയിൽ നിന്നുള്ള ആവശ്യം വർദ്ധിച്ചതാണ് കർഷകർക്ക് ആശ്വാസമായത്.",
  },
  {
    categorySlug: "business",
    slug: "seed-business-03-retail-payments",
    mlTitle: "കേരളത്തിലെ ചെറുകിട വ്യാപാര സ്ഥാപനങ്ങളിൽ ഡിജിറ്റൽ പണമിടപാടുകൾ കഴിഞ്ഞ വർഷത്തേക്കാൾ വലിയ വളർച്ച നേടി",
    mlSummary: "ഗ്രാമീണ മേഖലകളിലും ക്യുആർ കോഡ് അധിഷ്ഠിത പണമിടപാടുകൾ വ്യാപകമാവുകയാണ്.",
  },
  {
    categorySlug: "business",
    slug: "seed-business-04-tourism-booking",
    mlTitle: "മൺസൂൺ ടൂറിസം സീസണിൽ സംസ്ഥാനത്തെ ഹോംസ്റ്റേകളിലും റിസോർട്ടുകളിലും മുൻകൂർ ബുക്കിങ്ങുകൾ ഉയരുന്നു",
    mlSummary: "ആഭ്യന്തര വിനോദസഞ്ചാരികളുടെ വരവാണ് മേഖലയ്ക്ക് പുതിയ ഉണർവ് നൽകുന്നത്.",
  },
  {
    categorySlug: "business",
    slug: "seed-business-05-coir-handloom",
    mlTitle: "കയർ, കൈത്തറി മേഖലകളിലെ സഹകരണ സംഘങ്ങൾക്ക് പുതിയ ഡിസൈൻ വികസന കേന്ദ്രങ്ങൾ അനുവദിക്കാൻ തീരുമാനമായി",
    mlSummary: "യുവതലമുറയെ പരമ്പരാഗത വ്യവസായങ്ങളിലേക്ക് ആകർഷിക്കുകയാണ് പ്രധാന ലക്ഷ്യം.",
  },

  // kerala (4)
  {
    categorySlug: "kerala",
    slug: "seed-kerala-01-monsoon-prep",
    mlTitle: "സംസ്ഥാനത്ത് മഴക്കാല മുന്നൊരുക്കങ്ങളുടെ ഭാഗമായി ജില്ലാതല ദുരന്തനിവാരണ കേന്ദ്രങ്ങൾ സജ്ജമാക്കാൻ നിർദ്ദേശം",
    mlSummary: "കൃഷി, വൈദ്യുതി, പൊതുമരാമത്ത് വകുപ്പുകളുടെ ഏകോപനത്തോടെയാണ് പ്രവർത്തനങ്ങൾ നടക്കുന്നത്.",
    enSlug: "seed-en-kerala-01-monsoon-prep",
    enTitle: "District disaster response centers to be readied ahead of Kerala monsoon",
    enSummary: "Public works, power, and agriculture departments are coordinating pre-monsoon preparedness across districts.",
  },
  {
    categorySlug: "kerala",
    slug: "seed-kerala-02-rail-punctuality",
    mlTitle: "തിരുവനന്തപുരം-കണ്ണൂർ പാതയിലെ പ്രധാന റെയിൽവേ സ്റ്റേഷനുകളിൽ യാത്രക്കാരുടെ സൗകര്യങ്ങൾ വിപുലീകരിക്കുന്നു",
    mlSummary: "പുതിയ കാത്തിരിപ്പ് കേന്ദ്രങ്ങളും ഡിജിറ്റൽ വിവര ബോർഡുകളും ഉടൻ പ്രവർത്തനക്ഷമമാകും.",
  },
  {
    categorySlug: "kerala",
    slug: "seed-kerala-03-school-science",
    mlTitle: "സംസ്ഥാനത്തെ പൊതുവിദ്യാലയങ്ങളിൽ ശാസ്ത്ര ലാബുകൾ നവീകരിക്കുന്നതിനുള്ള വാർഷിക ഗ്രാന്റ് വിതരണം ആരംഭിച്ചു",
    mlSummary: "ഹയർ സെക്കൻഡറി വിദ്യാർത്ഥികൾക്ക് പ്രായോഗിക പരിശീലനം ശക്തിപ്പെടുത്തുകയാണ് പദ്ധതി.",
  },
  {
    categorySlug: "kerala",
    slug: "seed-kerala-04-waste-recycling",
    mlTitle: "നഗരസഭകളിലെ ഹരിത കർമ്മ സേനയ്ക്ക് പ്ലാസ്റ്റിക് പുനരുപയോഗ യന്ത്രങ്ങൾ വാങ്ങാൻ അധിക ഫണ്ട് അനുവദിച്ചു",
    mlSummary: "മാലിന്യ സംസ്കരണ പ്രവർത്തനങ്ങൾ കൂടുതൽ വേഗത്തിലാക്കാൻ ഇതിലൂടെ സാധിക്കും.",
    noCover: true,
  },

  // india (3)
  {
    categorySlug: "india",
    slug: "seed-india-01-solar-grid",
    mlTitle: "ദേശീയ തലത്തിൽ സൗരോർജ്ജ ഉൽപ്പാദന ശേഷി വർദ്ധിപ്പിക്കുന്നതിനായി പുതിയ ഗ്രിഡ് വികസന പദ്ധതിക്ക് അംഗീകാരം",
    mlSummary: "പത്ത് സംസ്ഥാനങ്ങളിലെ വ്യവസായ പാർക്കുകളെ ബന്ധിപ്പിക്കുന്നതാണ് പുതിയ പ്രസരണ ശൃംഖല.",
    enSlug: "seed-en-india-01-solar-grid",
    enTitle: "New national grid expansion cleared to boost solar power capacity",
    enSummary: "The transmission corridor will connect industrial parks across ten states with renewable generation hubs.",
  },
  {
    categorySlug: "india",
    slug: "seed-india-02-highspeed-freight",
    mlTitle: "പ്രധാന ചരക്കുനീക്ക ഇടനാഴികളിൽ സമയബന്ധിതമായ വിതരണം ഉറപ്പാക്കാൻ ഓട്ടോമേറ്റഡ് ട്രാക്കിംഗ് സംവിധാനം വരുന്നു",
    mlSummary: "വ്യാപാര സ്ഥാപനങ്ങൾക്ക് ചരക്കുകളുടെ സ്ഥാനം തത്സമയം അറിയാൻ ഇതുവഴി സാധിക്കും.",
  },
  {
    categorySlug: "india",
    slug: "seed-india-03-river-conservation",
    mlTitle: "നദീതട സംരക്ഷണവും തീരദേശ ജൈവവൈവിധ്യ പഠനവും ശക്തമാക്കാൻ കേന്ദ്ര ഗവേഷണ സ്ഥാപനങ്ങൾ കരാറിലൊപ്പിട്ടു",
    mlSummary: "ഉപഗ്രഹ ചിത്രങ്ങളുടെ സഹായത്തോടെയാണ് ജലസ്രോതസ്സുകളിലെ മാറ്റങ്ങൾ നിരീക്ഷിക്കുക.",
  },

  // politics (3)
  {
    categorySlug: "politics",
    slug: "seed-politics-01-assembly-committee",
    mlTitle: "നിയമസഭാ സമിതികളുടെ ശുപാർശകൾ സമയബന്ധിതമായി നടപ്പാക്കുന്നത് പരിശോധിക്കാൻ അവലോകന യോഗം ചേർന്നു",
    mlSummary: "വിവിധ വകുപ്പുകളുടെ പുരോഗതി റിപ്പോർട്ട് അടുത്ത സമ്മേളനത്തിന് മുൻപ് സമർപ്പിക്കും.",
  },
  {
    categorySlug: "politics",
    slug: "seed-politics-02-localbody-grant",
    mlTitle: "തദ്ദേശ സ്വയംഭരണ സ്ഥാപനങ്ങൾക്കുള്ള വികസന ഫണ്ട് വിതരണ മാനദണ്ഡങ്ങളിൽ സുതാര്യത ഉറപ്പാക്കാൻ പുതിയ മാർഗ്ഗരേഖ",
    mlSummary: "ഓൺലൈൻ പോർട്ടൽ വഴി പദ്ധതികളുടെ പുരോഗതി പൊതുജനങ്ങൾക്കും പരിശോധിക്കാനാകും.",
  },
  {
    categorySlug: "politics",
    slug: "seed-politics-03-youth-parliament",
    mlTitle: "കോളേജ് വിദ്യാർത്ഥികളിൽ ജനാധിപത്യ അവബോധം വളർത്താൻ സംസ്ഥാനതല യുവജന പാർലമെന്റ് ശിൽപ്പശാല സംഘടിപ്പിച്ചു",
    mlSummary: "വിവിധ സർവകലാശാലകളിൽ നിന്നുള്ള പ്രതിനിധികൾ ചർച്ചകളിൽ സജീവമായി പങ്കെടുത്തു.",
  },

  // health (3)
  {
    categorySlug: "health",
    slug: "seed-health-01-monsoon-clinic",
    mlTitle: "മഴക്കാല രോഗങ്ങൾക്കെതിരെ മുൻകരുതൽ ശക്തമാക്കാൻ പ്രാഥമികാരോഗ്യ കേന്ദ്രങ്ങളിൽ പ്രത്യേക ക്ലിനിക്കുകൾ തുറന്നു",
    mlSummary: "പനി പരിശോധനയും ബോധവൽക്കരണവും തദ്ദേശ സ്ഥാപനങ്ങളുടെ സഹകരണത്തോടെയാണ് നടത്തുന്നത്.",
    enSlug: "seed-en-health-01-monsoon-clinic",
    enTitle: "Special fever clinics opened at primary health centers for monsoon season",
    enSummary: "Rapid screening and community awareness drives are being rolled out alongside local bodies.",
  },
  {
    categorySlug: "health",
    slug: "seed-health-02-telemedicine",
    mlTitle: "മലയോര മേഖലയിലെ രോഗികൾക്ക് വിദഗ്ധ ചികിത്സ ഉറപ്പാക്കാൻ ടെലിമെഡിസിൻ സേവനം കൂടുതൽ കേന്ദ്രങ്ങളിലേക്ക് വ്യാപിപ്പിച്ചു",
    mlSummary: "ജില്ലാ ആശുപത്രികളിലെ ഡോക്ടർമാരുടെ സേവനം ഓൺലൈനായി ലഭ്യമാക്കുകയാണ് ലക്ഷ്യം.",
  },
  {
    categorySlug: "health",
    slug: "seed-health-03-nutrition-drive",
    mlTitle: "കുട്ടികളിലെ പോഷകാഹാരക്കുറവ് പരിഹരിക്കാൻ അങ്കണവാടികൾ കേന്ദ്രീകരിച്ച് പുതിയ ഭക്ഷണ മെനു നടപ്പാക്കി തുടങ്ങി",
    mlSummary: "പ്രാദേശികമായി ലഭ്യമാകുന്ന പഴവർഗ്ഗങ്ങളും ധാന്യങ്ങളും ഉൾപ്പെടുത്തിയാണ് മെനു തയ്യാറാക്കിയത്.",
  },

  // technology (3)
  {
    categorySlug: "technology",
    slug: "seed-tech-01-malayalam-ai",
    mlTitle: "മലയാളം ഭാഷാ സംസ്കരണത്തിനും ശബ്ദ തിരിച്ചറിയലിനുമായി പ്രാദേശിക ഗവേഷകർ പുതിയ ഓപ്പൺ സോഴ്സ് ടൂൾ പുറത്തിറക്കി",
    mlSummary: "വിദ്യാഭ്യാസ ആപ്പുകളിലും പൊതുസേവന പോർട്ടലുകളിലും ഈ സാങ്കേതികവിദ്യ ഉപയോഗിക്കാനാകും.",
    enSlug: "seed-en-tech-01-malayalam-ai",
    enTitle: "Local researchers release open-source speech and language toolkit for Malayalam",
    enSummary: "The lightweight models are designed for accessibility tools, education apps, and public service portals.",
  },
  {
    categorySlug: "technology",
    slug: "seed-tech-02-cyber-safety",
    mlTitle: "ഓൺലൈൻ സാമ്പത്തിക തട്ടിപ്പുകൾ തടയാൻ പൊതുജനങ്ങൾക്കായി ലളിതമായ സൈബർ സുരക്ഷാ കൈപ്പുസ്തകം പ്രസിദ്ധീകരിച്ചു",
    mlSummary: "വ്യാജ ലിങ്കുകൾ തിരിച്ചറിയാനും സുരക്ഷിത പാസ്‌വേഡുകൾ ഉപയോഗിക്കാനും ഇതിൽ നിർദ്ദേശങ്ങളുണ്ട്.",
  },
  {
    categorySlug: "technology",
    slug: "seed-tech-03-rural-fiber",
    mlTitle: "ഗ്രാമീണ വായനശാലകളിലും പഞ്ചായത്ത് ഓഫീസുകളിലും അതിവേഗ ഫൈബർ ഇന്റർനെറ്റ് കണക്ഷൻ നൽകുന്ന പദ്ധതി പുരോഗമിക്കുന്നു",
    mlSummary: "ഇ-ഗവേണൻസ് സേവനങ്ങൾ സാധാരണക്കാരിലേക്ക് വേഗത്തിൽ എത്തിക്കുകയാണ് ലക്ഷ്യം.",
  },

  // movies-music (3)
  {
    categorySlug: "movies-music",
    slug: "seed-movies-01-film-festival",
    mlTitle: "പ്രാദേശിക ചലച്ചിത്ര പ്രതിഭകളെ പ്രോത്സാഹിപ്പിക്കാൻ അഞ്ച് ദിവസത്തെ സ്വതന്ത്ര ചലച്ചിത്രോത്സവത്തിന് തിരിതെളിഞ്ഞു",
    mlSummary: "ഹ്രസ്വചിത്രങ്ങളുടെയും ഡോക്യുമെന്ററികളുടെയും പ്രദർശനവും സംവാദങ്ങളും മേളയുടെ ഭാഗമാണ്.",
  },
  {
    categorySlug: "movies-music",
    slug: "seed-movies-02-classical-fusion",
    mlTitle: "പരമ്പരാഗത വാദ്യോപകരണങ്ങളും ആധുനിക ശബ്ദമിശ്രണവും സമന്വയിപ്പിച്ച സംഗീത ആൽബം ശ്രദ്ധേയമാകുന്നു",
    mlSummary: "യുവ സംഗീതജ്ഞരുടെ കൂട്ടായ്മയിൽ ഒരുങ്ങിയ ആൽബം വിവിധ പ്ലാറ്റ്‌ഫോമുകളിൽ ലഭ്യമാണ്.",
  },
  {
    categorySlug: "movies-music",
    slug: "seed-movies-03-theatre-sound",
    mlTitle: "സംസ്ഥാനത്തെ പഴയ സിനിമാ തിയേറ്ററുകളിൽ ശബ്ദ-ദൃശ്യ സംവിധാനങ്ങൾ നവീകരിക്കുന്ന പ്രവണത ശക്തമാകുന്നു",
    mlSummary: "കുടുംബ പ്രേക്ഷകരെ തിരികെയെത്തിക്കാൻ മികച്ച സൗകര്യങ്ങൾ ഒരുക്കുകയാണ് ഉടമകൾ.",
  },

  // crime (2)
  {
    categorySlug: "crime",
    slug: "seed-crime-01-traffic-cameras",
    mlTitle: "ദേശീയപാതകളിലെ ഗതാഗത നിയമലംഘനങ്ങൾ കണ്ടെത്താൻ ആധുനിക നിരീക്ഷണ ക്യാമറകളുടെ പ്രവർത്തനം കൂടുതൽ കാര്യക്ഷമമാക്കി",
    mlSummary: "അപകടങ്ങൾ കുറയ്ക്കുന്നതിനും രാത്രികാല നിരീക്ഷണം ശക്തിപ്പെടുത്തുന്നതിനുമാണ് നടപടി.",
  },
  {
    categorySlug: "crime",
    slug: "seed-crime-02-cyber-cell",
    mlTitle: "വ്യാജ തൊഴിൽ വാഗ്ദാനങ്ങൾ നൽകി പണം തട്ടുന്ന സംഘങ്ങൾക്കെതിരെ ജാഗ്രത പാലിക്കാൻ പോലീസ് മുന്നറിയിപ്പ് നൽകി",
    mlSummary: "പണമിടപാടുകൾ നടത്തുന്നതിന് മുൻപ് സ്ഥാപനങ്ങളുടെ ആധികാരികത ഉറപ്പുവരുത്തണമെന്ന് നിർദ്ദേശം.",
  },

  // ernakulam (2)
  {
    categorySlug: "ernakulam",
    slug: "seed-ernakulam-01-metro-feeder",
    mlTitle: "കൊച്ചി മെട്രോ സ്റ്റേഷനുകളെ റെസിഡൻഷ്യൽ മേഖലകളുമായി ബന്ധിപ്പിക്കുന്ന പുതിയ ഫീഡർ ബസ് റൂട്ടുകൾ പ്രഖ്യാപിച്ചു",
    mlSummary: "യാത്രക്കാരുടെ പ്രതികരണം പരിഗണിച്ച് രാവിലെയും വൈകുന്നേരവും കൂടുതൽ ട്രിപ്പുകൾ ഓടിക്കും.",
  },
  {
    categorySlug: "ernakulam",
    slug: "seed-ernakulam-02-marine-drive",
    mlTitle: "മറൈൻ ഡ്രൈവ് നടപ്പാതയിലെ സൗന്ദര്യവൽക്കരണവും രാത്രികാല വിളക്കുകളുടെ അറ്റകുറ്റപ്പണിയും വേഗത്തിൽ പൂർത്തിയാക്കി",
    mlSummary: "വൈകുന്നേരങ്ങളിൽ എത്തുന്ന സന്ദർശകർക്ക് കൂടുതൽ സുരക്ഷിതമായ നടപ്പാത ഒരുക്കുകയാണ് ലക്ഷ്യം.",
  },
];

interface AdminTestArticleSpec {
  slug: string;
  categorySlug: string;
  status: ArticleStatus;
  mlTitle: string;
  mlSummary: string;
  scheduledTomorrow?: boolean;
}

const ADMIN_TEST_ARTICLES: AdminTestArticleSpec[] = [
  {
    slug: "seed-draft-01-coastal-tourism",
    categorySlug: "local",
    status: "draft",
    mlTitle: "തീരദേശ വിനോദസഞ്ചാര കേന്ദ്രങ്ങളിൽ ശുചിത്വവും സുരക്ഷാ ക്രമീകരണങ്ങളും വർദ്ധിപ്പിക്കാനുള്ള കരട് പദ്ധതി തയ്യാറായി",
    mlSummary: "കരട് അവലോകനത്തിനായി തയ്യാറാക്കിയ പ്രാദേശിക ടൂറിസം റിപ്പോർട്ട്.",
  },
  {
    slug: "seed-draft-02-startup-mentoring",
    categorySlug: "business",
    status: "draft",
    mlTitle: "കോളേജ് ഇൻകുബേഷൻ സെന്ററുകളിലെ വിദ്യാർത്ഥികൾക്കായി വ്യവസായ വിദഗ്ധരുടെ മെന്ററിംഗ് പരമ്പര ആരംഭിക്കുന്നു",
    mlSummary: "സാങ്കേതിക സംരംഭകത്വം പ്രോത്സാഹിപ്പിക്കുന്നതിനുള്ള കരട് വാർത്ത.",
  },
  {
    slug: "seed-review-01-smart-irrigation",
    categorySlug: "kerala",
    status: "review",
    mlTitle: "കാർഷിക മേഖലയിൽ ജലസേചനം കാര്യക്ഷമമാക്കാൻ സെൻസർ അധിഷ്ഠിത സ്മാർട്ട് കൃഷി രീതി പരീക്ഷിക്കുന്നു",
    mlSummary: "അഡ്മിൻ പരിശോധനയ്ക്കായി സമർപ്പിച്ച കാർഷിക സാങ്കേതിക വാർത്ത.",
  },
  {
    slug: "seed-scheduled-01-science-expo",
    categorySlug: "technology",
    status: "scheduled",
    scheduledTomorrow: true,
    mlTitle: "നാളെ ആരംഭിക്കുന്ന സംസ്ഥാനതല വിദ്യാർത്ഥി ശാസ്ത്ര പ്രദർശനത്തിൽ നൂറിലധികം നൂതന പ്രോജക്ടുകൾ അണിനിരക്കും",
    mlSummary: "നാളെ രാവിലെ പ്രസിദ്ധീകരിക്കുന്നതിനായി ഷെഡ്യൂൾ ചെയ്ത വാർത്ത.",
  },
  {
    slug: "seed-archived-01-old-exhibition",
    categorySlug: "movies-music",
    status: "archived",
    mlTitle: "കഴിഞ്ഞ മാസം സമാപിച്ച പ്രാദേശിക കലാ-സാംസ്കാരിക മേളയിലെ മികച്ച പ്രദർശനങ്ങളുടെ സംഗ്രഹ റിപ്പോർട്ട്",
    mlSummary: "ആർക്കൈവ് ചെയ്ത സാംസ്കാരിക വാർത്താ പരീക്ഷണ രേഖ.",
  },
];

function ensureMalayalamTitleLength(title: string): string {
  const trimmed = title.trim();
  if (trimmed.length >= 60 && trimmed.length <= 110) return trimmed;
  if (trimmed.length < 60) {
    return `${trimmed} — പ്രാദേശിക വികസന അവലോകനം`.slice(0, 110);
  }
  return trimmed.slice(0, 110);
}

function buildArticleBody(title: string, summary: string, withList: boolean) {
  const headingText = "പ്രധാന വിവരങ്ങൾ";
  const paragraphs = [
    `${summary} പ്രാദേശിക തലത്തിൽ ബന്ധപ്പെട്ട ഉദ്യോഗസ്ഥരും ജനപ്രതിനിധികളും ചേർന്നാണ് പദ്ധതിയുടെ പ്രാഥമിക രൂപരേഖ തയ്യാറാക്കിയത്.`,
    `${title} എന്ന വിഷയത്തിൽ പൊതുജനങ്ങളിൽ നിന്നും വിവിധ സംഘടനകളിൽ നിന്നും ലഭിച്ച നിർദ്ദേശങ്ങൾ കൂടി ഉൾപ്പെടുത്തിയാണ് അന്തിമ നടപടികൾ സ്വീകരിച്ചത്.`,
    `വരും ആഴ്ചകളിൽ ഇതിന്റെ ആദ്യഘട്ട പുരോഗതി വിലയിരുത്തുന്നതിനായി പ്രത്യേക അവലോകന യോഗം ചേരും. സമയബന്ധിതമായി പ്രവൃത്തികൾ പൂർത്തിയാക്കാനാണ് തീരുമാനം.`,
    `സാങ്കേതിക സൗകര്യങ്ങളും പ്രാദേശിക സഹകരണവും ഒരുമിപ്പിക്കുന്നതിലൂടെ സാധാരണക്കാർക്ക് നേരിട്ട് പ്രയോജനം ലഭിക്കുന്ന മാറ്റങ്ങളാണ് പ്രതീക്ഷിക്കുന്നത്.`,
  ];

  const content: Record<string, unknown>[] = [
    {
      type: "paragraph",
      content: [{ type: "text", text: paragraphs[0] }],
    },
    {
      type: "heading",
      attrs: { level: 2 },
      content: [{ type: "text", text: headingText }],
    },
    {
      type: "paragraph",
      content: [{ type: "text", text: paragraphs[1] }],
    },
  ];

  let listHtml = "";
  if (withList) {
    const items = [
      "സമയബന്ധിതമായ നിർവ്വഹണവും ഗുണനിലവാര പരിശോധനയും",
      "പ്രാദേശിക സമിതികളുടെ പങ്കാളിത്തവും സുതാര്യതയും",
      "പൊതുജനങ്ങൾക്കായി പതിവ് പുരോഗതി റിപ്പോർട്ടുകൾ",
    ];

    content.push({
      type: "bulletList",
      content: items.map((item) => ({
        type: "listItem",
        content: [
          {
            type: "paragraph",
            content: [{ type: "text", text: item }],
          },
        ],
      })),
    });

    listHtml = `<ul>${items.map((i) => `<li><p>${i}</p></li>`).join("")}</ul>`;
  }

  content.push(
    {
      type: "paragraph",
      content: [{ type: "text", text: paragraphs[2] }],
    },
    {
      type: "paragraph",
      content: [{ type: "text", text: paragraphs[3] }],
    },
  );

  const body = { type: "doc", content };
  const bodyHtml = [
    `<p>${paragraphs[0]}</p>`,
    `<h2>${headingText}</h2>`,
    `<p>${paragraphs[1]}</p>`,
    listHtml,
    `<p>${paragraphs[2]}</p>`,
    `<p>${paragraphs[3]}</p>`,
  ]
    .filter(Boolean)
    .join("");

  return { body, bodyHtml };
}

function configureCloudinary(): void {
  if (
    !env.CLOUDINARY_CLOUD_NAME ||
    !env.CLOUDINARY_API_KEY ||
    !env.CLOUDINARY_API_SECRET
  ) {
    throw new Error(
      "CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET must be set in server/.env",
    );
  }
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
  });
}

function uploadBufferToCloudinary(
  buffer: Buffer,
  folder: string,
  publicId: string,
): Promise<{ url: string; publicId: string; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        public_id: publicId,
        overwrite: true,
        resource_type: "image",
      },
      (error, result) => {
        if (error || !result) {
          reject(error ?? new Error("Cloudinary upload returned no result"));
          return;
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
        });
      },
    );
    stream.end(buffer);
  });
}

async function generatePlaceholderPng(
  width: number,
  height: number,
  bgHex: string,
  lines: string[],
): Promise<Buffer> {
  const fontSizeMain = Math.max(14, Math.min(44, Math.floor(height * 0.22)));
  const fontSizeSub = Math.max(11, Math.min(24, Math.floor(fontSizeMain * 0.55)));
  const escaped = lines.map((l) =>
    l.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"),
  );

  const totalHeight = escaped.length * (fontSizeMain + 8);
  const startY = Math.max(fontSizeMain, Math.floor((height - totalHeight) / 2) + fontSizeMain);

  const textElements = escaped
    .map((line, idx) => {
      const size = idx === 0 ? fontSizeMain : fontSizeSub;
      const y = startY + idx * (fontSizeSub + 10);
      return `<text x="50%" y="${y}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="${idx === 0 ? "bold" : "normal"}" font-size="${size}" fill="#FFFFFF">${line}</text>`;
    })
    .join("");

  const svg = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <rect width="100%" height="100%" fill="${bgHex}" />
    <rect x="3" y="3" width="${Math.max(1, width - 6)}" height="${Math.max(1, height - 6)}" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="2" />
    ${textElements}
  </svg>`;

  return sharp(Buffer.from(svg)).png().toBuffer();
}

async function fetchOrGenerateArticleImage(index: number): Promise<Buffer> {
  const url = `https://picsum.photos/seed/travancore-seed-${index}/1200/675`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (res.ok) {
      const arr = await res.arrayBuffer();
      if (arr.byteLength > 1000) {
        return Buffer.from(arr);
      }
    }
  } catch {
    // Fall back to sharp-generated image
  }

  const palette = [
    "#14306E",
    "#991B1B",
    "#0F766E",
    "#1D4ED8",
    "#7C2D12",
    "#374151",
  ];
  const color = palette[index % palette.length] ?? "#14306E";
  return generatePlaceholderPng(1200, 675, color, [
    `TRAVANCORE POST SEED #${index}`,
    "1200x675 Cover Placeholder",
  ]);
}

async function fetchOrGenerateEventImage(index: number): Promise<Buffer> {
  const url = `https://picsum.photos/seed/travancore-event-${index}/1200/625`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (res.ok) {
      const arr = await res.arrayBuffer();
      if (arr.byteLength > 1000) {
        return sharp(Buffer.from(arr)).resize(1200, 625, { fit: "cover" }).png().toBuffer();
      }
    }
  } catch {
    // Fall back to sharp-generated image
  }

  const palette = ["#14306E", "#991B1B", "#0F766E", "#4338CA", "#7C2D12", "#0369A1"];
  const color = palette[index % palette.length] ?? "#14306E";
  return generatePlaceholderPng(1200, 625, color, [
    `TRAVANCORE POST EVENT #${index}`,
    "1200x625 Event Banner",
  ]);
}

function getCurrentISTYearMonth(): { year: number; monthIndex: number } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
  }).format(new Date());
  const [y, m] = parts.split("-").map(Number);
  return { year: y!, monthIndex: (m ?? 1) - 1 };
}

function makeISTEventDate(
  monthsAgo: number,
  dayType: "first" | "last" | "mid",
): Date {
  const { year, monthIndex } = getCurrentISTYearMonth();
  const targetUtc = new Date(Date.UTC(year, monthIndex - monthsAgo, 1));
  const y = targetUtc.getUTCFullYear();
  const m = targetUtc.getUTCMonth(); // 0..11

  const pad = (n: number) => String(n).padStart(2, "0");
  if (dayType === "first") {
    return new Date(`${y}-${pad(m + 1)}-01T00:30:00+05:30`);
  }
  if (dayType === "last") {
    const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    return new Date(`${y}-${pad(m + 1)}-${pad(lastDay)}T23:30:00+05:30`);
  }
  return new Date(`${y}-${pad(m + 1)}-15T10:00:00+05:30`);
}

interface SeedEventSpec {
  slug: string;
  title: string;
  monthsAgo: number;
  dayType: "first" | "last" | "mid";
  endDaysOffset?: number;
  dateLabel?: string;
  description: string;
  linkUrl?: string;
  status: "published" | "draft";
}

const SEED_EVENTS: SeedEventSpec[] = [
  {
    slug: "seed-event-01-kochi-maritime-summit",
    title: "കൊച്ചി മാരിടൈം ആൻഡ് ലോജിസ്റ്റിക്സ് ഉച്ചകോടി 2026",
    monthsAgo: 0,
    dayType: "first",
    endDaysOffset: 2,
    dateLabel: "01-03 Current Month",
    description:
      "കേരളത്തിലെ തുറമുഖ വികസനവും സമുദ്രവ്യാപാര സാധ്യതകളും ചർച്ച ചെയ്യുന്ന ദ്വിദിന അന്താരാഷ്ട്ര ഉച്ചകോടി.\nവ്യവസായ പ്രമുഖരും നയരൂപീകരണ വിദഗ്ധരും പങ്കെടുക്കും.",
    linkUrl: "https://example.com/events/kochi-maritime-summit",
    status: "published",
  },
  {
    slug: "seed-event-02-thiruvananthapuram-book-fest",
    title: "തിരുവനന്തപുരം അന്താരാഷ്ട്ര പുസ്തകോത്സവം",
    monthsAgo: 1,
    dayType: "last",
    description:
      "പ്രമുഖ പ്രസാധകരുടെ പുസ്തക പ്രദർശനവും എഴുത്തുകാരുമായുള്ള സംവാദ വേദികളും ഉൾപ്പെടുന്ന സാംസ്കാരിക മേള.",
    linkUrl: "https://example.com/events/tvm-book-fest",
    status: "published",
  },
  {
    slug: "seed-event-03-malabar-tech-conclave",
    title: "Malabar Startup & AI Innovation Conclave",
    monthsAgo: 2,
    dayType: "first",
    endDaysOffset: 1,
    dateLabel: "2-Day Tech Summit",
    description:
      "Founders, engineers, and investors gather in Kozhikode for product demos, workshops, and keynote panels.\nOpen registration for early-stage builders.",
    linkUrl: "https://example.com/events/malabar-tech-conclave",
    status: "published",
  },
  {
    slug: "seed-event-04-thrissur-heritage-expo",
    title: "തൃശൂർ പൈതൃക കലാ-കരകൗശല പ്രദർശനം",
    monthsAgo: 3,
    dayType: "mid",
    description:
      "പരമ്പരാഗത കരകൗശല വസ്തുക്കളുടെയും നാടൻ കലാരൂപങ്ങളുടെയും പ്രദർശനവും വിപണനവും.",
    status: "published",
  },
  {
    slug: "seed-event-05-kottayam-agri-fair",
    title: "കോട്ടയം കാർഷിക-സുഗന്ധവ്യഞ്ജന മേള",
    monthsAgo: 4,
    dayType: "last",
    description:
      "കാർഷികോൽപ്പന്നങ്ങളുടെ മൂല്യവർദ്ധിത സാധ്യതകളും ജൈവകൃഷി പരിശീലനങ്ങളും പരിചയപ്പെടുത്തുന്ന മേള.",
    linkUrl: "https://example.com/events/kottayam-agri-fair",
    status: "published",
  },
  {
    slug: "seed-event-06-alappuzha-backwater-symposium",
    title: "Alappuzha Sustainable Backwater Tourism Forum",
    monthsAgo: 5,
    dayType: "first",
    description:
      "Stakeholders from hospitality, ecology, and local bodies discuss eco-friendly backwater tourism practices.",
    status: "published",
  },
  {
    slug: "seed-event-07-palakkad-classical-music",
    title: "പാലക്കാട് ശാസ്ത്രീയ സംഗീതോത്സവം",
    monthsAgo: 6,
    dayType: "mid",
    endDaysOffset: 3,
    description:
      "പ്രമുഖ സംഗീതജ്ഞർ അണിനിരക്കുന്ന നാല് ദിവസത്തെ സന്ധ്യാ സംഗീത സദസ്സ്.",
    status: "published",
  },
  {
    slug: "seed-event-08-kannur-handloom-week",
    title: "കണ്ണൂർ കൈത്തറി ഡിസൈൻ വാരം",
    monthsAgo: 7,
    dayType: "last",
    description:
      "കൈത്തറി നെയ്ത്തുശാലകളിലെ പുതിയ ഡിസൈനുകളുടെ പ്രദർശനവും യുവ ഡിസൈനർമാരുടെ ശിൽപ്പശാലയും.",
    linkUrl: "https://example.com/events/kannur-handloom-week",
    status: "published",
  },
  {
    slug: "seed-event-09-kollam-coastal-run",
    title: "Kollam Coastal Half Marathon & Wellness Expo",
    monthsAgo: 8,
    dayType: "first",
    description:
      "Community marathon along the Kollam coastline followed by a public health and fitness exhibition.",
    status: "published",
  },
  {
    slug: "seed-event-10-idukki-spice-trail",
    title: "ഇടുക്കി ഹൈറേഞ്ച് പരിസ്ഥിതി-ടൂറിസം സംഗമം",
    monthsAgo: 9,
    dayType: "mid",
    description:
      "പശ്ചിമഘട്ട സംരക്ഷണവും ഉത്തരവാദിത്ത വിനോദസഞ്ചാരവും വിഷയമാക്കിയുള്ള പ്രാദേശിക സമ്മേളനം.",
    status: "published",
  },
  {
    slug: "seed-event-11-wayanad-tribal-craft",
    title: "വയനാട് പരമ്പരാഗത കലാ-ഭക്ഷ്യ മേള",
    monthsAgo: 11,
    dayType: "last",
    description:
      "വയനാട്ടിലെ തനത് കാർഷിക വിഭവങ്ങളുടെയും കരകൗശല ഉൽപ്പന്നങ്ങളുടെയും വാർഷിക പ്രദർശനം.",
    status: "published",
  },
  {
    slug: "seed-event-draft-01-ernakulam-media-forum",
    title: "എറണാകുളം ഡിജിറ്റൽ മീഡിയ ശിൽപ്പശാല (കരട്)",
    monthsAgo: 0,
    dayType: "mid",
    description:
      "പ്രസിദ്ധീകരണത്തിന് മുന്നോടിയായി തയ്യാറാക്കിയ കരട് ഇവന്റ് വിവരണം.",
    status: "draft",
  },
];

interface SeedContactSpec {
  name: string;
  email: string;
  mobile: string;
  country: string;
  region: string;
  company: string;
  industry: ContactIndustry;
  message: string;
  source: string;
  status: ContactMessageStatus;
  emailStatus: ContactEmailStatus;
  emailAttempts: number;
  emailError?: string;
  hoursAgo: number;
}

const SEED_CONTACT_MESSAGES: SeedContactSpec[] = [
  {
    name: "SEED - Arjun Menon",
    email: "seed.arjun@example.com",
    mobile: "+91 98470 11223",
    country: "India",
    region: "Kerala",
    company: "Malabar Media House",
    industry: "Media and Advertising",
    message:
      "We would like to book the site header banner and category sidebar slots for our Onam campaign.\nPlease share rate cards.",
    source: "advertise",
    status: "new",
    emailStatus: "sent",
    emailAttempts: 1,
    hoursAgo: 1,
  },
  {
    name: "SEED - Meera Nair",
    email: "seed.meera@example.com",
    mobile: "+91 94471 22334",
    country: "India",
    region: "Ernakulam",
    company: "Cochin Skyline Builders",
    industry: "Real Estate",
    message:
      "Interested in sponsored real estate features for our upcoming Kochi waterfront project.\nLooking forward to your call.",
    source: "contact",
    status: "new",
    emailStatus: "failed",
    emailAttempts: 3,
    emailError: "SMTP connection timeout",
    hoursAgo: 3,
  },
  {
    name: "SEED - Dr. Vivek Sharma",
    email: "seed.vivek@example.com",
    mobile: "+91 98950 33445",
    country: "India",
    region: "Thiruvananthapuram",
    company: "Travancore Care Hospitals",
    industry: "Healthcare",
    message:
      "ഞങ്ങളുടെ പുതിയ ഹൃദ്രോഗ ചികിത്സാ വിഭാഗത്തെക്കുറിച്ച് ഒരു അവബോധ ക്യാമ്പെയ്ൻ പ്രസിദ്ധീകരിക്കാൻ ആഗ്രഹിക്കുന്നു.",
    source: "contact",
    status: "new",
    emailStatus: "sent",
    emailAttempts: 1,
    hoursAgo: 6,
  },
  {
    name: "SEED - Fatima Al Mansoor",
    email: "seed.fatima@example.com",
    mobile: "+971 50 445 6677",
    country: "UAE",
    region: "Dubai",
    company: "Gulf Retail Group",
    industry: "Retail and E-commerce",
    message:
      "Looking for regional digital ad placements targeting NRIs from Kerala during the festive season.",
    source: "advertise",
    status: "new",
    emailStatus: "pending",
    emailAttempts: 0,
    hoursAgo: 12,
  },
  {
    name: "SEED - Karthik Pillai",
    email: "seed.karthik@example.com",
    mobile: "+91 97450 55667",
    country: "India",
    region: "Kozhikode",
    company: "Calicut EdTech Academy",
    industry: "Education",
    message:
      "Can we partner for the upcoming student science exhibition coverage and podcast sponsorship?",
    source: "contact",
    status: "read",
    emailStatus: "sent",
    emailAttempts: 1,
    hoursAgo: 20,
  },
  {
    name: "SEED - Priya Krishnan",
    email: "seed.priya@example.com",
    mobile: "+44 7700 900123",
    country: "United Kingdom",
    region: "London",
    company: "Backwater Voyages UK",
    industry: "Hospitality and Tourism",
    message:
      "We promote heritage homestays in Alappuzha and Kumarakom and want to advertise in your Tourism section.",
    source: "advertise",
    status: "read",
    emailStatus: "failed",
    emailAttempts: 2,
    emailError: "535 Authentication failed",
    hoursAgo: 32,
  },
  {
    name: "SEED - Rajesh Varma",
    email: "seed.rajesh@example.com",
    mobile: "+91 98460 77889",
    country: "India",
    region: "Thrissur",
    company: "South FinServe Ltd",
    industry: "Finance and Banking",
    message:
      "Requesting media kit for business news category sponsorships for Q3 and Q4.",
    source: "contact",
    status: "read",
    emailStatus: "sent",
    emailAttempts: 1,
    hoursAgo: 48,
  },
  {
    name: "SEED - Anitha Thomas",
    email: "seed.anitha@example.com",
    mobile: "+1 415 555 0198",
    country: "United States",
    region: "California",
    company: "Kochi Cloud Systems",
    industry: "Technology",
    message:
      "Would like to submit a press release about our new Malayalam AI voice assistant launch in Technopark.",
    source: "contact",
    status: "replied",
    emailStatus: "sent",
    emailAttempts: 1,
    hoursAgo: 72,
  },
  {
    name: "SEED - Sunil Kumar",
    email: "seed.sunil@example.com",
    mobile: "+91 99470 88990",
    country: "India",
    region: "Kottayam",
    company: "Travancore Motors",
    industry: "Automobile",
    message:
      "Seeking homepage hero banner availability for our electric SUV showroom launch across central Kerala.",
    source: "advertise",
    status: "replied",
    emailStatus: "sent",
    emailAttempts: 1,
    hoursAgo: 96,
  },
  {
    name: "SEED - Lakshmi Devi",
    email: "seed.lakshmi@example.com",
    mobile: "+91 94460 12309",
    country: "India",
    region: "Palakkad",
    company: "Green Valley Civic Trust",
    industry: "Government and NGO",
    message:
      "Sharing details of our district-level river conservation drive and public awareness seminar.",
    source: "contact",
    status: "replied",
    emailStatus: "failed",
    emailAttempts: 3,
    emailError: "Recipient mailbox temporarily unavailable",
    hoursAgo: 120,
  },
  {
    name: "SEED - Mathew George",
    email: "seed.mathew@example.com",
    mobile: "+65 8123 4567",
    country: "Singapore",
    region: "Central",
    company: "Spice Route Exports",
    industry: "Other",
    message:
      "Interested in connecting with your editorial desk regarding our Kerala diaspora business summit.",
    source: "contact",
    status: "archived",
    emailStatus: "sent",
    emailAttempts: 1,
    hoursAgo: 160,
  },
  {
    name: "SEED - Deepa Chandran",
    email: "seed.deepa@example.com",
    mobile: "+91 98472 65432",
    country: "India",
    region: "Kannur",
    company: "North Malabar Handlooms",
    industry: "Retail and E-commerce",
    message:
      "Thank you for covering our artisan cooperative exhibition last month. Reaching out for event listing details.",
    source: "contact",
    status: "archived",
    emailStatus: "sent",
    emailAttempts: 1,
    hoursAgo: 200,
  },
];

async function cleanSeedData(): Promise<void> {
  configureCloudinary();

  const seedUser = await User.findOne({ email: SEED_EDITOR_EMAIL }).select("_id email");

  const articleFilter = seedUser
    ? { $or: [{ slug: { $regex: /^seed-/ } }, { author: seedUser._id }] }
    : { slug: { $regex: /^seed-/ } };

  const deletedArticles = await Article.deleteMany(articleFilter);
  const deletedEvents = await Event.deleteMany({ slug: { $regex: /^seed-event-/ } });
  const deletedContactMessages = await ContactMessage.deleteMany({
    name: { $regex: /^SEED - / },
  });
  const deletedAds = await Ad.deleteMany({ title: { $regex: /^SEED - / } });
  const deletedTags = await Tag.deleteMany({ slug: { $regex: /^seed-/ } });
  const deletedUser = seedUser
    ? await User.deleteOne({ _id: seedUser._id })
    : { deletedCount: 0 };

  let cloudinaryDeleted = 0;
  try {
    const result = (await cloudinary.api.delete_resources_by_prefix(
      `${SEED_CLOUDINARY_PREFIX}/`,
    )) as { deleted?: Record<string, string> };
    cloudinaryDeleted = Object.keys(result.deleted ?? {}).length;
    await cloudinary.api.delete_folder(`${SEED_CLOUDINARY_PREFIX}/articles`).catch(() => {});
    await cloudinary.api.delete_folder(`${SEED_CLOUDINARY_PREFIX}/events`).catch(() => {});
    await cloudinary.api.delete_folder(`${SEED_CLOUDINARY_PREFIX}/ads`).catch(() => {});
    await cloudinary.api.delete_folder(SEED_CLOUDINARY_PREFIX).catch(() => {});
  } catch (err) {
    console.warn("[seed:test:clean] Cloudinary cleanup warning:", err);
  }

  console.log("\n=== SEED CLEANUP COMPLETE ===");
  console.log(`Articles deleted : ${deletedArticles.deletedCount}`);
  console.log(`Events deleted   : ${deletedEvents.deletedCount}`);
  console.log(`Messages deleted : ${deletedContactMessages.deletedCount}`);
  console.log(`Ads deleted      : ${deletedAds.deletedCount}`);
  console.log(`Tags deleted     : ${deletedTags.deletedCount}`);
  console.log(`Seed user deleted: ${deletedUser.deletedCount}`);
  console.log(`Cloudinary assets: ${cloudinaryDeleted} removed under ${SEED_CLOUDINARY_PREFIX}/`);
}

async function runSeed(): Promise<void> {
  configureCloudinary();

  // Check admin user for Ad.createdBy
  const adminUser = await User.findOne({ role: "admin" }).sort({ createdAt: 1 });
  if (!adminUser) {
    console.error("ERROR: No admin user found in the database. Run 'npm run seed:admin' first.");
    process.exit(1);
  }

  // 0. Seed editor user
  const rawPassword =
    process.env.SEED_EDITOR_PASSWORD?.trim() ||
    crypto.randomBytes(12).toString("base64url");
  const passwordHash = await bcrypt.hash(rawPassword, 10);

  const seedUser = await User.findOneAndUpdate(
    { email: SEED_EDITOR_EMAIL },
    {
      $set: {
        name: "Seed Newsroom Editor",
        email: SEED_EDITOR_EMAIL,
        passwordHash,
        role: "editor",
        isActive: true,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

  // 1. Categories
  const categoryReport: { slug: string; status: "existing" | "created" }[] = [];
  const categoryBySlug = new Map<string, Types.ObjectId>();

  for (const cat of REQUIRED_CATEGORIES) {
    const existing = await Category.findOne({ slug: cat.slug });
    if (existing) {
      categoryBySlug.set(cat.slug, existing._id);
      categoryReport.push({ slug: cat.slug, status: "existing" });
    } else {
      const created = await Category.create({
        name: cat.en,
        slug: cat.slug,
        layout: "category-default",
        showInMenu: true,
        order: cat.order,
        isActive: true,
      });
      categoryBySlug.set(cat.slug, created._id);
      categoryReport.push({ slug: cat.slug, status: "created" });
    }
  }

  console.log("\nCategories check:");
  for (const r of categoryReport) {
    console.log(`  - ${r.slug}: ${r.status}`);
  }

  // Load subcategories grouped by category id (optional attachment)
  const allSubcategories = await Subcategory.find({ isActive: true }).select("_id category");
  const subcatByCatId = new Map<string, Types.ObjectId[]>();
  for (const sub of allSubcategories) {
    const key = sub.category.toString();
    const list = subcatByCatId.get(key) ?? [];
    list.push(sub._id);
    subcatByCatId.set(key, list);
  }

  // 2. Tags
  const tagIds: Types.ObjectId[] = [];
  for (const t of SEED_TAGS) {
    const tagDoc = await Tag.findOneAndUpdate(
      { slug: t.slug },
      {
        $set: {
          name: t.en,
          slug: t.slug,
          isActive: true,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    tagIds.push(tagDoc._id);
  }

  // 3. Upload pool of 12 article cover images
  let imagesUploaded = 0;
  const coverPool: { url: string; publicId: string; alt: string }[] = [];
  for (let i = 1; i <= 12; i += 1) {
    const buf = await fetchOrGenerateArticleImage(i);
    const uploaded = await uploadBufferToCloudinary(
      buf,
      `${SEED_CLOUDINARY_PREFIX}/articles`,
      `cover-${String(i).padStart(2, "0")}`,
    );
    imagesUploaded += 1;
    coverPool.push({
      url: uploaded.url,
      publicId: uploaded.publicId,
      alt: `Travancore Post news illustration ${i}`,
    });
  }

  // 4. Articles
  const now = Date.now();
  const articleCountsByStatus: Record<ArticleStatus, number> = {
    published: 0,
    draft: 0,
    review: 0,
    scheduled: 0,
    archived: 0,
  };

  // Spread 34 published articles across last 72h:
  // first 4 within last hour (12m..52m), next 6 within 6h (1.5h..5.5h), rest 7h..70h
  const computePublishedAt = (idx: number): Date => {
    if (idx < 4) {
      const minsAgo = 12 + idx * 13;
      return new Date(now - minsAgo * 60 * 1000);
    }
    if (idx < 10) {
      const minsAgo = 90 + (idx - 4) * 45;
      return new Date(now - minsAgo * 60 * 1000);
    }
    const hoursAgo = 7 + Math.round(((idx - 10) / 24) * 63);
    return new Date(now - hoursAgo * 60 * 60 * 1000);
  };

  for (let i = 0; i < ML_ARTICLE_SPECS.length; i += 1) {
    const spec = ML_ARTICLE_SPECS[i]!;
    const catId = categoryBySlug.get(spec.categorySlug)!;
    const subcats = subcatByCatId.get(catId.toString()) ?? [];
    const subcategoryId = subcats.length > 0 && i % 3 === 0 ? subcats[i % subcats.length] : undefined;

    const mlTitle = ensureMalayalamTitleLength(spec.mlTitle);
    const { body, bodyHtml } = buildArticleBody(mlTitle, spec.mlSummary, i % 2 === 0);

    const tagSlice = [
      tagIds[i % tagIds.length]!,
      tagIds[(i + 3) % tagIds.length]!,
      ...(i % 2 === 0 ? [tagIds[(i + 6) % tagIds.length]!] : []),
    ];

    const publishedAt = computePublishedAt(i);
    const createdAt = new Date(publishedAt.getTime() - 15 * 60 * 1000);
    const updatedAt = new Date(publishedAt.getTime() - 5 * 60 * 1000);
    const viewCount = 50 + Math.floor(Math.random() * 4951);
    const coverImage = spec.noCover ? undefined : coverPool[i % coverPool.length];
    const seedKeywords = buildSeedKeywords(spec.slug, spec.categorySlug);

    await Article.findOneAndUpdate(
      { slug: spec.slug },
      {
        $set: {
          slug: spec.slug,
          title: mlTitle,
          summary: spec.mlSummary.slice(0, 250),
          body,
          bodyHtml,
          ...(coverImage ? { coverImage } : {}),
          category: catId,
          ...(subcategoryId ? { subcategory: subcategoryId } : {}),
          tags: tagSlice,
          keywords: seedKeywords,
          author: seedUser._id,
          status: "published",
          publishedAt,
          statusHistory: [
            {
              from: "draft",
              to: "published",
              by: seedUser._id,
              at: publishedAt,
              note: "Seeded published article",
            },
          ],
          viewCount,
          createdAt,
          updatedAt,
        },
        ...(spec.noCover ? { $unset: { coverImage: "" } } : {}),
      },
      { upsert: true, timestamps: false },
    );

    articleCountsByStatus.published += 1;
  }

  // 5 admin-test articles (2 drafts, 1 review, 1 scheduled tomorrow, 1 archived)
  for (let i = 0; i < ADMIN_TEST_ARTICLES.length; i += 1) {
    const spec = ADMIN_TEST_ARTICLES[i]!;
    const catId = categoryBySlug.get(spec.categorySlug)!;
    const mlTitle = ensureMalayalamTitleLength(spec.mlTitle);
    const { body, bodyHtml } = buildArticleBody(mlTitle, spec.mlSummary, false);
    const coverImage = coverPool[(i + 4) % coverPool.length];
    const tomorrow = new Date(now + 24 * 60 * 60 * 1000);
    const seedKeywords = buildSeedKeywords(spec.slug, spec.categorySlug);

    await Article.findOneAndUpdate(
      { slug: spec.slug },
      {
        $set: {
          slug: spec.slug,
          title: mlTitle,
          summary: spec.mlSummary.slice(0, 250),
          body,
          bodyHtml,
          coverImage,
          category: catId,
          tags: [tagIds[i % tagIds.length]!],
          keywords: seedKeywords,
          author: seedUser._id,
          status: spec.status,
          ...(spec.scheduledTomorrow ? { scheduledAt: tomorrow } : {}),
          ...(spec.status === "archived" ? { archivedAt: new Date(now) } : {}),
          statusHistory:
            spec.status === "draft"
              ? []
              : [
                  {
                    from: "draft",
                    to: spec.status,
                    by: seedUser._id,
                    at: new Date(now),
                    note: `Seeded ${spec.status} article`,
                  },
                ],
          viewCount: 0,
        },
      },
      { upsert: true },
    );

    articleCountsByStatus[spec.status] = (articleCountsByStatus[spec.status] ?? 0) + 1;
  }

  // 5. Ads (read slots from DB)
  const dbSlots = await Slot.find().sort({ layout: 1, order: 1 });
  const slotByKey = new Map<string, ISlot>();
  for (const s of dbSlots) {
    slotByKey.set(s.key, s);
  }

  const yesterday = new Date(now - 24 * 60 * 60 * 1000);
  const in30Days = new Date(now + 30 * 24 * 60 * 60 * 1000);
  const tenDaysAgo = new Date(now - 10 * 24 * 60 * 60 * 1000);
  const nextWeek = new Date(now + 7 * 24 * 60 * 60 * 1000);
  const nextMonth = new Date(now + 37 * 24 * 60 * 60 * 1000);

  const skippedSlots: string[] = [];
  const adStateCounts: Record<string, number> = {
    live: 0,
    paused: 0,
    ended: 0,
    scheduled: 0,
  };

  interface SeedAdSpec {
    title: string;
    advertiserName: string;
    slotKey: string;
    bgHex: string;
    labelSuffix?: string;
    weight: number;
    status: "active" | "paused" | "ended";
    startDate: Date;
    endDate: Date;
    targeting?: {
      layouts?: string[];
      categories?: Types.ObjectId[];
    };
    withMobile?: boolean;
    stateBucket: "live" | "paused" | "ended" | "scheduled";
  }

  const businessCatId = categoryBySlug.get("business")!;

  const adSpecs: SeedAdSpec[] = [
    {
      title: "SEED - Site Header Banner",
      advertiserName: "Sample Resort",
      slotKey: "site-header-banner",
      bgHex: "#14306E",
      weight: 1,
      status: "active",
      startDate: yesterday,
      endDate: in30Days,
      stateBucket: "live",
    },
    {
      title: "SEED - Home Hero Below",
      advertiserName: "Sample Realty",
      slotKey: "home-hero-below",
      bgHex: "#991B1B",
      weight: 1,
      status: "active",
      startDate: yesterday,
      endDate: in30Days,
      stateBucket: "live",
    },
    {
      title: "SEED - Home Sidebar Tall",
      advertiserName: "Sample Media",
      slotKey: "home-sidebar-tall",
      bgHex: "#0F766E",
      weight: 1,
      status: "active",
      startDate: yesterday,
      endDate: in30Days,
      stateBucket: "live",
    },
    {
      title: "SEED - Home Sidebar Square A",
      advertiserName: "Sample Resort",
      slotKey: "home-sidebar-square",
      bgHex: "#1D4ED8",
      labelSuffix: "A (w:1)",
      weight: 1,
      status: "active",
      startDate: yesterday,
      endDate: in30Days,
      stateBucket: "live",
    },
    {
      title: "SEED - Home Sidebar Square B (Weighted)",
      advertiserName: "Sample Realty",
      slotKey: "home-sidebar-square",
      bgHex: "#B45309",
      labelSuffix: "B (w:3)",
      weight: 3,
      status: "active",
      startDate: yesterday,
      endDate: in30Days,
      stateBucket: "live",
    },
    {
      title: "SEED - Home Mid Wide",
      advertiserName: "Sample Media",
      slotKey: "home-mid-wide",
      bgHex: "#4338CA",
      weight: 1,
      status: "active",
      startDate: yesterday,
      endDate: in30Days,
      stateBucket: "live",
    },
    {
      title: "SEED - Home Business Top",
      advertiserName: "Sample Realty",
      slotKey: "home-business-top",
      bgHex: "#047857",
      weight: 1,
      status: "active",
      startDate: yesterday,
      endDate: in30Days,
      stateBucket: "live",
    },
    {
      title: "SEED - Site Footer Banner",
      advertiserName: "Sample Resort",
      slotKey: "site-footer-banner",
      bgHex: "#1E293B",
      weight: 1,
      status: "active",
      startDate: yesterday,
      endDate: in30Days,
      stateBucket: "live",
    },
    // Mobile creative test on search-top-strip (leaves home-mid-strip & home-podcast-top empty)
    {
      title: "SEED - Search Top Strip (Desktop + Mobile)",
      advertiserName: "Sample Media",
      slotKey: "search-top-strip",
      bgHex: "#7C2D12",
      weight: 1,
      status: "active",
      startDate: yesterday,
      endDate: in30Days,
      withMobile: true,
      stateBucket: "live",
    },
    // Targeting tests
    {
      title: "SEED - Business Category Sidebar Square",
      advertiserName: "Sample Realty",
      slotKey: "category-sidebar-square",
      bgHex: "#0369A1",
      labelSuffix: "BUSINESS ONLY",
      weight: 1,
      status: "active",
      startDate: yesterday,
      endDate: in30Days,
      targeting: { categories: [businessCatId] },
      stateBucket: "live",
    },
    {
      title: "SEED - Article Sidebar Square",
      advertiserName: "Sample Media",
      slotKey: "article-sidebar-square",
      bgHex: "#6D28D9",
      labelSuffix: "ARTICLE",
      weight: 1,
      status: "active",
      startDate: yesterday,
      endDate: in30Days,
      stateBucket: "live",
    },
    // Admin list testing: paused, ended, scheduled
    {
      title: "SEED - Paused Campaign",
      advertiserName: "Sample Resort",
      slotKey: "article-inline",
      bgHex: "#4B5563",
      labelSuffix: "PAUSED",
      weight: 1,
      status: "paused",
      startDate: yesterday,
      endDate: in30Days,
      stateBucket: "paused",
    },
    {
      title: "SEED - Ended Campaign",
      advertiserName: "Sample Realty",
      slotKey: "article-inline",
      bgHex: "#374151",
      labelSuffix: "ENDED",
      weight: 1,
      status: "ended",
      startDate: tenDaysAgo,
      endDate: yesterday,
      stateBucket: "ended",
    },
    {
      title: "SEED - Scheduled Next Week Campaign",
      advertiserName: "Sample Media",
      slotKey: "article-bottom-wide",
      bgHex: "#1D4ED8",
      labelSuffix: "SCHEDULED",
      weight: 1,
      status: "active",
      startDate: nextWeek,
      endDate: nextMonth,
      stateBucket: "scheduled",
    },
  ];

  for (let i = 0; i < adSpecs.length; i += 1) {
    const spec = adSpecs[i]!;
    const slot = slotByKey.get(spec.slotKey);
    if (!slot) {
      skippedSlots.push(`${spec.slotKey} (${spec.title})`);
      continue;
    }

    const formatSpec = getAdFormatSpec(slot.format);
    const slugKey = spec.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const desktopPng = await generatePlaceholderPng(
      formatSpec.width,
      formatSpec.height,
      spec.bgHex,
      [
        `TEST AD ${formatSpec.width}x${formatSpec.height}`,
        `${slot.key} | SEED${spec.labelSuffix ? ` | ${spec.labelSuffix}` : ""}`,
      ],
    );

    const desktopUploaded = await uploadBufferToCloudinary(
      desktopPng,
      `${SEED_CLOUDINARY_PREFIX}/ads`,
      `${slugKey}-desktop`,
    );
    imagesUploaded += 1;

    let mobileCreative:
      | { url: string; publicId: string; alt: string; width: number; height: number }
      | undefined;

    if (
      spec.withMobile &&
      !formatSpec.mobile.hidden &&
      formatSpec.mobile.width &&
      formatSpec.mobile.height
    ) {
      const mobilePng = await generatePlaceholderPng(
        formatSpec.mobile.width,
        formatSpec.mobile.height,
        spec.bgHex,
        [
          `TEST AD ${formatSpec.mobile.width}x${formatSpec.mobile.height}`,
          `${slot.key} MOBILE | SEED`,
        ],
      );
      const mobileUploaded = await uploadBufferToCloudinary(
        mobilePng,
        `${SEED_CLOUDINARY_PREFIX}/ads`,
        `${slugKey}-mobile`,
      );
      imagesUploaded += 1;
      mobileCreative = {
        url: mobileUploaded.url,
        publicId: mobileUploaded.publicId,
        alt: `${spec.title} mobile creative`,
        width: mobileUploaded.width,
        height: mobileUploaded.height,
      };
    }

    await Ad.findOneAndUpdate(
      { title: spec.title },
      {
        $set: {
          advertiserName: spec.advertiserName,
          title: spec.title,
          creative: {
            url: desktopUploaded.url,
            publicId: desktopUploaded.publicId,
            alt: `${spec.title} creative`,
            width: desktopUploaded.width,
            height: desktopUploaded.height,
          },
          ...(mobileCreative ? { mobileCreative } : {}),
          targetUrl: `https://example.com/${slot.key}`,
          slots: [slot.key],
          targeting: {
            layouts: spec.targeting?.layouts ?? [],
            categories: spec.targeting?.categories ?? [],
          },
          startDate: spec.startDate,
          endDate: spec.endDate,
          status: spec.status,
          weight: spec.weight,
          createdBy: adminUser._id,
        },
        ...(mobileCreative ? {} : { $unset: { mobileCreative: "" } }),
      },
      { upsert: true, new: true },
    );

    adStateCounts[spec.stateBucket] = (adStateCounts[spec.stateBucket] ?? 0) + 1;
  }

  if (skippedSlots.length > 0) {
    console.warn("\nSkipped ads for missing slots (run 'npm run seed:slots' first):");
    for (const s of skippedSlots) {
      console.warn(`  - ${s}`);
    }
  }

  // 5b. Events (11 published + 1 draft, 1200x625 cover images in travancore-post/seed/events)
  let seededPublishedEvents = 0;
  let seededDraftEvents = 0;

  for (let i = 0; i < SEED_EVENTS.length; i += 1) {
    const spec = SEED_EVENTS[i]!;
    const eventBuf = await fetchOrGenerateEventImage(i + 1);
    const uploaded = await uploadBufferToCloudinary(
      eventBuf,
      `${SEED_CLOUDINARY_PREFIX}/events`,
      `event-${String(i + 1).padStart(2, "0")}`,
    );
    imagesUploaded += 1;

    const eventDate = makeISTEventDate(spec.monthsAgo, spec.dayType);
    const endDate = spec.endDaysOffset
      ? new Date(eventDate.getTime() + spec.endDaysOffset * 24 * 60 * 60 * 1000)
      : undefined;
    const publishedAt = spec.status === "published" ? new Date(now - i * 3600 * 1000) : undefined;

    await Event.findOneAndUpdate(
      { slug: spec.slug },
      {
        $set: {
          title: spec.title,
          slug: spec.slug,
          coverImage: {
            url: uploaded.url,
            publicId: uploaded.publicId,
            alt: spec.title,
          },
          eventDate,
          ...(endDate ? { endDate } : {}),
          ...(spec.dateLabel ? { dateLabel: spec.dateLabel } : {}),
          description: spec.description,
          ...(spec.linkUrl ? { linkUrl: spec.linkUrl } : {}),
          status: spec.status,
          ...(publishedAt ? { publishedAt } : {}),
          createdBy: adminUser._id,
        },
        $unset: {
          ...(endDate ? {} : { endDate: "" }),
          ...(spec.dateLabel ? {} : { dateLabel: "" }),
          ...(spec.linkUrl ? {} : { linkUrl: "" }),
          ...(publishedAt ? {} : { publishedAt: "" }),
        },
      },
      { upsert: true, new: true },
    );

    if (spec.status === "published") {
      seededPublishedEvents += 1;
    } else {
      seededDraftEvents += 1;
    }
  }

  // 5c. Contact messages (12 sample messages)
  let seededContactCount = 0;
  for (const spec of SEED_CONTACT_MESSAGES) {
    const createdAt = new Date(now - spec.hoursAgo * 60 * 60 * 1000);
    const isHandled = spec.status !== "new";

    await ContactMessage.findOneAndUpdate(
      { name: spec.name, email: spec.email },
      {
        $set: {
          name: spec.name,
          email: spec.email,
          mobile: spec.mobile,
          country: spec.country,
          region: spec.region,
          company: spec.company,
          industry: spec.industry,
          message: spec.message,
          consent: true,
          consentAt: createdAt,
          source: spec.source,
          status: spec.status,
          ...(isHandled
            ? { handledBy: adminUser._id, handledAt: createdAt }
            : {}),
          emailStatus: spec.emailStatus,
          emailAttempts: spec.emailAttempts,
          ...(spec.emailError ? { emailError: spec.emailError } : {}),
          ipHash: crypto
            .createHash("sha256")
            .update(`seed:${spec.email}`)
            .digest("hex"),
          userAgent: "SeedScript/1.0",
          createdAt,
          updatedAt: createdAt,
        },
        $unset: {
          ...(isHandled ? {} : { handledBy: "", handledAt: "" }),
          ...(spec.emailError ? {} : { emailError: "" }),
        },
      },
      { upsert: true, timestamps: false },
    );
    seededContactCount += 1;
  }

  // 6. Cache revalidation
  let revalidated = false;
  const revalidateSecret = env.REVALIDATE_SECRET?.trim();
  if (revalidateSecret) {
    try {
      const clientBaseUrl = env.CLIENT_URL.replace(/\/+$/, "");
      const tagsToRevalidate = [
        "articles",
        "events",
        ...REQUIRED_CATEGORIES.map((c) => `category:${c.slug}`),
      ];
      const res = await fetch(`${clientBaseUrl}/api/revalidate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-revalidate-secret": revalidateSecret,
        },
        body: JSON.stringify({ type: "seed", tags: tagsToRevalidate }),
        signal: AbortSignal.timeout(5000),
      });
      revalidated = res.ok;
      if (!res.ok) {
        console.warn(`\n[Revalidate] Client returned HTTP ${res.status}. Restart/refresh client dev server if cached.`);
      }
    } catch {
      console.warn("\n[Revalidate] Could not reach client /api/revalidate. Restart the client dev server to see fresh data.");
    }
  } else {
    console.log("\n[Revalidate] REVALIDATE_SECRET not set. Restart the client dev server if ISR/cache is enabled.");
  }

  // 7. Summary table
  const createdCats = categoryReport.filter((c) => c.status === "created").length;
  const existingCats = categoryReport.filter((c) => c.status === "existing").length;

  console.log("\n=== SEED SUMMARY ===");
  console.table([
    { item: "Categories", details: `created=${createdCats}, existing=${existingCats}, total=${REQUIRED_CATEGORIES.length}` },
    { item: "Tags", details: `upserted=${SEED_TAGS.length}` },
    {
      item: "Articles (by status)",
      details: `published=${articleCountsByStatus.published}, draft=${articleCountsByStatus.draft}, review=${articleCountsByStatus.review}, scheduled=${articleCountsByStatus.scheduled}, archived=${articleCountsByStatus.archived}`,
    },
    {
      item: "Events (by status)",
      details: `published=${seededPublishedEvents}, draft=${seededDraftEvents}`,
    },
    {
      item: "Contact messages",
      details: `upserted=${seededContactCount}`,
    },
    {
      item: "Ads (by state)",
      details: `live=${adStateCounts.live}, paused=${adStateCounts.paused}, ended=${adStateCounts.ended}, scheduled=${adStateCounts.scheduled}`,
    },
    { item: "Images uploaded", details: `${imagesUploaded} (Cloudinary: ${SEED_CLOUDINARY_PREFIX}/)` },
    { item: "Revalidation", details: revalidated ? "Triggered OK" : "Not triggered (restart client dev server)" },
  ]);

  // 8. Ad map for home & site slots
  const homeAndSiteSlots = dbSlots.filter(
    (s) => s.layout === "home" || s.layout === "site",
  );
  const liveAds = await Ad.find({
    status: "active",
    startDate: { $lte: new Date(now) },
    endDate: { $gte: new Date(now) },
  }).select("title slots weight");

  console.log("\n=== AD MAP (site & home slots) ===");
  if (homeAndSiteSlots.length === 0) {
    console.log("  No site/home slots found in DB. Run 'npm run seed:slots' first.");
  } else {
    const rows = homeAndSiteSlots.map((slot) => {
      const matching = liveAds.filter((a) => a.slots.includes(slot.key));
      return {
        layout: slot.layout,
        slotKey: slot.key,
        liveAds:
          matching.length > 0
            ? matching.map((m) => `${m.title} (w:${m.weight})`).join(" | ")
            : "EMPTY",
      };
    });
    console.table(rows);
  }

  console.log("\n=== SEED EDITOR CREDENTIALS ===");
  console.log(`Email   : ${SEED_EDITOR_EMAIL}`);
  console.log(`Password: ${rawPassword}`);
  console.log("\nTo clean up all seed data later, run:");
  console.log("  npm run seed:test:clean -- --confirm");
}

async function main(): Promise<void> {
  if (env.NODE_ENV === "production") {
    console.error("REFUSED: seedTestData cannot run when NODE_ENV=production.");
    process.exit(1);
  }

  const args = process.argv.slice(2);
  if (!args.includes("--confirm")) {
    console.error(
      "REFUSED: Missing required --confirm flag.\nUsage:\n  npm run seed:test -- --confirm\n  npm run seed:test:clean -- --confirm",
    );
    process.exit(1);
  }

  if (!env.MONGODB_URI) {
    console.error("ERROR: MONGODB_URI must be set in server/.env.");
    process.exit(1);
  }

  const isClean = args.includes("--clean");
  await connectDatabase();

  try {
    const dbName =
      mongoose.connection.db?.databaseName ||
      mongoose.connection.name ||
      "(unknown)";
    console.log(`Connected to database: ${dbName}`);

    if (isClean) {
      await cleanSeedData();
    } else {
      await runSeed();
    }
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((error: unknown) => {
  console.error("seedTestData failed:", error);
  process.exit(1);
});
