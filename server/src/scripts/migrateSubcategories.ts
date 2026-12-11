import mongoose from "mongoose";
import { connectDatabase } from "../config/db.js";
import { env } from "../config/env.js";
import { Category } from "../models/Category.js";
import { Subcategory } from "../models/Subcategory.js";

interface LegacyCategoryDoc {
  _id: mongoose.Types.ObjectId;
  name: { en: string; ml: string };
  slug: string;
  parent?: mongoose.Types.ObjectId | null;
  showInMenu?: boolean;
  order?: number;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

async function migrateSubcategories(): Promise<void> {
  if (!env.MONGODB_URI) {
    console.error("MONGODB_URI must be set in .env to run migration.");
    process.exit(1);
  }

  await connectDatabase();

  try {
    const legacyChildren = (await Category.collection
      .find({ parent: { $exists: true, $ne: null } })
      .toArray()) as LegacyCategoryDoc[];

    let migratedCount = 0;
    let skippedCount = 0;

    for (const child of legacyChildren) {
      if (!child.parent) continue;

      const existingSub = await Subcategory.findOne({
        $or: [
          { _id: child._id },
          { category: child.parent, slug: child.slug.toLowerCase() },
        ],
      });

      let subId = existingSub?._id;

      if (!existingSub) {
        const resolvedName =
          typeof child.name === "string"
            ? child.name
            : (child.name?.en?.trim() || child.name?.ml?.trim() || child.slug);
        const created = await Subcategory.create({
          _id: child._id,
          name: resolvedName,
          slug: child.slug.toLowerCase(),
          category: child.parent,
          isQuickLink: false,
          order: child.order ?? 0,
          isActive: child.isActive ?? true,
        });
        subId = created._id;
        migratedCount += 1;
      } else {
        skippedCount += 1;
      }

      if (subId) {
        await Category.collection.updateOne(
          { _id: child.parent },
          { $addToSet: { subcategories: subId } },
        );
      }

      await Category.collection.deleteOne({ _id: child._id });
    }

    // Remove the legacy `parent` field from all remaining Category documents
    const unsetResult = await Category.collection.updateMany(
      { parent: { $exists: true } },
      { $unset: { parent: "" } },
    );

    // Ensure `subcategories` array exists on all Category documents
    const initResult = await Category.collection.updateMany(
      { subcategories: { $exists: false } },
      { $set: { subcategories: [] } },
    );

    console.log(
      `Migration complete: migrated=${migratedCount}, skipped=${skippedCount}, unsetParent=${unsetResult.modifiedCount}, initializedSubcategories=${initResult.modifiedCount}`,
    );
  } finally {
    await mongoose.disconnect();
  }
}

migrateSubcategories().catch((error: unknown) => {
  console.error("Subcategory migration failed:", error);
  process.exit(1);
});
