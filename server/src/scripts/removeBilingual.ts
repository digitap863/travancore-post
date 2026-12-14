import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import { connectDatabase } from "../config/db.js";
import { env } from "../config/env.js";
import { Article } from "../models/Article.js";
import { Podcast } from "../models/Podcast.js";
import { Tag } from "../models/Tag.js";

interface BilingualNameDoc {
  _id: mongoose.Types.ObjectId;
  name?: string | { en?: string; ml?: string };
  slug?: string;
}

function formatTimestamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
    "-",
    pad(date.getHours()),
    pad(date.getMinutes()),
    pad(date.getSeconds()),
  ].join("");
}

function resolveSingleName(
  rawName: string | { en?: string; ml?: string } | undefined,
): { resolved: string | null; usedFallback: boolean } {
  if (typeof rawName === "string") {
    return { resolved: null, usedFallback: false };
  }
  if (!rawName || typeof rawName !== "object") {
    return { resolved: "", usedFallback: false };
  }

  const en = typeof rawName.en === "string" ? rawName.en.trim() : "";
  if (en.length > 0) {
    return { resolved: en, usedFallback: false };
  }

  const ml = typeof rawName.ml === "string" ? rawName.ml.trim() : "";
  if (ml.length > 0) {
    return { resolved: ml, usedFallback: true };
  }

  return { resolved: "", usedFallback: false };
}

