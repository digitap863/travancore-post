import { AppError } from "./AppError.js";

const YOUTUBE_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;
const ALLOWED_YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
  "www.youtu.be",
]);

/**
 * Extracts and validates the 11-character YouTube video ID from
 * watch?v=, youtu.be/, /shorts/, /embed/, or /live/ URLs.
 */
export function parseYoutubeUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    throw new AppError("YouTube URL is required", 422, "INVALID_YOUTUBE_URL");
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new AppError(
      "Enter a valid YouTube URL",
      422,
      "INVALID_YOUTUBE_URL",
    );
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new AppError(
      "YouTube URL must start with http:// or https://",
      422,
      "INVALID_YOUTUBE_URL",
    );
  }

  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_YOUTUBE_HOSTS.has(host)) {
    throw new AppError(
      "URL must be from youtube.com or youtu.be",
      422,
      "INVALID_YOUTUBE_URL",
    );
  }

  let videoId: string | null = null;

  if (host === "youtu.be" || host === "www.youtu.be") {
    const seg = parsed.pathname.split("/").filter(Boolean)[0];
    if (seg) videoId = seg;
  } else {
    const segments = parsed.pathname.split("/").filter(Boolean);
    if (segments[0] === "watch" || parsed.pathname === "/") {
      const v = parsed.searchParams.get("v");
      if (v) videoId = v;
    } else if (
      (segments[0] === "shorts" ||
        segments[0] === "embed" ||
        segments[0] === "live") &&
      segments[1]
    ) {
      videoId = segments[1];
    }
  }

  if (!videoId || !YOUTUBE_ID_REGEX.test(videoId)) {
    throw new AppError(
      "Could not extract a valid 11-character YouTube video ID from this URL (playlists without a video are not supported)",
      422,
      "INVALID_YOUTUBE_URL",
    );
  }

  return videoId;
}

export function getYoutubeThumbnailUrl(videoId: string): string {
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

export interface YoutubeOembedPreview {
  videoId: string;
  title: string;
  authorName: string;
  thumbnailUrl: string;
}

export async function fetchYoutubeOembed(
  rawUrl: string,
): Promise<YoutubeOembedPreview> {
  const videoId = parseYoutubeUrl(rawUrl);
  const canonicalUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const oembedEndpoint = `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(canonicalUrl)}`;

  let response: Response;
  try {
    response = await fetch(oembedEndpoint, {
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    throw new AppError(
      "Could not reach YouTube to fetch video details",
      422,
      "YOUTUBE_PREVIEW_FAILED",
    );
  }

  if (!response.ok) {
    throw new AppError(
      "YouTube video is private, unavailable, or does not exist",
      422,
      "YOUTUBE_VIDEO_UNAVAILABLE",
    );
  }

  const data = (await response.json()) as {
    title?: string;
    author_name?: string;
    thumbnail_url?: string;
  };

  return {
    videoId,
    title: data.title ?? "",
    authorName: data.author_name ?? "",
    thumbnailUrl: data.thumbnail_url || getYoutubeThumbnailUrl(videoId),
  };
}
