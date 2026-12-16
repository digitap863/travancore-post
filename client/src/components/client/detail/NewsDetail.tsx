import Image from "next/image";
import Link from "next/link";
import { FaWhatsapp } from "react-icons/fa";
import { FiTrendingUp } from "react-icons/fi";
import AdSlot from "@/components/client/ads/AdSlot";
import { AD_SLOTS } from "@/constants/adSlots";
import type {
  ArticleDetailPageData,
  ArticleDetailRecommendedItem,
  ArticleDetailRelatedStory,
} from "@/lib/articleDetail";

const WHATSAPP_CHANNEL_URL = "#";
const WHATSAPP_GROUP_URL = "#";

const ARTICLE_HTML_CLASSES =
  "font-malayalam space-y-4 text-[14.5px] leading-[26px] text-[#444] dark:text-[#CBD5E1] " +
  "[&_h2]:mt-6 [&_h2]:text-[19px] [&_h2]:font-bold [&_h2]:leading-snug [&_h2]:text-[#111] dark:[&_h2]:text-white " +
  "[&_h3]:mt-5 [&_h3]:text-[17px] [&_h3]:font-semibold [&_h3]:leading-snug [&_h3]:text-[#111] dark:[&_h3]:text-white " +
  "[&_h4]:mt-4 [&_h4]:text-[15.5px] [&_h4]:font-semibold [&_h4]:text-[#111] dark:[&_h4]:text-white " +
  "[&_a]:text-[#1E6BB8] [&_a]:underline dark:[&_a]:text-[#60A5FA] " +
  "[&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1.5 " +
  "[&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:space-y-1.5 " +
  "[&_blockquote]:border-l-4 [&_blockquote]:border-[#1E6BB8] [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-[#333] dark:[&_blockquote]:text-[#E5E7EB] " +
  "[&_img]:my-4 [&_img]:max-w-full [&_img]:rounded-[6px] " +
  "[&_figure]:my-4 [&_figcaption]:mt-1.5 [&_figcaption]:text-center [&_figcaption]:text-[12px] [&_figcaption]:text-[#6B7280] " +
  "[&_iframe]:my-4 [&_iframe]:aspect-video [&_iframe]:w-full [&_iframe]:rounded-[6px] " +
  "[&_hr]:my-6 [&_hr]:border-[#E6E7EA] dark:[&_hr]:border-[#1E293B]";

/**
 * Splits sanitized TipTap HTML after the Nth top-level paragraph so an inline
 * ad slot can sit cleanly between paragraphs without breaking nested elements.
 */
function splitHtmlAfterParagraph(
  html: string,
  afterCount = 2,
): [string, string] {
  if (!html) return ["", ""];

  const tagRegex = /<\/?(p|blockquote|ul|ol|figure)\b[^>]*>/gi;
  let containerDepth = 0;
  let topLevelParagraphs = 0;
  let splitIndex = -1;

  for (const match of html.matchAll(tagRegex)) {
    const token = match[0].toLowerCase();
    const tag = match[1]!.toLowerCase();
    const isClosing = token.startsWith("</");

    if (tag === "p") {
      if (isClosing && containerDepth === 0) {
        topLevelParagraphs += 1;
        if (topLevelParagraphs === afterCount && match.index !== undefined) {
          splitIndex = match.index + match[0].length;
        }
      }
    } else if (isClosing) {
      containerDepth = Math.max(0, containerDepth - 1);
    } else if (!token.endsWith("/>")) {
      containerDepth += 1;
    }
  }

  if (splitIndex !== -1 && topLevelParagraphs >= afterCount + 1) {
    return [html.slice(0, splitIndex), html.slice(splitIndex)];
  }

  return [html, ""];
}

interface NewsDetailProps {
  article: NonNullable<ArticleDetailPageData["article"]>;
  related: ArticleDetailRelatedStory | null;
  recommended: ArticleDetailRecommendedItem[];
}

