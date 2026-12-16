import mongoose from "mongoose";
import { env } from "../config/env.js";
import { normalizeKeywords } from "../utils/keywords.js";

interface MongoIndexInfo {
  name?: string;
  key?: Record<string, unknown>;
  weights?: Record<string, number>;
  default_language?: string;
  language_override?: string;
}

const DESIRED_TEXT_INDEX_NAME = "article_search_text";
const DESIRED_WEIGHTS = {
  title: 10,
  keywords: 8,
  summary: 3,
} as const;

function isTextIndex(idx: MongoIndexInfo): boolean {
  if (!idx.key) return false;
  if (idx.key._fts === "text") return true;
  return Object.values(idx.key).some((v) => v === "text");
}

function isDesiredTextIndex(idx: MongoIndexInfo): boolean {
  if (!isTextIndex(idx)) return false;
  if (idx.name !== DESIRED_TEXT_INDEX_NAME) return false;
  if (idx.default_language !== "none") return false;
  if ((idx.language_override ?? "language") !== "textSearchLanguage") return false;
  const w = idx.weights ?? {};
  const keys = Object.keys(w).sort();
  return (
    keys.length === 3 &&
    keys[0] === "keywords" &&
    keys[1] === "summary" &&
    keys[2] === "title" &&
    w.title === DESIRED_WEIGHTS.title &&
    w.keywords === DESIRED_WEIGHTS.keywords &&
    w.summary === DESIRED_WEIGHTS.summary
  );
}

