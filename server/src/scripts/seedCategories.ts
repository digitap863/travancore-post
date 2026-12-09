import mongoose from "mongoose";
import { connectDatabase } from "../config/db.js";
import { env } from "../config/env.js";
import { Category } from "../models/Category.js";
import { Subcategory } from "../models/Subcategory.js";

interface SeedSubcategory {
  en: string;
  ml: string;
  slug: string;
}

interface SeedCategory {
  en: string;
  ml: string;
  slug: string;
  subs: SeedSubcategory[];
}

const CATEGORIES_SEED: SeedCategory[] = [
  {
    en: "Kerala",
    ml: "കേരളം",
    slug: "kerala",
    subs: [
      { en: "Thiruvananthapuram", ml: "തിരുവനന്തപുരം", slug: "thiruvananthapuram" },
      { en: "Kollam", ml: "കൊല്ലം", slug: "kollam" },
      { en: "Pathanamthitta", ml: "പത്തനംതിട്ട", slug: "pathanamthitta" },
      { en: "Alappuzha", ml: "ആലപ്പുഴ", slug: "alappuzha" },
      { en: "Kottayam", ml: "കോട്ടയം", slug: "kottayam" },
      { en: "Idukki", ml: "ഇടുക്കി", slug: "idukki" },
      { en: "Ernakulam", ml: "എറണാകുളം", slug: "ernakulam" },
      { en: "Thrissur", ml: "തൃശ്ശൂർ", slug: "thrissur" },
      { en: "Palakkad", ml: "പാലക്കാട്", slug: "palakkad" },
      { en: "Malappuram", ml: "മലപ്പുറം", slug: "malappuram" },
      { en: "Kozhikode", ml: "കോഴിക്കോട്", slug: "kozhikode" },
      { en: "Wayanad", ml: "വയനാട്", slug: "wayanad" },
      { en: "Kannur", ml: "കണ്ണൂർ", slug: "kannur" },
      { en: "Kasaragod", ml: "കാസർഗോഡ്", slug: "kasaragod" },
    ],
  },
  {
    en: "India",
    ml: "ഇന്ത്യ",
    slug: "india",
    subs: [
      { en: "Delhi", ml: "ഡൽഹി", slug: "delhi" },
      { en: "States", ml: "സംസ്ഥാനങ്ങൾ", slug: "states" },
      { en: "Elections", ml: "തിരഞ്ഞെടുപ്പ്", slug: "elections" },
      { en: "Defence", ml: "പ്രതിരോധം", slug: "defence" },
    ],
  },
  { en: "World", ml: "ലോകം", slug: "world", subs: [] },
  { en: "Politics", ml: "രാഷ്ട്രീയം", slug: "politics", subs: [] },
  {
    en: "Business",
    ml: "ബിസിനസ്",
    slug: "business",
    subs: [
      { en: "Markets", ml: "വിപണി", slug: "markets" },
      { en: "Companies", ml: "കമ്പനികൾ", slug: "companies" },
      { en: "Economy", ml: "സമ്പദ്‌വ്യവസ്ഥ", slug: "economy" },
      { en: "Startups", ml: "സ്റ്റാർട്ടപ്പുകൾ", slug: "startups" },
      { en: "Banking & Finance", ml: "ബാങ്കിംഗ് & ഫിനാൻസ്", slug: "banking-finance" },
      { en: "Real Estate", ml: "റിയൽ എസ്റ്റേറ്റ്", slug: "real-estate" },
      { en: "Agriculture", ml: "കൃഷി", slug: "agriculture" },
      { en: "Personal Finance", ml: "വ്യക്തിഗത ധനകാര്യം", slug: "personal-finance" },
    ],
  },
  {
    en: "Film & Entertainment",
    ml: "സിനിമ & വിനോദം",
    slug: "film",
    subs: [
      { en: "Movie News", ml: "സിനിമാ വാർത്തകൾ", slug: "movie-news" },
      { en: "Interviews", ml: "അഭിമുഖങ്ങൾ", slug: "interviews" },
      { en: "OTT", ml: "ഒ.ടി.ടി", slug: "ott" },
      { en: "Television", ml: "ടെലിവിഷൻ", slug: "television" },
      { en: "Reviews", ml: "നിരൂപണങ്ങൾ", slug: "reviews" },
      { en: "Box Office", ml: "ബോക്സ് ഓഫീസ്", slug: "box-office" },
      { en: "Music", ml: "സംഗീതം", slug: "music" },
      { en: "Celebrities", ml: "താരങ്ങൾ", slug: "celebrities" },
    ],
  },
  {
    en: "Sports",
    ml: "കായികം",
    slug: "sports",
    subs: [
      { en: "Cricket", ml: "ക്രിക്കറ്റ്", slug: "cricket" },
      { en: "Football", ml: "ഫുട്ബോൾ", slug: "football" },
      { en: "Olympics", ml: "ഒളിമ്പിക്സ്", slug: "olympics" },
      { en: "Tennis", ml: "ടെന്നീസ്", slug: "tennis" },
      { en: "Other Sports", ml: "മറ്റ് കായിക ഇനങ്ങൾ", slug: "other-sports" },
    ],
  },
  { en: "Crime", ml: "ക്രൈം", slug: "crime", subs: [] },
  {
    en: "Lifestyle",
    ml: "ലൈഫ്‌സ്റ്റൈൽ",
    slug: "lifestyle",
    subs: [
      { en: "Fashion", ml: "ഫാഷൻ", slug: "fashion" },
      { en: "Relationships", ml: "ബന്ധങ്ങൾ", slug: "relationships" },
      { en: "Home & Garden", ml: "വീടും പൂന്തോട്ടവും", slug: "home-garden" },
      { en: "Wellness", ml: "ആരോഗ്യവും ക്ഷേമവും", slug: "wellness" },
    ],
  },
  {
    en: "Health",
    ml: "ആരോഗ്യം",
    slug: "health",
    subs: [
      { en: "Fitness", ml: "ഫിറ്റ്നസ്", slug: "fitness" },
      { en: "Diet & Nutrition", ml: "ഭക്ഷണവും പോഷകാഹാരവും", slug: "diet-nutrition" },
      { en: "Mental Health", ml: "മാനസികാരോഗ്യം", slug: "mental-health" },
    ],
  },
  { en: "Education", ml: "വിദ്യാഭ്യാസം", slug: "education", subs: [] },
  {
    en: "Technology",
    ml: "സാങ്കേതികവിദ്യ",
    slug: "technology",
    subs: [
      { en: "Gadgets", ml: "ഗാഡ്‌ജെറ്റുകൾ", slug: "gadgets" },
      { en: "Mobiles", ml: "മൊബൈലുകൾ", slug: "mobiles" },
      { en: "AI", ml: "എ.ഐ", slug: "ai" },
      { en: "Apps", ml: "ആപ്പുകൾ", slug: "apps" },
    ],
  },
  { en: "Auto", ml: "ഓട്ടോ", slug: "auto", subs: [] },
  {
    en: "Travel",
    ml: "യാത്ര",
    slug: "travel",
    subs: [
      { en: "Destinations", ml: "യാത്രാ കേന്ദ്രങ്ങൾ", slug: "destinations" },
      { en: "Tourism", ml: "ടൂറിസം", slug: "tourism" },
      { en: "Travel Tips", ml: "യാത്രാ നിർദ്ദേശങ്ങൾ", slug: "travel-tips" },
    ],
  },
  { en: "Food", ml: "ഭക്ഷണം", slug: "food", subs: [] },
  { en: "Agriculture", ml: "കൃഷി", slug: "agriculture", subs: [] },
  { en: "Career", ml: "തൊഴിൽ", slug: "career", subs: [] },
  { en: "Opinion", ml: "അഭിപ്രായം", slug: "opinion", subs: [] },
];

