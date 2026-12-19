const YOUTUBE_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;
const ALLOWED_YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
  "www.youtu.be",
]);

/**
 * Extracts the 11-character YouTube video ID from watch?v=, youtu.be/,
 * /shorts/, /embed/, or /live/ URLs. Returns null if invalid.
 */
export function extractYoutubeVideoId(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return null;
  }

  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_YOUTUBE_HOSTS.has(host)) {
    return null;
  }

  let videoId: string | null = null;
  if (host === "youtu.be" || host === "www.youtu.be") {
    videoId = parsed.pathname.split("/").filter(Boolean)[0] ?? null;
  } else {
    const segments = parsed.pathname.split("/").filter(Boolean);
    if (segments[0] === "watch" || parsed.pathname === "/") {
      videoId = parsed.searchParams.get("v");
    } else if (
      (segments[0] === "shorts" ||
        segments[0] === "embed" ||
        segments[0] === "live") &&
      segments[1]
    ) {
      videoId = segments[1];
    }
  }

  return videoId && YOUTUBE_ID_REGEX.test(videoId) ? videoId : null;
}