export default function NewsDetail({
  article,
  related,
  recommended,
}: NewsDetailProps) {
  const [bodyFirstPart, bodySecondPart] = splitHtmlAfterParagraph(
    article.bodyHtml,
    2,
  );

  return (
    <section className="w-full bg-[#F4F5F7] dark:bg-[#0B1220]">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] gap-8">
          {/* ============ Article ============ */}
          <article className="min-w-0">
            <h1 className="font-malayalam text-[20px] sm:text-[26px] leading-[1.4] font-bold text-[#111] dark:text-white">
              {article.title}
            </h1>

            {article.heroImage && (
              <div className="mt-4">
                <div className="relative w-full aspect-[455/267] rounded-[6px] overflow-hidden bg-neutral-300 dark:bg-[#1E293B]">
                  <Image
                    src={article.heroImage}
                    alt={article.heroImageAlt}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 960px"
                    className="object-cover"
                  />
                </div>
              </div>
            )}

            {/* Body HTML + in-article ad */}
            <div className="mt-5 flex flex-col gap-5">
              {bodyFirstPart && (
                <div
                  className={ARTICLE_HTML_CLASSES}
                  dangerouslySetInnerHTML={{ __html: bodyFirstPart }}
                />
              )}

              <AdSlot
                slotKey={AD_SLOTS.ARTICLE_02}
                fallbackWidth={280}
                fallbackHeight={220}
                className="mx-auto"
              />

              {bodySecondPart && (
                <div
                  className={ARTICLE_HTML_CLASSES}
                  dangerouslySetInnerHTML={{ __html: bodySecondPart }}
                />
              )}
            </div>

            {/* Related story */}
            {related && (
              <Link
                href={`/news/${related.slug || related.id}`}
                className="group flex items-center gap-3.5 mt-8 mx-auto max-w-[540px]"
              >
                <div className="relative w-[82px] h-[64px] shrink-0 rounded-[4px] overflow-hidden bg-neutral-300 dark:bg-[#1E293B]">
                  {related.image ? (
                    <Image
                      src={related.image}
                      alt={related.imageAlt}
                      fill
                      sizes="82px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="h-full w-full bg-neutral-300 dark:bg-[#1E293B]" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase text-[#333] dark:text-[#9CA3AF] tracking-wide">
                    {related.category}
                  </p>
                  <h3 className="font-malayalam text-[13px] leading-[18px] font-bold text-[#111] dark:text-[#F3F4F6] mt-1 line-clamp-3 group-hover:text-[#1E6BB8] dark:group-hover:text-[#60A5FA] transition-colors">
                    {related.title}
                  </h3>
                  {related.date && (
                    <p className="text-[10px] text-[#888] dark:text-[#9CA3AF] mt-1">
                      {related.date}
                    </p>
                  )}
                </div>
              </Link>
            )}

            {/* WhatsApp group banner */}
            <div className="mt-8 flex flex-col sm:flex-row items-center gap-3 sm:gap-5 bg-white dark:bg-[#111827] dark:border dark:border-[#1E293B] px-5 py-3.5 rounded-[4px]">
              <p className="font-malayalam flex-1 text-center sm:text-left text-[12px] leading-[19px] font-medium text-[#222] dark:text-[#E5E7EB]">
                പുതിയ ടെക്നോളജി, സയൻസ് വാർത്തകളും അപ്ഡേറ്റുകളും ഉടൻ അറിയാൻ
                ഞങ്ങളുടെ വാട്സാപ്പ് ഗ്രൂപ്പിൽ ജോയിൻ ചെയ്യൂ
              </p>
              <Link
                href={WHATSAPP_GROUP_URL}
                className="shrink-0 inline-flex items-center gap-2 h-[34px] px-5 rounded-[4px] bg-[#1A7F6B] hover:bg-[#146554] transition-colors text-white text-[10px] font-semibold uppercase"
              >
                <FaWhatsapp className="w-4 h-4" />
                Join now
              </Link>
            </div>
          </article>

          {/* ============ Sidebar ============ */}
          <aside className="flex flex-col gap-6 min-w-0">
            {/* Top tall ad */}
            <AdSlot
              slotKey={AD_SLOTS.ARTICLE_01}
              fallbackWidth={280}
              fallbackHeight={440}
              eager
              className="mx-auto lg:max-w-none"
            />

            {/* Recommended heading, WhatsApp channel, then the list */}
            <div>
              <div className="flex items-center gap-2 text-[#1E6BB8] dark:text-[#60A5FA]">
                <FiTrendingUp className="w-[16px] h-[16px]" />
                <h2 className="text-[14px] font-bold">Recommended for You</h2>
              </div>

              <div className="flex flex-col items-center text-center px-2 mt-5">
                <span className="w-[30px] h-[30px] rounded-full bg-[#1FB36B] flex items-center justify-center">
                  <FaWhatsapp className="w-4 h-4 text-white" />
                </span>
                <p className="font-malayalam text-[12px] leading-[18px] font-medium text-[#222] dark:text-[#F3F4F6] mt-3">
                  വാർത്തകളും വിശേഷങ്ങളും
                  <br />
                  ഇനി വാട്സാപ്പിലും
                </p>
                <p className="font-malayalam text-[11px] leading-[17px] text-[#555] dark:text-[#9CA3AF] mt-2">
                  ഫോളോ ചെയ്യൂ ട്രാവൻകൂർ പോസ്റ്റ്
                  <br />
                  ഓൺലൈൻ വാട്സാപ്പ് ചാനൽ
                </p>
                <Link
                  href={WHATSAPP_CHANNEL_URL}
                  className="w-full max-w-[260px] lg:max-w-none mt-3 h-[28px] rounded-full bg-[#1FB36B] hover:bg-[#189a5b] transition-colors text-white text-[10px] font-semibold uppercase tracking-wide flex items-center justify-center"
                >
                  Click to join
                </Link>
              </div>

              {recommended.length > 0 && (
                <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5">
                  {recommended.map((item) => (
                    <li key={item.id}>
                      <Link
                        href={`/news/${item.slug || item.id}`}
                        className="flex items-start gap-3 group"
                      >
                        <div className="relative w-[56px] h-[50px] shrink-0 rounded-[3px] overflow-hidden bg-neutral-300 dark:bg-[#1E293B]">
                          {item.image ? (
                            <Image
                              src={item.image}
                              alt={item.imageAlt}
                              fill
                              sizes="56px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="h-full w-full bg-neutral-300 dark:bg-[#1E293B]" />
                          )}
                        </div>
                        <h3 className="font-malayalam text-[12px] leading-[17px] font-semibold text-[#111] dark:text-[#E5E7EB] underline underline-offset-2 line-clamp-3 group-hover:text-[#1E6BB8] dark:group-hover:text-[#60A5FA] transition-colors">
                          {item.title}
                        </h3>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Bottom sidebar square ad */}
            <AdSlot
              slotKey={AD_SLOTS.ARTICLE_03}
              fallbackWidth={280}
              fallbackHeight={220}
              className="mx-auto lg:max-w-none"
            />
          </aside>
        </div>

        {/* Bottom leaderboard ad */}
        <AdSlot
          slotKey={AD_SLOTS.ARTICLE_04}
          fallbackWidth={728}
          fallbackHeight={90}
          fallbackMobileHidden
          className="mt-8 mx-auto"
        />
      </div>
    </section>
  );
}
