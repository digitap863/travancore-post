import Image from "next/image";
import Link from "next/link";
import { FaWhatsapp } from "react-icons/fa";
import { FiTrendingUp } from "react-icons/fi";
import { NewsArticle, RecommendedItem } from "@/lib/newsDetailData";
import AdBanner from "../home/AdBanner";

const WHATSAPP_CHANNEL_URL = "#"; // replace with your channel link
const WHATSAPP_GROUP_URL = "#";   // replace with your group link

function getYouTubeEmbedUrl(url?: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url.trim());
    const host = parsed.hostname.replace(/^www\./, "");
    let videoId = "";

    if (host === "youtu.be") {
      videoId = parsed.pathname.slice(1).split("/")[0] || "";
    } else if (host === "youtube.com" || host === "m.youtube.com") {
      if (parsed.pathname.startsWith("/embed/")) {
        videoId = parsed.pathname.split("/")[2] || "";
      } else if (parsed.pathname.startsWith("/shorts/")) {
        videoId = parsed.pathname.split("/")[2] || "";
      } else {
        videoId = parsed.searchParams.get("v") || "";
      }
    }

    return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
  } catch {
    return null;
  }
}

interface NewsDetailProps {
  article: NewsArticle;
  recommended: RecommendedItem[];
  topAdImage: string;     // tall ad at the top of the sidebar
  bottomAdImage: string;  // ad below the recommended list
}

export default function NewsDetail({ article, recommended, topAdImage, bottomAdImage }: NewsDetailProps) {
  const { related } = article;
  const embedUrl = getYouTubeEmbedUrl(article.youtubeUrl);
  const hasImage = Boolean(article.heroImage);
  const hasBoth = hasImage && Boolean(embedUrl);

  return (
    <section className="w-full bg-[#F4F5F7] dark:bg-[#0B1220]">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] gap-8">
        {/* ============ Article ============ */}
        <article className="min-w-0">
          <h1 className="font-malayalam text-[20px] sm:text-[26px] leading-[1.4] font-bold text-[#111] dark:text-white">
            {article.title}
          </h1>

          {(hasImage || embedUrl) && (
            <div className={hasBoth ? "mt-4 grid grid-cols-1 md:grid-cols-2 gap-4" : "mt-4"}>
              {article.heroImage && (
                <div className="relative w-full aspect-[455/267] rounded-[6px] overflow-hidden bg-neutral-300 dark:bg-[#1E293B]">
                  <Image
                    src={article.heroImage}
                    alt={article.title}
                    fill
                    priority
                    sizes={hasBoth ? "(max-width: 768px) 100vw, 480px" : "(max-width: 1024px) 100vw, 960px"}
                    className="object-cover"
                  />
                </div>
              )}

              {embedUrl && (
                <div className="relative w-full aspect-[455/267] rounded-[6px] overflow-hidden bg-black">
                  <iframe
                    src={embedUrl}
                    title={article.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="absolute inset-0 h-full w-full border-0"
                  />
                </div>
              )}
            </div>
          )}

          {/* Body: paragraphs and in-article ads */}
          <div className="mt-5 flex flex-col gap-4">
            {article.blocks.map((b, i) =>
              b.type === "p" ? (
                <p key={i} className="font-malayalam whitespace-pre-line text-[14.5px] leading-[26px] text-[#444] dark:text-[#CBD5E1]">
                  {b.text}
                </p>
              ) : (
                <AdBanner
                  key={i}
                  src={b.src}
                  href={b.href || "/advertisement"}
                  aspectClass="aspect-[222/130]"
                  label=""
                  className="max-w-[400px] mx-auto"
                />
              )
            )}
          </div>

          {/* Related story */}
          {related && (
            <Link
              href={`/news/${related.slug || related.id}`}
              className="group flex items-center gap-3.5 mt-8 mx-auto max-w-[540px]"
            >
              <div className="relative w-[82px] h-[64px] shrink-0 rounded-[4px] overflow-hidden bg-neutral-300 dark:bg-[#1E293B]">
                <Image src={related.image} alt={related.title} fill sizes="82px" className="object-cover" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase text-[#333] dark:text-[#9CA3AF] tracking-wide">{related.category}</p>
                <h3 className="font-malayalam text-[13px] leading-[18px] font-bold text-[#111] dark:text-[#F3F4F6] mt-1 line-clamp-3 group-hover:text-[#1E6BB8] dark:group-hover:text-[#60A5FA] transition-colors">
                  {related.title}
                </h3>
                <p className="text-[10px] text-[#888] dark:text-[#9CA3AF] mt-1">{related.date}</p>
              </div>
            </Link>
          )}

          {/* WhatsApp group banner */}
          <div className="mt-8 flex flex-col sm:flex-row items-center gap-3 sm:gap-5 bg-white dark:bg-[#111827] dark:border dark:border-[#1E293B] px-5 py-3.5 rounded-[4px]">
            <p className="font-malayalam flex-1 text-[12px] leading-[19px] font-medium text-[#222] dark:text-[#E5E7EB]">
              പുതിയ ടെക്നോളജി, സയൻസ് വാർത്തകളും അപ്ഡേറ്റുകളും ഉടൻ അറിയാൻ ഞങ്ങളുടെ വാട്സാപ്പ്
              ഗ്രൂപ്പിൽ ജോയിൻ ചെയ്യൂ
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
          {/* Top ad */}
          <AdBanner src={topAdImage} href="/advertisement" aspectClass="aspect-[146/263]" />

          {/* Recommended heading, WhatsApp channel, then the list (same order as the design) */}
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
                className="w-full mt-3 h-[28px] rounded-full bg-[#1FB36B] hover:bg-[#189a5b] transition-colors text-white text-[10px] font-semibold uppercase tracking-wide flex items-center justify-center"
              >
                Click to join
              </Link>
            </div>

            <ul className="mt-5 flex flex-col gap-3.5">
              {recommended.map((item) => (
                <li key={item.id}>
                  <Link href={`/news/${item.slug || item.id}`} className="flex items-start gap-3 group">
                    <div className="relative w-[56px] h-[50px] shrink-0 rounded-[3px] overflow-hidden bg-neutral-300 dark:bg-[#1E293B]">
                      <Image src={item.image} alt="" fill sizes="56px" className="object-cover" />
                    </div>
                    <h3 className="font-malayalam text-[12px] leading-[17px] font-semibold text-[#111] dark:text-[#E5E7EB] underline underline-offset-2 line-clamp-3 group-hover:text-[#1E6BB8] dark:group-hover:text-[#60A5FA] transition-colors">
                      {item.title}
                    </h3>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Bottom ad: the label sits under the ad, as in the design */}
          <div>
            <AdBanner src={bottomAdImage} href="/advertisement" aspectClass="aspect-[140/118]" label="" />
            <p className="text-[9px] text-[#888] dark:text-[#9CA3AF] text-center mt-1.5">To advertise here, Contact Us</p>
            <Link href="/advertisement" className="block text-center text-[11px] font-medium text-[#222] dark:text-[#E5E7EB] underline mt-1">
              BookMyAd Here
            </Link>
          </div>
        </aside>
      </div>
    </section>
  );
}