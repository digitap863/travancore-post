import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import { env } from "../config/env.js";
import {
  OLD_TO_NEW_LAYOUT,
  OLD_TO_NEW_SLOT_KEY,
  RETIRED_SLOT_KEYS,
  SEED_SLOTS,
  validateSeedSlots,
} from "../constants/adSlots.js";
import { Ad } from "../models/Ad.js";
import { Category } from "../models/Category.js";
import { Slot } from "../models/Slot.js";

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

function writeBackupFile(
  backupDir: string,
  collectionName: string,
  docs: unknown[],
): void {
  if (docs.length === 0) return;
  fs.mkdirSync(backupDir, { recursive: true });
  const filePath = path.join(backupDir, `${collectionName}.json`);
  fs.writeFileSync(filePath, JSON.stringify(docs, null, 2), "utf8");
}

function deduplicateStrings(values: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const val of values) {
    if (!seen.has(val)) {
      seen.add(val);
      out.push(val);
    }
  }
  return out;
}

function arraysEqual(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((v, i) => v === b[i]);
}

async function main(): Promise<void> {
  validateSeedSlots(SEED_SLOTS);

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

  await mongoose.connect(env.MONGODB_URI, { autoIndex: false });

  const db = mongoose.connection.db;
  if (!db) {
    console.error("Database connection handle is unavailable.");
    await mongoose.disconnect();
    process.exit(1);
  }

  console.log(`\nDatabase : ${db.databaseName}`);
  console.log(
    `Mode     : ${isDryRun ? "DRY RUN (no changes will be written; pass --confirm to apply)" : "LIVE RUN (--confirm)"}`,
  );

  const seedByKey = new Map(SEED_SLOTS.map((s) => [s.key, s]));
  const retiredSet = new Set<string>(RETIRED_SLOT_KEYS);
  const knownLayouts = new Set<string>(SEED_SLOTS.map((s) => s.layout));

  try {
    const [allSlots, allAds, allCategories] = await Promise.all([
      Slot.find().lean(),
      Ad.find().lean(),
      Category.find().lean(),
    ]);

    const slotByKey = new Map(allSlots.map((s) => [s.key, s]));

    // 1. Plan Slot changes (rename existing + sync name/layout/description/order, deactivate retired)
    const slotsToUpdate: {
      doc: (typeof allSlots)[number];
      nextKey: string;
      nextLayout: string;
      nextName: string;
      nextDescription: string;
      nextOrder: number;
      conflict?: string;
    }[] = [];

    const retiredSlotsToDeactivate: (typeof allSlots)[number][] = [];

    for (const slot of allSlots) {
      if (retiredSet.has(slot.key)) {
        if (slot.isActive) {
          retiredSlotsToDeactivate.push(slot);
        }
        continue;
      }

      const mappedKey = OLD_TO_NEW_SLOT_KEY[slot.key] ?? slot.key;
      const targetDef = seedByKey.get(mappedKey);
      if (!targetDef) continue;

      const needsChange =
        slot.key !== targetDef.key ||
        slot.layout !== targetDef.layout ||
        slot.name !== targetDef.name ||
        (slot.description ?? "") !== targetDef.description ||
        slot.order !== targetDef.order;

      if (!needsChange) continue;

      let conflict: string | undefined;
      if (slot.key !== targetDef.key) {
        const collision = slotByKey.get(targetDef.key);
        if (collision && !collision._id.equals(slot._id)) {
          conflict = `Target key "${targetDef.key}" already exists on another Slot (_id=${collision._id.toString()})`;
        }
      }

      slotsToUpdate.push({
        doc: slot,
        nextKey: targetDef.key,
        nextLayout: targetDef.layout,
        nextName: targetDef.name,
        nextDescription: targetDef.description,
        nextOrder: targetDef.order,
        ...(conflict ? { conflict } : {}),
      });
    }

    // 2. Plan Ad changes (replace old keys, deduplicate, map targeting.layouts)
    const adsToUpdate: {
      doc: (typeof allAds)[number];
      nextSlots: string[];
      nextLayouts: string[];
    }[] = [];

    const adsUsingRetired: { id: string; title: string; retiredKeys: string[] }[] = [];

    for (const ad of allAds) {
      const nextSlots = deduplicateStrings(
        ad.slots.map((k) => OLD_TO_NEW_SLOT_KEY[k] ?? k),
      );
      const rawLayouts = ad.targeting?.layouts ?? [];
      const nextLayouts = deduplicateStrings(
        rawLayouts.map((l) => OLD_TO_NEW_LAYOUT[l] ?? l),
      );

      const usedRetired = nextSlots.filter((k) => retiredSet.has(k));
      if (usedRetired.length > 0) {
        adsUsingRetired.push({
          id: ad._id.toString(),
          title: ad.title,
          retiredKeys: usedRetired,
        });
      }

      if (
        !arraysEqual(ad.slots, nextSlots) ||
        !arraysEqual(rawLayouts, nextLayouts)
      ) {
        adsToUpdate.push({ doc: ad, nextSlots, nextLayouts });
      }
    }

    // 3. Plan Category layout updates
    const categoriesToUpdate: {
      doc: (typeof allCategories)[number];
      nextLayout: string;
    }[] = [];
    const unknownCategoryLayouts: {
      id: string;
      slug: string;
      layout: string;
    }[] = [];

    for (const cat of allCategories) {
      const currentLayout = (cat.layout ?? "category-default").trim().toLowerCase();
      const mappedLayout = OLD_TO_NEW_LAYOUT[currentLayout] ?? currentLayout;

      if (cat.layout !== mappedLayout) {
        categoriesToUpdate.push({ doc: cat, nextLayout: mappedLayout });
      }

      if (!knownLayouts.has(mappedLayout)) {
        unknownCategoryLayouts.push({
          id: cat._id.toString(),
          slug: cat.slug,
          layout: currentLayout,
        });
      }
    }

    // Abort early if any slot collision would prevent clean in-place rename
    const collisions = slotsToUpdate.filter((s) => s.conflict);
    if (collisions.length > 0) {
      console.error("\nSlot key collision(s) detected:");
      for (const c of collisions) {
        console.error(`  - ${c.doc.key} -> ${c.nextKey}: ${c.conflict}`);
      }
      process.exit(1);
    }

    // Step 1: Backup records that will change before any writes
    const changedSlots = [
      ...slotsToUpdate.map((s) => s.doc),
      ...retiredSlotsToDeactivate,
    ];
    const changedAds = adsToUpdate.map((a) => a.doc);
    const changedCategories = categoriesToUpdate.map((c) => c.doc);

    const backupDirName = `slots-${formatTimestamp(new Date())}`;
    const backupDir = path.resolve(process.cwd(), "backups", backupDirName);

    if (!isDryRun) {
      writeBackupFile(backupDir, "slots", changedSlots);
      writeBackupFile(backupDir, "ads", changedAds);
      writeBackupFile(backupDir, "categories", changedCategories);
      if (changedSlots.length + changedAds.length + changedCategories.length > 0) {
        console.log(`\nBackup written to: ${backupDir}`);
      }
    } else {
      console.log(`\n[dry-run] Would back up changed docs to: ${backupDir}`);
      console.log(
        `  slots=${changedSlots.length}, ads=${changedAds.length}, categories=${changedCategories.length}`,
      );
    }

    // Step 2: Update existing slots in place (keeping same _id)
    console.log("\nSlots:");
    for (const item of slotsToUpdate) {
      if (isDryRun) {
        console.log(
          `  - [dry-run] ${item.doc.key} (${item.doc.layout}) -> ${item.nextKey} (${item.nextLayout}) | "${item.nextName}"`,
        );
      } else {
        await Slot.collection.updateOne(
          { _id: item.doc._id },
          {
            $set: {
              key: item.nextKey,
              layout: item.nextLayout,
              name: item.nextName,
              description: item.nextDescription,
              order: item.nextOrder,
              updatedAt: new Date(),
            },
          },
        );
        console.log(
          `  - Migrated ${item.doc.key} -> ${item.nextKey} (${item.nextLayout})`,
        );
      }
    }
    if (slotsToUpdate.length === 0) {
      console.log("  - No active slot documents need renaming.");
    }

    // Step 3: Update ads
    console.log("\nAds:");
    for (const item of adsToUpdate) {
      if (isDryRun) {
        console.log(
          `  - [dry-run] "${item.doc.title}": slots ${JSON.stringify(item.doc.slots)} -> ${JSON.stringify(item.nextSlots)}, layouts ${JSON.stringify(item.doc.targeting?.layouts ?? [])} -> ${JSON.stringify(item.nextLayouts)}`,
        );
      } else {
        await Ad.collection.updateOne(
          { _id: item.doc._id },
          {
            $set: {
              slots: item.nextSlots,
              "targeting.layouts": item.nextLayouts,
              updatedAt: new Date(),
            },
          },
        );
        console.log(`  - Updated ad "${item.doc.title}" (${item.doc._id.toString()})`);
      }
    }
    if (adsToUpdate.length === 0) {
      console.log("  - No ad documents need updating.");
    }

    // Step 4: Update categories
    console.log("\nCategories:");
    for (const item of categoriesToUpdate) {
      if (isDryRun) {
        console.log(
          `  - [dry-run] ${item.doc.slug}: layout "${item.doc.layout ?? "(unset)"}" -> "${item.nextLayout}"`,
        );
      } else {
        await Category.collection.updateOne(
          { _id: item.doc._id },
          {
            $set: {
              layout: item.nextLayout,
              updatedAt: new Date(),
            },
          },
        );
        console.log(`  - Updated category "${item.doc.slug}" -> "${item.nextLayout}"`);
      }
    }
    if (categoriesToUpdate.length === 0) {
      console.log("  - No category documents need updating.");
    }
    if (unknownCategoryLayouts.length > 0) {
      console.warn("\nCategories with unmapped/unknown layout:");
      for (const u of unknownCategoryLayouts) {
        console.warn(`  - ${u.slug} (${u.id}): layout="${u.layout}"`);
      }
    }

    // Step 5: Retired slots
    console.log("\nRetired Slots:");
    for (const rSlot of retiredSlotsToDeactivate) {
      if (isDryRun) {
        console.log(`  - [dry-run] Would set isActive=false on retired slot "${rSlot.key}"`);
      } else {
        await Slot.collection.updateOne(
          { _id: rSlot._id },
          { $set: { isActive: false, updatedAt: new Date() } },
        );
        console.log(`  - Deactivated retired slot "${rSlot.key}"`);
      }
    }
    if (retiredSlotsToDeactivate.length === 0) {
      console.log("  - No active retired slots found.");
    }
    if (adsUsingRetired.length > 0) {
      console.warn("\nAds still referencing retired slot(s):");
      for (const a of adsUsingRetired) {
        console.warn(`  - "${a.title}" (${a.id}): ${a.retiredKeys.join(", ")}`);
      }
    }

    // Step 6: Verification across all ads (check post-migration state)
    const formatBySlotKey = new Map<string, string>();
    if (isDryRun) {
      const migratedMap = new Map(slotsToUpdate.map((s) => [s.doc._id.toString(), s.nextKey]));
      for (const slot of allSlots) {
        const key = migratedMap.get(slot._id.toString()) ?? slot.key;
        formatBySlotKey.set(key, slot.format);
      }
      for (const seedSlot of SEED_SLOTS) {
        if (!formatBySlotKey.has(seedSlot.key)) {
          formatBySlotKey.set(seedSlot.key, seedSlot.format);
        }
      }
    } else {
      const postSlots = await Slot.find().select("key format").lean();
      for (const s of postSlots) {
        formatBySlotKey.set(s.key, s.format);
      }
    }

    const postAds = isDryRun
      ? allAds.map((ad) => {
          const planned = adsToUpdate.find((u) => u.doc._id.equals(ad._id));
          return {
            _id: ad._id,
            title: ad.title,
            slots: planned ? planned.nextSlots : ad.slots,
          };
        })
      : await Ad.find().select("title slots").lean();

    const verificationIssues: string[] = [];
    for (const ad of postAds) {
      const missing: string[] = [];
      const formats = new Set<string>();

      for (const key of ad.slots) {
        const fmt = formatBySlotKey.get(key);
        if (!fmt) {
          missing.push(key);
        } else {
          formats.add(fmt);
        }
      }

      if (missing.length > 0) {
        verificationIssues.push(
          `Ad "${ad.title}" (${ad._id.toString()}) references missing slot(s): ${missing.join(", ")}`,
        );
      }
      if (formats.size > 1) {
        verificationIssues.push(
          `Ad "${ad.title}" (${ad._id.toString()}) mixes slot formats (${Array.from(formats).join(", ")}): ${ad.slots.join(", ")}`,
        );
      }
    }

    console.log("\nVerification:");
    if (verificationIssues.length === 0) {
      console.log("  - All ads reference existing slots with a single consistent format.");
    } else {
      for (const issue of verificationIssues) {
        console.warn(`  - WARNING: ${issue}`);
      }
    }

    console.log("\nSummary:");
    console.log(
      `  slotsMigrated=${slotsToUpdate.length}, retiredDeactivated=${retiredSlotsToDeactivate.length}, adsUpdated=${adsToUpdate.length}, categoriesUpdated=${categoriesToUpdate.length}, unknownCategoryLayouts=${unknownCategoryLayouts.length}, adVerificationWarnings=${verificationIssues.length}`,
    );

    if (!isDryRun) {
      console.log("\nRollback Instructions:");
      console.log(
        `  Restore backed-up JSON files from "${backupDir}" using mongoimport --uri "$MONGODB_URI" --collection <slots|ads|categories> --mode=upsert --jsonArray --file <path>`,
      );
    }
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((error: unknown) => {
  console.error("Slot key migration failed:", error);
  process.exit(1);
});
