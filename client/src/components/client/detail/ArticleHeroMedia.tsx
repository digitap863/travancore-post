import Image from "next/image";
import { FiExternalLink, FiYoutube } from "react-icons/fi";

interface ArticleHeroMediaProps {
  title: string;
  heroImage: string;
  heroImageAlt: string;
  youtubeUrl?: string | null;
  youtubeVideoId?: string | null;
  priority?: boolean;
  forceLight?: boolean;
}

export function ArticleHeroMedia({
  title,
  heroImage,
  heroImageAlt,
  youtubeUrl,
  youtubeVideoId,
  priority = true,
  forceLight = false,
}: ArticleHeroMediaProps) {
  if (!heroImage && !youtubeVideoId) {
    return null;
  }

  const watchHref =
    youtubeUrl?.trim() ||
    (youtubeVideoId ? `https://www.youtube.com/watch?v=${youtubeVideoId}` : "");

  const hasBoth = Boolean(heroImage && youtubeVideoId);

  const mediaBgClass = forceLight
    ? "bg-neutral-300"
    : "bg-neutral-300 dark:bg-[#1E293B]";
  const cardClass = forceLight
    ? "overflow-hidden rounded-[6px] border border-[#E6E7EA] bg-white"
    : "overflow-hidden rounded-[6px] border border-[#E6E7EA] bg-white dark:border-[#1E293B] dark:bg-[#111827]";
  const linkBarClass = forceLight
    ? "flex items-center justify-between gap-2 border-t border-[#E6E7EA] px-3.5 py-2"
    : "flex items-center justify-between gap-2 border-t border-[#E6E7EA] px-3.5 py-2 dark:border-[#1E293B]";
  const linkTextClass = forceLight
    ? "inline-flex items-center gap-2 text-[13px] font-semibold text-[#111] transition-colors hover:text-[#1E6BB8]"
    : "inline-flex items-center gap-2 text-[13px] font-semibold text-[#111] transition-colors hover:text-[#1E6BB8] dark:text-[#E5E7EB] dark:hover:text-[#60A5FA]";
  const iconMutedClass = forceLight
    ? "h-3.5 w-3.5 shrink-0 text-[#6B7280]"
    : "h-3.5 w-3.5 shrink-0 text-[#6B7280] dark:text-[#9CA3AF]";

  return (
    <div
      className={
        hasBoth
          ? "mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 items-start"
          : "mt-4"
      }
    >
      {heroImage && (
        <div
          className={`relative w-full aspect-[455/267] rounded-[6px] overflow-hidden ${mediaBgClass}`}
        >
          <Image
            src={heroImage}
            alt={heroImageAlt}
            fill
            priority={priority}
            sizes={
              hasBoth
                ? "(max-width: 768px) 100vw, 480px"
                : "(max-width: 1024px) 100vw, 960px"
            }
            className="object-cover"
          />
        </div>
      )}

      {youtubeVideoId && (
        <div className={cardClass}>
          <div className={`relative w-full aspect-video ${mediaBgClass}`}>
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${youtubeVideoId}?rel=0`}
              title={title || "YouTube video"}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0"
            />
          </div>
          {watchHref && (
            <div className={linkBarClass}>
              <a
                href={watchHref}
                target="_blank"
                rel="noopener noreferrer"
                className={linkTextClass}
              >
                <FiYoutube className="h-4 w-4 shrink-0 text-[#FF0000]" />
                <span>Watch on YouTube</span>
                <FiExternalLink className={iconMutedClass} />
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
