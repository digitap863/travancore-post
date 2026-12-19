import fs from "node:fs/promises";
import path from "node:path";
import { EJSON } from "bson";
import mongoose from "mongoose";
import { connectDatabase } from "../config/db.js";
import { env } from "../config/env.js";

function formatTimestamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}

function getArgValue(args: string[], flag: string): string | undefined {
  const idx = args.indexOf(flag);
  if (idx !== -1 && args[idx + 1]) {
    return args[idx + 1];
  }
  return undefined;
}

async function main(): Promise<void> {
  if (!env.MONGODB_URI) {
    console.error("ERROR: MONGODB_URI is not set in server/.env");
    process.exit(1);
  }

  const args = process.argv.slice(2);
  const customOut = getArgValue(args, "--out");
  const outDir = customOut
    ? path.resolve(process.cwd(), customOut)
    : path.resolve(process.cwd(), "backups", `db-export-${formatTimestamp(new Date())}`);

  await connectDatabase();

  try {
    const db = mongoose.connection.db;
    if (!db) {
      throw new Error("MongoDB database handle is unavailable.");
    }

    const dbName = db.databaseName;
    console.log(`\nExporting database: ${dbName}`);
    console.log(`Output folder     : ${outDir}\n`);

    await fs.mkdir(outDir, { recursive: true });

    const collections = (await db.listCollections().toArray())
      .map((c) => c.name)
      .filter((name) => !name.startsWith("system."))
      .sort((a, b) => a.localeCompare(b));

    const manifestCollections: Record<string, number> = {};

    for (const colName of collections) {
      const docs = await db.collection(colName).find({}).toArray();
      const serialized = EJSON.serialize(docs, { relaxed: false });
      const filePath = path.join(outDir, `${colName}.ejson.json`);
      await fs.writeFile(filePath, JSON.stringify(serialized, null, 2), "utf8");
      manifestCollections[colName] = docs.length;
      console.log(`  ${colName.padEnd(24)} ${String(docs.length).padStart(5)} doc(s)`);
    }

    const manifest = {
      sourceDatabase: dbName,
      exportedAt: new Date().toISOString(),
      collections: manifestCollections,
    };

    await fs.writeFile(
      path.join(outDir, "manifest.json"),
      JSON.stringify(manifest, null, 2),
      "utf8",
    );

    console.log("\n=== EXPORT COMPLETE ===");
    console.log(`Backup saved to: ${outDir}`);
    console.log(
      "\nNote: Backups include user password hashes. Keep this folder private (ignored by Git).",
    );
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((err: unknown) => {
  console.error("Export failed:", err);
  process.exit(1);
});
