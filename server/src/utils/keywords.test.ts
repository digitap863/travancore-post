import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  cleanKeyword,
  normalizeKeywords,
  normalizeSearchQuery,
  toKeywordNormalized,
} from "./keywords.js";

describe("normalizeKeywords", () => {
  it("cleans whitespace, HTML tags, URLs, emails, control chars and preserves capitalization", () => {
    const res = normalizeKeywords([
      "  Kochi   Metro  ",
      "<b>Ernakulam</b>",
      "Kerala News https://evil.example.com/path",
      "Desk contact@example.com Update",
      "Breaking\u0007\u001B Story",
    ]);

    assert.deepEqual(res.errors, []);
    assert.deepEqual(res.keywords, [
      "Kochi Metro",
      "Ernakulam",
      "Kerala News",
      "Desk Update",
      "Breaking Story",
    ]);
    assert.deepEqual(res.keywordsNormalized, [
      "kochi metro",
      "ernakulam",
      "kerala news",
      "desk update",
      "breaking story",
    ]);
  });

  it("preserves ZWJ/ZWNJ in display keywords while stripping them in normalized form", () => {
    const withZwj = "കേരളം\u200D വാർത്ത";
    const withoutZwj = "കേരളം വാർത്ത";
    const res = normalizeKeywords([withZwj, withoutZwj]);

    assert.deepEqual(res.errors, []);
    assert.equal(res.keywords.length, 1);
    assert.equal(res.keywords[0], withZwj.normalize("NFC"));
    assert.equal(res.keywordsNormalized[0], withoutZwj.normalize("NFC"));
  });

  it("merges case-insensitive duplicates keeping the first casing", () => {
    const res = normalizeKeywords(["Gold Rate", "gold rate", "GOLD   RATE"]);
    assert.deepEqual(res.errors, []);
    assert.deepEqual(res.keywords, ["Gold Rate"]);
    assert.deepEqual(res.keywordsNormalized, ["gold rate"]);
  });

  it("rejects keywords shorter than 2 or longer than 40 characters and names them", () => {
    const tooLong = "a".repeat(41);
    const res = normalizeKeywords(["a", "https://onlyurl.example", tooLong]);

    assert.equal(res.errors.length, 3);
    assert.match(res.errors[0]!, /"a"/);
    assert.match(res.errors[1]!, /onlyurl\.example/);
    assert.match(res.errors[2]!, /40 characters or fewer/);
  });

  it("enforces maximum 15 unique keywords", () => {
    const sixteen = Array.from({ length: 16 }, (_, idx) => `keyword-${idx + 1}`);
    const res = normalizeKeywords(sixteen);
    assert.equal(res.errors.length, 1);
    assert.match(res.errors[0]!, /Maximum 15 keywords/);
    assert.match(res.errors[0]!, /keyword-16/);
  });

  it("normalizes search queries identically to keywordsNormalized", () => {
    const display = cleanKeyword("  Gold\u200C Rate  ");
    assert.equal(
      normalizeSearchQuery("  GOLD   RATE "),
      toKeywordNormalized(display),
    );
  });
});
