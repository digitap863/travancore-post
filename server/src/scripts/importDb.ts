import fs from "node:fs/promises";
import path from "node:path";
import { EJSON } from "bson";
import mongoose from "mongoose";
import { connectDatabase } from "../config/db.js";
import { env } from "../config/env.js";

interface ExportManifest {
  sourceDatabase: string;
  exportedAt: string;
  collections: Record<string, number>;
}

function getArgValue(args: string[], flag: string): string | undefined {
  const idx = args.indexOf(flag);
  if (idx !== -1 && args[idx + 1]) {
    return args[idx + 1];
  }
  return undefined;
}

async function resolveDefaultExportDir(): Promise<string> {
  const backupsRoot = path.resolve(process.cwd(), "backups");
  const entries = await fs.readdir(backupsRoot, { withFileTypes: true });
  const exportDirs = entries
    .filter((e) => e.isDirectory() && e.name.startsWith("db-export-"))
    .map((e) => e.name)
    .sort()
    .reverse();

  const latest = exportDirs[0];
  if (!latest) {
    throw new Error(
      `No db-export-* folder found in ${backupsRoot}. Pass --from <folder>.`,
    );
  }
  return path.join(backupsRoot, latest);
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const confirm = args.includes("--confirm");
  const allowSameDb = args.includes("--allow-same-db");
  const fromArg = getArgValue(args, "--from");

  if (!env.MONGODB_URI) {
    console.error("ERROR: MONGODB_URI is not set in server/.env");
    process.exit(1);
  }

  const fromDir = fromArg
    ? path.resolve(process.cwd(), fromArg)
    : await resolveDefaultExportDir();

  const manifestRaw = await fs.readFile(
    path.join(fromDir, "manifest.json"),
    "utf8",
  );
  const manifest = JSON.parse(manifestRaw) as ExportManifest;

  await connectDatabase();

  try {
    const db = mongoose.connection.db;
    if (!db) {
      throw new Error("MongoDB database handle is unavailable.");
    }

    const targetDb = db.databaseName;
    console.log(`\nSource folder   : ${fromDir}`);
    console.log(`Source database : ${manifest.sourceDatabase}`);
    console.log(`Exported at     : ${manifest.exportedAt}`);
    console.log(`Target database : ${targetDb}`);
    console.log(`Mode            : ${confirm ? "WRITE (--confirm)" : "DRY RUN"}\n`);

    if (targetDb === manifest.sourceDatabase && !allowSameDb) {
      console.error(
        `REFUSED: Target database "${targetDb}" matches the source database. Switch MONGODB_URI to your new database or pass --allow-same-db.`,
      );
      process.exit(1);
    }

    const collectionNames = Object.keys(manifest.collections).sort((a, b) =>
      a.localeCompare(b),
    );

    for (const colName of collectionNames) {
      const filePath = path.join(fromDir, `${colName}.ejson.json`);
      const rawJson = await fs.readFile(filePath, "utf8");
      const parsed = JSON.parse(rawJson) as unknown[];
      const docs = EJSON.deserialize(parsed) as mongoose.mongo.BSON.Document[];

      if (docs.length === 0) {
        console.log(`  ${colName.padEnd(24)}     0 doc(s) (skip)`);
        continue;
      }

      if (!confirm) {
        const existing = await db.collection(colName).countDocuments();
        console.log(
          `  ${colName.padEnd(24)} ${String(docs.length).padStart(5)} to upsert (currently ${existing} in target)`,
        );
        continue;
      }

      const ops: mongoose.mongo.AnyBulkWriteOperation<mongoose.mongo.BSON.Document>[] =
        docs.map((doc) => ({
          replaceOne: {
            filter: { _id: doc._id },
            replacement: doc,
            upsert: true,
          },
        }));

      const result = await db.collection(colName).bulkWrite(ops, {
        ordered: false,
      });
      console.log(
        `  ${colName.padEnd(24)} inserted=${result.upsertedCount}, replaced=${result.modifiedCount}, matched=${result.matchedCount}`,
      );
    }

    if (!confirm) {
      console.log(
        "\nDry run complete. No changes were written. Re-run with --confirm to import.",
      );
    } else {
      console.log("\n=== IMPORT COMPLETE ===");
      console.log(
        "Next step: rebuild indexes on the new DB if needed (e.g. npm run migrate:search-index -- --confirm).",
      );
    }
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((err: unknown) => {
  console.error("Import failed:", err);
  process.exit(1);
});
