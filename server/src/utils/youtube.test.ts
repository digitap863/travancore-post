import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AppError } from "./AppError.js";
import { parseYoutubeUrl } from "./youtube.js";

describe("parseYoutubeUrl", () => {
  const expectedId = "dQw4w9WgXcQ";

  it("extracts ID from standard watch?v= URLs (with/without www and m.)", () => {
    assert.equal(
      parseYoutubeUrl(`https://www.youtube.com/watch?v=${expectedId}`),
      expectedId,
    );
    assert.equal(
      parseYoutubeUrl(`https://youtube.com/watch?v=${expectedId}&t=42s&list=PL123`),
      expectedId,
    );
    assert.equal(
      parseYoutubeUrl(`https://m.youtube.com/watch?v=${expectedId}`),
      expectedId,
    );
  });

  it("extracts ID from youtu.be/ short links", () => {
    assert.equal(
      parseYoutubeUrl(`https://youtu.be/${expectedId}`),
      expectedId,
    );
    assert.equal(
      parseYoutubeUrl(`https://youtu.be/${expectedId}?si=abc123`),
      expectedId,
    );
  });

  it("extracts ID from /shorts/, /embed/, and /live/ URLs", () => {
    assert.equal(
      parseYoutubeUrl(`https://www.youtube.com/shorts/${expectedId}`),
      expectedId,
    );
    assert.equal(
      parseYoutubeUrl(`https://m.youtube.com/shorts/${expectedId}?feature=share`),
      expectedId,
    );
    assert.equal(
      parseYoutubeUrl(`https://www.youtube.com/embed/${expectedId}`),
      expectedId,
    );
    assert.equal(
      parseYoutubeUrl(`https://youtube.com/live/${expectedId}?feature=share`),
      expectedId,
    );
  });

  it("rejects non-YouTube domains, playlists without video, and invalid IDs", () => {
    assert.throws(
      () => parseYoutubeUrl("https://vimeo.com/123456789"),
      AppError,
    );
    assert.throws(
      () => parseYoutubeUrl("https://www.youtube.com/playlist?list=PL12345"),
      AppError,
    );
    assert.throws(
      () => parseYoutubeUrl("https://www.youtube.com/watch?v=short"),
      AppError,
    );
    assert.throws(() => parseYoutubeUrl("not-a-url"), AppError);
  });
});
