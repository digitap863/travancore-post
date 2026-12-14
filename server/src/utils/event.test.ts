import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  formatEventDateLabel,
  generateEventSlug,
  sanitizeEventDescription,
} from "./event.js";

describe("formatEventDateLabel", () => {
  it("returns custom dateLabel when set and non-empty", () => {
    assert.equal(
      formatEventDateLabel({
        dateLabel: "12-14 July 2026",
        eventDate: new Date("2026-07-12T10:00:00+05:30"),
      }),
      "12-14 July 2026",
    );
  });

  it("falls back to formatted eventDate when dateLabel is empty or whitespace", () => {
    assert.equal(
      formatEventDateLabel({
        dateLabel: "   ",
        eventDate: new Date("2026-07-12T10:00:00+05:30"),
      }),
      "July 2026",
    );
  });

  it("handles last day of month at 23:30 IST without shifting to next month", () => {
    // 31 July 2026 23:30 IST === 2026-07-31T18:00:00.000Z
    assert.equal(
      formatEventDateLabel({
        eventDate: new Date("2026-07-31T23:30:00+05:30"),
      }),
      "July 2026",
    );

    // 31 December 2025 23:59 IST === 2025-12-31T18:29:00.000Z
    assert.equal(
      formatEventDateLabel({
        eventDate: new Date("2025-12-31T23:59:00+05:30"),
      }),
      "December 2025",
    );
  });

  it("handles 1st of month at 00:30 IST without shifting back to previous UTC month", () => {
    // 1 August 2026 00:30 IST === 2026-07-31T19:00:00.000Z (previous day/month in UTC!)
    assert.equal(
      formatEventDateLabel({
        eventDate: new Date("2026-08-01T00:30:00+05:30"),
      }),
      "August 2026",
    );

    // 1 January 2026 00:01 IST === 2025-12-31T18:31:00.000Z (previous year/month in UTC!)
    assert.equal(
      formatEventDateLabel({
        eventDate: new Date("2026-01-01T00:01:00+05:30"),
      }),
      "January 2026",
    );

    // 1 March 2026 00:15 IST === 2026-02-28T18:45:00.000Z (previous month in UTC!)
    assert.equal(
      formatEventDateLabel({
        eventDate: new Date("2026-03-01T00:15:00+05:30"),
      }),
      "March 2026",
    );
  });
});

describe("generateEventSlug", () => {
  it("generates slug from English title", () => {
    assert.equal(
      generateEventSlug("Kochi Tech Summit 2026!"),
      "kochi-tech-summit-2026",
    );
  });

  it("falls back to event-<random> when title is Malayalam-only", () => {
    const slug = generateEventSlug("കൊച്ചി സാങ്കേതിക സമ്മേളനം");
    assert.match(slug, /^event-[a-f0-9]{6}$/);
  });
});

describe("sanitizeEventDescription", () => {
  it("strips HTML tags and preserves line breaks and plain text", () => {
    const input = "<p>First line &amp; details</p>\n<script>alert(1)</script>Second line";
    assert.equal(
      sanitizeEventDescription(input),
      "First line & details\nSecond line",
    );
  });
});