function isKeywordsNormalizedIndex(idx: MongoIndexInfo): boolean {
  if (!idx.key) return false;
  const keys = Object.keys(idx.key);
  return keys.length === 1 && idx.key.keywordsNormalized === 1;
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
    console.error("MONGODB_URI must be set in .env to run migration.");
    process.exit(1);
  }

  // Disable autoIndex during migration connection so Mongoose does not race with index inspection.
  await mongoose.connect(env.MONGODB_URI, { autoIndex: false });

  const db = mongoose.connection.db;
  if (!db) {
    console.error("Database connection handle is unavailable.");
    await mongoose.disconnect();
    process.exit(1);
  }

  console.log(`\nDatabase : ${db.databaseName}`);
  console.log(
    `Mode     : ${isDryRun ? "DRY RUN (pass --confirm to apply changes)" : "LIVE RUN (--confirm)"}`,
  );

  try {
    const articlesCol = db.collection("articles");
    const indexes = (await articlesCol.indexes()) as MongoIndexInfo[];

    console.log(`\nFound ${indexes.length} index(es) on articles:`);
    for (const idx of indexes) {
      const extra = isTextIndex(idx)
        ? ` [TEXT weights=${JSON.stringify(idx.weights ?? {})}, default_language=${idx.default_language ?? "english"}]`
        : "";
      console.log(`  - ${idx.name ?? "(unnamed)"}: ${JSON.stringify(idx.key)}${extra}`);
    }

    const existingTextIndexes = indexes.filter(isTextIndex);
    const hasExactDesiredTextIndex =
      existingTextIndexes.length === 1 &&
      isDesiredTextIndex(existingTextIndexes[0]!);
    const hasKeywordsNormalizedIdx = indexes.some(isKeywordsNormalizedIndex);

    // Count existing articles lacking keywordsNormalized or keywords
    const lackingNormalizedEmptyCount = await articlesCol.countDocuments({
      keywordsNormalized: { $exists: false },
      $or: [{ keywords: { $exists: false } }, { keywords: { $size: 0 } }],
    });

    const docsWithKeywordsNeedingNorm = await articlesCol
      .find(
        {
          keywords: { $exists: true, $not: { $size: 0 } },
          keywordsNormalized: { $exists: false },
        },
        { projection: { _id: 1, keywords: 1 } },
      )
      .toArray();

    const lackingKeywordsArrayCount = await articlesCol.countDocuments({
      keywords: { $exists: false },
    });

    console.log("\nPlanned / Applied Changes:");

    let droppedTextCount = 0;
    let createdTextIndex = false;
    let createdNormalizedIdx = false;
    let filledNormalizedEmpty = 0;
    let filledNormalizedFromKeywords = 0;
    let initializedKeywords = 0;

    if (hasExactDesiredTextIndex) {
      console.log(
        `  - Text index "${DESIRED_TEXT_INDEX_NAME}" already matches desired definition (no change).`,
      );
    } else {
      for (const txtIdx of existingTextIndexes) {
        if (!txtIdx.name) continue;
        if (isDryRun) {
          console.log(`  - [dry-run] Would drop existing text index "${txtIdx.name}".`);
        } else {
          await articlesCol.dropIndex(txtIdx.name);
          droppedTextCount += 1;
          console.log(`  - Dropped existing text index "${txtIdx.name}".`);
        }
      }

      if (isDryRun) {
        console.log(
          `  - [dry-run] Would create weighted text index "${DESIRED_TEXT_INDEX_NAME}" on { title: 10, keywords: 8, summary: 3 } with default_language="none".`,
        );
      } else {
        await articlesCol.createIndex(
          { title: "text", keywords: "text", summary: "text" },
          {
            name: DESIRED_TEXT_INDEX_NAME,
            weights: { ...DESIRED_WEIGHTS },
            default_language: "none",
            language_override: "textSearchLanguage",
          },
        );
        createdTextIndex = true;
        console.log(`  - Created weighted text index "${DESIRED_TEXT_INDEX_NAME}".`);
      }
    }

    if (hasKeywordsNormalizedIdx) {
      console.log(
        "  - Multikey index on { keywordsNormalized: 1 } already exists (no change).",
      );
    } else if (isDryRun) {
      console.log("  - [dry-run] Would create multikey index on { keywordsNormalized: 1 }.");
    } else {
      await articlesCol.createIndex({ keywordsNormalized: 1 });
      createdNormalizedIdx = true;
      console.log("  - Created multikey index on { keywordsNormalized: 1 }.");
    }

    if (lackingKeywordsArrayCount > 0) {
      if (isDryRun) {
        console.log(
          `  - [dry-run] Would initialize keywords: [] on ${lackingKeywordsArrayCount} article(s).`,
        );
      } else {
        const res = await articlesCol.updateMany(
          { keywords: { $exists: false } },
          { $set: { keywords: [] } },
        );
        initializedKeywords = res.modifiedCount;
        console.log(
          `  - Initialized keywords: [] on ${initializedKeywords} article(s).`,
        );
      }
    } else {
      console.log("  - All articles already have keywords array (no change).");
    }

    if (lackingNormalizedEmptyCount > 0) {
      if (isDryRun) {
        console.log(
          `  - [dry-run] Would fill keywordsNormalized: [] on ${lackingNormalizedEmptyCount} article(s).`,
        );
      } else {
        const res = await articlesCol.updateMany(
          {
            keywordsNormalized: { $exists: false },
            $or: [{ keywords: { $exists: false } }, { keywords: { $size: 0 } }],
          },
          { $set: { keywordsNormalized: [] } },
        );
        filledNormalizedEmpty = res.modifiedCount;
        console.log(
          `  - Filled keywordsNormalized: [] on ${filledNormalizedEmpty} article(s).`,
        );
      }
    } else {
      console.log(
        "  - No articles with empty/missing keywords lack keywordsNormalized (no change).",
      );
    }

    if (docsWithKeywordsNeedingNorm.length > 0) {
      if (isDryRun) {
        console.log(
          `  - [dry-run] Would rebuild keywordsNormalized on ${docsWithKeywordsNeedingNorm.length} article(s) that already have keywords.`,
        );
      } else {
        for (const doc of docsWithKeywordsNeedingNorm) {
          const norm = normalizeKeywords(doc.keywords ?? []);
          await articlesCol.updateOne(
            { _id: doc._id },
            {
              $set: {
                keywords: norm.keywords,
                keywordsNormalized: norm.keywordsNormalized,
              },
            },
          );
          filledNormalizedFromKeywords += 1;
        }
        console.log(
          `  - Rebuilt keywordsNormalized on ${filledNormalizedFromKeywords} article(s).`,
        );
      }
    }

    console.log("\nSummary:");
    console.log(
      `  droppedTextIndexes=${droppedTextCount}, createdTextIndex=${createdTextIndex}, createdKeywordsNormalizedIndex=${createdNormalizedIdx}, initializedKeywords=${initializedKeywords}, filledEmptyNormalized=${filledNormalizedEmpty}, rebuiltNormalized=${filledNormalizedFromKeywords}`,
    );
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((error: unknown) => {
  console.error("Search index migration failed:", error);
  process.exit(1);
});
