import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  OLD_TO_NEW_SLOT_KEY,
  SEED_SLOTS,
  SLOT_KEY_REGEX,
  validateSeedSlots,
} from "./adSlots.js";

describe("adSlots definitions", () => {
  it("validates all SEED_SLOTS keys, uniqueness, and layout numbering", () => {
    assert.doesNotThrow(() => validateSeedSlots(SEED_SLOTS));
    for (const slot of SEED_SLOTS) {
      assert.match(slot.key, SLOT_KEY_REGEX);
      assert.ok(slot.description.length > 0 && slot.description.length <= 300);
    }
  });

  it("rejects duplicate numbers within the same layout", () => {
    assert.throws(
      () =>
        validateSeedSlots([
          {
            key: "home-01",
            name: "Home 01",
            description: "First",
            layout: "home",
            format: "strip",
            order: 1,
          },
          {
            key: "home-01",
            name: "Home 01 dup",
            description: "Dup",
            layout: "home",
            format: "strip",
            order: 2,
          },
        ]),
      /Duplicate/,
    );
  });

  it("maps every legacy key to a valid slot key in SEED_SLOTS", () => {
    const seedKeySet = new Set(SEED_SLOTS.map((s) => s.key));
    for (const newKey of Object.values(OLD_TO_NEW_SLOT_KEY)) {
      assert.ok(seedKeySet.has(newKey), `Missing ${newKey} in SEED_SLOTS`);
    }
  });
});
