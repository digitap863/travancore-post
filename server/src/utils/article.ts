import crypto from "node:crypto";
import mongoose from "mongoose";
import sanitizeHtml from "sanitize-html";
import { env } from "../config/env.js";
import { Article } from "../models/Article.js";

const YOUTUBE_HOSTNAMES = new Set([
  "www.youtube.com",
  "youtube.com",
  "www.youtube-nocookie.com",
]);

function isExternalHttpUrl(href: string): boolean {
  try {
    const parsed = new URL(href);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return false;
    }
    const clientHost = new URL(env.CLIENT_URL).hostname;
    return parsed.hostname !== clientHost;
  } catch {
    return false;
  }
}

/**
 * Sanitizes article HTML using an explicit allowlist of tags and attributes.
 * Strips scripts, inline styles, event handlers, non-HTTPS images, and non-YouTube iframes.
 */
export function sanitizeArticleHtml(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: [
      "h2",
      "h3",
      "h4",
      "p",
      "br",
      "strong",
      "em",
      "u",
      "s",
      "blockquote",
      "ul",
      "ol",
      "li",
      "a",
      "img",
      "figure",
      "figcaption",
      "hr",
      "iframe",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "alt", "width", "height"],
      iframe: [
        "src",
        "width",
        "height",
        "allow",
        "allowfullscreen",
        "frameborder",
        "title",
      ],
    },
    allowedStyles: {},
    allowedSchemesByTag: {
      a: ["http", "https", "mailto"],
      img: ["https"],
      iframe: ["https"],
    },
    allowedIframeHostnames: Array.from(YOUTUBE_HOSTNAMES),
    transformTags: {
      a: (_tagName, attribs) => {
        const href = attribs.href ?? "";
        const nextAttribs: Record<string, string> = { ...attribs };

        if (isExternalHttpUrl(href) || nextAttribs.target === "_blank") {
          nextAttribs.rel = "noopener noreferrer";
        }

        return {
          tagName: "a",
          attribs: nextAttribs,
        };
      },
    },
  });
}

/**
 * Generates a URL-safe lowercase slug from an article title.
 * Falls back to "article-<random>" when the title contains no ASCII letters or digits (e.g. Malayalam).
 */
export function generateArticleSlug(title: string): string {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  if (base) return base;
  return `article-${crypto.randomBytes(4).toString("hex")}`;
}

/**
 * Ensures slug uniqueness globally by appending -2, -3, ... on collisions.
 */
export async function ensureUniqueArticleSlug(
  baseSlug: string,
  excludeId?: mongoose.Types.ObjectId,
): Promise<string> {
  let candidate = baseSlug;
  let counter = 2;

  while (true) {
    const filter: Record<string, unknown> = { slug: candidate };
    if (excludeId) {
      filter._id = { $ne: excludeId };
    }

    const exists = await Article.exists(filter);
    if (!exists) {
      return candidate;
    }

    candidate = `${baseSlug}-${counter}`;
    counter += 1;
  }
}