async function writeBackupFile(
  backupDir: string,
  collectionName: string,
  docs: unknown[],
): Promise<void> {
  if (docs.length === 0) return;
  const filePath = path.join(backupDir, `${collectionName}.json`);
  fs.writeFileSync(filePath, JSON.stringify(docs, null, 2), "utf8");
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const confirm = args.includes("--confirm");
  const allowProduction = args.includes("--allow-production");
  const isDryRun = !confirm;

  if (env.NODE_ENV === "production" && !allowProduction) {
    console.error(
      "REFUSED: NODE_ENV is 'production'. Pass --allow-production (and --confirm for writes) to run in production.",
    );
    process.exit(1);
  }

  if (!env.MONGODB_URI) {
    console.error("MONGODB_URI must be set in .env.");
    process.exit(1);
  }

  await connectDatabase();

  const db = mongoose.connection.db;
  if (!db) {
    console.error("Database connection handle is unavailable.");
    process.exit(1);
  }

  console.log(`\nDatabase : ${db.databaseName}`);
  console.log(`Mode     : ${isDryRun ? "DRY RUN (no changes will be made)" : "LIVE RUN (--confirm)"}`);

  try {
    const articlesCol = db.collection("articles");
    const podcastsCol = db.collection("podcasts");
    const dailyViewsCol = db.collection("articledailyviews");
    const categoriesCol = db.collection("categories");
    const subcategoriesCol = db.collection("subcategories");
    const tagsCol = db.collection("tags");
    const adsCol = db.collection("ads");

    // ------------------------------------------------------------------
    // Inspect all affected documents upfront
    // ------------------------------------------------------------------
    const nonMlArticleFilter = { language: { $exists: true, $ne: "ml" } };
    const nonMlPodcastFilter = { language: { $exists: true, $ne: "ml" } };

    const articlesToDelete = await articlesCol.find(nonMlArticleFilter).toArray();
    const podcastsToDelete = await podcastsCol.find(nonMlPodcastFilter).toArray();

    const deletedArticleIds = articlesToDelete.map((d) => d._id);
    const dailyViewsToDelete =
      deletedArticleIds.length > 0
        ? await dailyViewsCol.find({ articleId: { $in: deletedArticleIds } }).toArray()
        : [];

    const articlesToUnset = await articlesCol
      .find({
        _id: { $nin: deletedArticleIds },
        $or: [{ language: { $exists: true } }, { translationGroupId: { $exists: true } }],
      })
      .toArray();

    const deletedPodcastIds = podcastsToDelete.map((d) => d._id);
    const podcastsToUnset = await podcastsCol
      .find({
        _id: { $nin: deletedPodcastIds },
        language: { $exists: true },
      })
      .toArray();

    // Check duplicate slugs among remaining articles and podcasts
    const duplicateArticleSlugs = await articlesCol
      .aggregate<{ _id: string; count: number }>([
        { $match: { _id: { $nin: deletedArticleIds } } },
        { $group: { _id: "$slug", count: { $sum: 1 } } },
        { $match: { count: { $gt: 1 } } },
      ])
      .toArray();

    const duplicatePodcastSlugs = await podcastsCol
      .aggregate<{ _id: string; count: number }>([
        { $match: { _id: { $nin: deletedPodcastIds } } },
        { $group: { _id: "$slug", count: { $sum: 1 } } },
        { $match: { count: { $gt: 1 } } },
      ])
      .toArray();

    // Categories, subcategories, tags with object `name`
    const nameObjectFilter = { name: { $type: "object" } };
    const categoriesToUpdate = await categoriesCol.find<BilingualNameDoc>(nameObjectFilter).toArray();
    const subcategoriesToUpdate = await subcategoriesCol
      .find<BilingualNameDoc>(nameObjectFilter)
      .toArray();
    const tagsToUpdate = await tagsCol.find<BilingualNameDoc>(nameObjectFilter).toArray();

    const emptyNameReports: { collection: string; id: string; slug?: string | undefined }[] = [];
    const fallbackNameReports: {
      collection: string;
      id: string;
      slug?: string | undefined;
      value: string;
    }[] = [];

    const inspectNameDocs = (collection: string, docs: BilingualNameDoc[]) => {
      for (const doc of docs) {
        const { resolved, usedFallback } = resolveSingleName(doc.name);
        if (resolved === "") {
          emptyNameReports.push({ collection, id: doc._id.toString(), slug: doc.slug });
        } else if (usedFallback && resolved !== null) {
          fallbackNameReports.push({
            collection,
            id: doc._id.toString(),
            slug: doc.slug,
            value: resolved,
          });
        }
      }
    };

    inspectNameDocs("categories", categoriesToUpdate);
    inspectNameDocs("subcategories", subcategoriesToUpdate);
    inspectNameDocs("tags", tagsToUpdate);

    // Ads with targeting.languages
    const adsToUpdate = await adsCol
      .find({ "targeting.languages": { $exists: true } })
      .toArray();

    // Old indexes containing language / translationGroupId
    const findLangIndexes = async (col: mongoose.mongo.Collection) => {
      const exists = await db.listCollections({ name: col.collectionName }).hasNext();
      if (!exists) return [];
      const indexes = await col.indexes();
      return indexes
        .filter((idx) => {
          const keys = Object.keys(idx.key ?? {});
          return keys.includes("language") || keys.includes("translationGroupId");
        })
        .map((idx) => idx.name!)
        .filter(Boolean);
    };

    const oldArticleIndexes = await findLangIndexes(articlesCol);
    const oldPodcastIndexes = await findLangIndexes(podcastsCol);
    const oldTagIndexes = await findLangIndexes(tagsCol);

    // ------------------------------------------------------------------
    // Print plan / dry-run summary
    // ------------------------------------------------------------------
    console.log("\n=== MIGRATION PLAN ===");
    console.table([
      {
        step: "1a. Delete non-ml articles",
        collection: "articles",
        count: articlesToDelete.length,
      },
      {
        step: "1b. Delete orphaned ArticleDailyView",
        collection: "articledailyviews",
        count: dailyViewsToDelete.length,
      },
      {
        step: "1c. Delete non-ml podcasts",
        collection: "podcasts",
        count: podcastsToDelete.length,
      },
      {
        step: "2a. Unset language & translationGroupId",
        collection: "articles",
        count: articlesToUnset.length,
      },
      {
        step: "2b. Unset language",
        collection: "podcasts",
        count: podcastsToUnset.length,
      },
      {
        step: "4a. Convert name {en,ml} -> string",
        collection: "categories",
        count: categoriesToUpdate.length,
      },
      {
        step: "4b. Convert name {en,ml} -> string",
        collection: "subcategories",
        count: subcategoriesToUpdate.length,
      },
      {
        step: "4c. Convert name {en,ml} -> string",
        collection: "tags",
        count: tagsToUpdate.length,
      },
      {
        step: "5. Unset targeting.languages",
        collection: "ads",
        count: adsToUpdate.length,
      },
      {
        step: "6. Drop old language/translation indexes",
        collection: "articles/podcasts/tags",
        count: oldArticleIndexes.length + oldPodcastIndexes.length + oldTagIndexes.length,
      },
    ]);

    if (fallbackNameReports.length > 0) {
      console.log("\nName fallback to ml (en was empty):");
      console.table(fallbackNameReports);
    }

    if (emptyNameReports.length > 0) {
      console.warn("\nWARNING - Records where BOTH name.en and name.ml are empty:");
      console.table(emptyNameReports);
    }

    if (duplicateArticleSlugs.length > 0 || duplicatePodcastSlugs.length > 0) {
      console.error("\nABORTED: Duplicate slugs detected after filtering non-'ml' documents.");
      if (duplicateArticleSlugs.length > 0) {
        console.error("Duplicate article slugs:");
        console.table(duplicateArticleSlugs);
      }
      if (duplicatePodcastSlugs.length > 0) {
        console.error("Duplicate podcast slugs:");
        console.table(duplicatePodcastSlugs);
      }
      console.error("Resolve these duplicate slugs manually before running the migration.");
      process.exit(1);
    }

    if (isDryRun) {
      console.log("\nDry run complete. No database changes or backups were written.");
      console.log("To execute this migration, run:");
      console.log("  npm run migrate:remove-bilingual -- --confirm");
      return;
    }

    // ------------------------------------------------------------------
    // Backup affected documents before modifying anything
    // ------------------------------------------------------------------
    const timestamp = formatTimestamp(new Date());
    const backupDir = path.resolve(process.cwd(), "backups", `bilingual-${timestamp}`);

    try {
      fs.mkdirSync(backupDir, { recursive: true });
      await writeBackupFile(backupDir, "articles.deleted", articlesToDelete);
      await writeBackupFile(backupDir, "articledailyviews.deleted", dailyViewsToDelete);
      await writeBackupFile(backupDir, "podcasts.deleted", podcastsToDelete);
      await writeBackupFile(backupDir, "articles.updated", articlesToUnset);
      await writeBackupFile(backupDir, "podcasts.updated", podcastsToUnset);
      await writeBackupFile(backupDir, "categories", categoriesToUpdate);
      await writeBackupFile(backupDir, "subcategories", subcategoriesToUpdate);
      await writeBackupFile(backupDir, "tags", tagsToUpdate);
      await writeBackupFile(backupDir, "ads", adsToUpdate);
      console.log(`\nBackup written to: ${backupDir}`);
    } catch (err) {
      console.error("\nABORTED: Could not write backup files. No database changes were made.", err);
      process.exit(1);
    }

    // ------------------------------------------------------------------
    // Execute Steps 1 - 6
    // ------------------------------------------------------------------
    // Step 1: Delete non-'ml' articles, podcasts, and their ArticleDailyView records
    if (deletedArticleIds.length > 0) {
      await articlesCol.deleteMany({ _id: { $in: deletedArticleIds } });
    }
    if (dailyViewsToDelete.length > 0) {
      await dailyViewsCol.deleteMany({ articleId: { $in: deletedArticleIds } });
    }
    if (deletedPodcastIds.length > 0) {
      await podcastsCol.deleteMany({ _id: { $in: deletedPodcastIds } });
    }

    // Step 2: Unset language and translationGroupId on remaining articles and podcasts
    if (articlesToUnset.length > 0) {
      await articlesCol.updateMany(
        { _id: { $in: articlesToUnset.map((d) => d._id) } },
        { $unset: { language: "", translationGroupId: "" } },
      );
    }
    if (podcastsToUnset.length > 0) {
      await podcastsCol.updateMany(
        { _id: { $in: podcastsToUnset.map((d) => d._id) } },
        { $unset: { language: "" } },
      );
    }

    // Step 4: Convert Categories, Subcategories, Tags name {en, ml} -> string
    const updateNames = async (col: mongoose.mongo.Collection, docs: BilingualNameDoc[]) => {
      for (const doc of docs) {
        const { resolved } = resolveSingleName(doc.name);
        if (resolved === null) continue;
        await col.updateOne({ _id: doc._id }, { $set: { name: resolved } });
      }
    };

    await updateNames(categoriesCol, categoriesToUpdate);
    await updateNames(subcategoriesCol, subcategoriesToUpdate);
    await updateNames(tagsCol, tagsToUpdate);

    // Step 5: Unset targeting.languages on Ads
    if (adsToUpdate.length > 0) {
      await adsCol.updateMany(
        { _id: { $in: adsToUpdate.map((d) => d._id) } },
        { $unset: { "targeting.languages": "" } },
      );
    }

    // Step 6: Drop old indexes and sync new schema indexes
    for (const indexName of oldArticleIndexes) {
      await articlesCol.dropIndex(indexName);
    }
    for (const indexName of oldPodcastIndexes) {
      await podcastsCol.dropIndex(indexName);
    }
    for (const indexName of oldTagIndexes) {
      await tagsCol.dropIndex(indexName);
    }

    await Article.syncIndexes();
    await Podcast.syncIndexes();
    await Tag.syncIndexes();

    console.log("\n=== MIGRATION COMPLETE ===");
    console.log(`Articles deleted        : ${articlesToDelete.length}`);
    console.log(`Daily views deleted     : ${dailyViewsToDelete.length}`);
    console.log(`Podcasts deleted        : ${podcastsToDelete.length}`);
    console.log(`Articles updated        : ${articlesToUnset.length}`);
    console.log(`Podcasts updated        : ${podcastsToUnset.length}`);
    console.log(`Categories updated      : ${categoriesToUpdate.length}`);
    console.log(`Subcategories updated   : ${subcategoriesToUpdate.length}`);
    console.log(`Tags updated            : ${tagsToUpdate.length}`);
    console.log(`Ads updated             : ${adsToUpdate.length}`);
    console.log(`Old indexes dropped     : ${oldArticleIndexes.length + oldPodcastIndexes.length + oldTagIndexes.length}`);

    console.log("\n=== ROLLBACK INSTRUCTIONS ===");
    console.log(`Backup directory: ${backupDir}`);
    console.log("To restore a collection from JSON backup (example for articles):");
    console.log(
      `  1. Restore updated documents (replace or re-import from ${path.join(backupDir, "articles.updated.json")})`,
    );
    console.log(
      `  2. Re-insert deleted documents with mongoimport: mongoimport --uri="<MONGODB_URI>" --collection=articles --jsonArray --file="${path.join(backupDir, "articles.deleted.json")}"`,
    );
    console.log(
      "  3. Repeat for articledailyviews.deleted.json, podcasts.deleted.json, categories.json, subcategories.json, tags.json, and ads.json if needed, then revert the code commit and rebuild indexes.",
    );
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((err: unknown) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