async function seedCategories(): Promise<void> {
  if (!env.MONGODB_URI) {
    console.error("MONGODB_URI must be set in .env to seed categories.");
    process.exit(1);
  }

  await connectDatabase();

  try {
    let createdCats = 0;
    let createdSubs = 0;

    for (let catOrder = 0; catOrder < CATEGORIES_SEED.length; catOrder += 1) {
      const catData = CATEGORIES_SEED[catOrder];
      if (!catData) continue;

      let category = await Category.findOne({ slug: catData.slug });
      if (!category) {
        category = await Category.create({
          name: { en: catData.en, ml: catData.ml },
          slug: catData.slug,
          subcategories: [],
          showInMenu: true,
          order: catOrder,
          isActive: true,
        });
        createdCats += 1;
      }

      for (let subOrder = 0; subOrder < catData.subs.length; subOrder += 1) {
        const subData = catData.subs[subOrder];
        if (!subData) continue;

        let sub = await Subcategory.findOne({
          category: category._id,
          slug: subData.slug,
        });

        if (!sub) {
          sub = await Subcategory.create({
            name: { en: subData.en, ml: subData.ml },
            slug: subData.slug,
            category: category._id,
            isQuickLink: false,
            order: subOrder,
            isActive: true,
          });
          createdSubs += 1;
        }

        await Category.updateOne(
          { _id: category._id },
          { $addToSet: { subcategories: sub._id } },
        );
      }
    }

    console.log(
      `Category seed complete: createdCategories=${createdCats}, createdSubcategories=${createdSubs}`,
    );
  } finally {
    await mongoose.disconnect();
  }
}

seedCategories().catch((error: unknown) => {
  console.error("Failed to seed categories:", error);
  process.exit(1);
});
