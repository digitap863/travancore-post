import mongoose from "mongoose";
import { connectDatabase } from "../config/db.js";
import { env } from "../config/env.js";
import { Tag } from "../models/Tag.js";
import { generateTagSlug } from "../schemas/tag.schema.js";

const TAGS_SEED = [
  { en: "Kochi Metro", ml: "കൊച്ചി മെട്രോ" },
  { en: "Kerala Politics", ml: "കേരള രാഷ്ട്രീയം" },
  { en: "Elections", ml: "തിരഞ്ഞെടുപ്പ്" },
  { en: "Infrastructure", ml: "അടിസ്ഥാന സൗകര്യങ്ങൾ" },
  { en: "Budget", ml: "ബജറ്റ്" },
  { en: "Startups", ml: "സ്റ്റാർട്ടപ്പുകൾ" },
  { en: "Tourism", ml: "ടൂറിസം" },
  { en: "Education", ml: "വിദ്യാഭ്യാസം" },
  { en: "Healthcare", ml: "ആരോഗ്യം" },
  { en: "Weather Alert", ml: "കാലാവസ്ഥാ മുന്നറിയിപ്പ്" },
];

async function seedTags(): Promise<void> {
  if (!env.MONGODB_URI) {
    console.error("MONGODB_URI must be set in .env to seed tags.");
    process.exit(1);
  }

  await connectDatabase();

  try {
    let created = 0;
    const allTags: { id: string; en: string; slug: string }[] = [];

    for (const item of TAGS_SEED) {
      const slug = generateTagSlug(item.en);
      let tag = await Tag.findOne({ slug });

      if (!tag) {
        tag = await Tag.create({
          name: { en: item.en, ml: item.ml },
          slug,
          isActive: true,
        });
        created += 1;
      }

      allTags.push({
        id: tag._id.toString(),
        en: tag.name.en,
        slug: tag.slug,
      });
    }

    console.log(`Tag seed complete: created=${created}, total=${allTags.length}`);
    console.table(allTags);
  } finally {
    await mongoose.disconnect();
  }
}

seedTags().catch((error: unknown) => {
  console.error("Failed to seed tags:", error);
  process.exit(1);
});
