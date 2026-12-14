import { env } from "../config/env.js";
import { Category } from "../models/Category.js";

export interface RevalidatableArticle {
  slug: string;
  category:
    | { slug?: string | undefined }
    | { toString(): string }
    | string;
}

/**
 * Notifies the Next.js frontend to revalidate cached pages for an article.
 * Runs with a 5-second timeout and never throws so it cannot block or fail API requests.
 */
export async function revalidateArticle(
  article: RevalidatableArticle,
): Promise<void> {
  const secret = env.REVALIDATE_SECRET?.trim();
  if (!secret) {
    return;
  }

  try {
    let categorySlug: string | undefined;
    if (
      typeof article.category === "object" &&
      article.category !== null &&
      "slug" in article.category &&
      typeof article.category.slug === "string"
    ) {
      categorySlug = article.category.slug;
    } else {
      const catDoc = await Category.findById(String(article.category)).select(
        "slug",
      );
      categorySlug = catDoc?.slug;
    }

    const clientBaseUrl = env.CLIENT_URL.replace(/\/+$/, "");
    const response = await fetch(`${clientBaseUrl}/api/revalidate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-revalidate-secret": secret,
      },
      body: JSON.stringify({
        type: "article",
        slug: article.slug,
        categorySlug,
      }),
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      console.error(
        `[Revalidate] Failed (${response.status}) for ${article.slug}`,
      );
    }
  } catch (error) {
    console.error(
      `[Revalidate] Error revalidating ${article.slug}:`,
      error,
    );
  }
}

export async function revalidatePodcast(podcast: {
  slug: string;
}): Promise<void> {
  const secret = env.REVALIDATE_SECRET?.trim();
  if (!secret) {
    return;
  }

  try {
    const clientBaseUrl = env.CLIENT_URL.replace(/\/+$/, "");
    const response = await fetch(`${clientBaseUrl}/api/revalidate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-revalidate-secret": secret,
      },
      body: JSON.stringify({
        type: "podcast",
        slug: podcast.slug,
      }),
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      console.error(
        `[Revalidate] Failed (${response.status}) for podcast ${podcast.slug}`,
      );
    }
  } catch (error) {
    console.error(
      `[Revalidate] Error revalidating podcast ${podcast.slug}:`,
      error,
    );
  }
}

export async function revalidateEvent(event: { slug: string }): Promise<void> {
  const secret = env.REVALIDATE_SECRET?.trim();
  if (!secret) {
    return;
  }

  try {
    const clientBaseUrl = env.CLIENT_URL.replace(/\/+$/, "");
    const response = await fetch(`${clientBaseUrl}/api/revalidate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-revalidate-secret": secret,
      },
      body: JSON.stringify({
        type: "event",
        slug: event.slug,
      }),
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      console.error(
        `[Revalidate] Failed (${response.status}) for event ${event.slug}`,
      );
    }
  } catch (error) {
    console.error(
      `[Revalidate] Error revalidating event ${event.slug}:`,
      error,
    );
  }
}
