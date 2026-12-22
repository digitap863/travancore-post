"use client";

import { useState } from "react";
import { FaCheck, FaFacebookF, FaInstagram, FaWhatsapp } from "react-icons/fa";

const WHATSAPP_GROUP_URL =
  process.env.NEXT_PUBLIC_WHATSAPP_GROUP_URL ||
  "https://chat.whatsapp.com/BDgw11OtWd7405OSJoA4fO?s=cl&p=a&mlu=4&ilr=4";

interface ArticleShareBarProps {
  title: string;
  summary?: string;
  bodyHtml?: string;
}

function buildShareExcerpt(
  summary?: string,
  bodyHtml?: string,
  maxLength = 180,
): string {
  const cleanSummary = summary?.replace(/\s+/g, " ").trim() ?? "";
  if (cleanSummary) {
    return cleanSummary.length > maxLength
      ? `${cleanSummary.slice(0, maxLength).trimEnd()}...`
      : cleanSummary;
  }

  const plainBody =
    bodyHtml
      ?.replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/gi, " ")
      .replace(/&amp;/gi, "&")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
      .replace(/\s+/g, " ")
      .trim() ?? "";

  if (!plainBody) return "";
  return plainBody.length > maxLength
    ? `${plainBody.slice(0, maxLength).trimEnd()}...`
    : plainBody;
}

export function ArticleShareBar({
  title,
  summary,
  bodyHtml,
}: ArticleShareBarProps) {
  const [instaCopied, setInstaCopied] = useState(false);

  const getShareUrl = () => {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "");
    if (siteUrl) {
      return `${siteUrl}${window.location.pathname}`;
    }
    return window.location.href;
  };

  const openSharePopup = (buildUrl: (currentUrl: string) => string) => {
    const currentUrl = getShareUrl();
    window.open(
      buildUrl(currentUrl),
      "_blank",
      "noopener,noreferrer,width=640,height=480",
    );
  };

  const cleanTitle = title.trim();
  const excerpt = buildShareExcerpt(summary, bodyHtml);

  const handleFacebook = () => {
    openSharePopup(
      (url) =>
        `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    );
  };

  const handleInstagram = async () => {
    const currentUrl = getShareUrl();
    const text = excerpt ? `${cleanTitle}\n${excerpt}` : cleanTitle;

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: cleanTitle,
          text,
          url: currentUrl,
        });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
      }
    }

    try {
      await navigator.clipboard.writeText(`${text}\n${currentUrl}`);
      setInstaCopied(true);
      setTimeout(() => setInstaCopied(false), 2000);
    } catch {
      // Clipboard may be blocked; still open Instagram
    }

    window.open(
      "https://www.instagram.com/",
      "_blank",
      "noopener,noreferrer",
    );
  };

  const handleWhatsApp = () => {
    openSharePopup((url) => {
      const lines = [
        `*${cleanTitle}*`,
        ...(excerpt ? ["", excerpt] : []),
        url,
        "▂▂▂▂▂▂▂▂▂▂▂▂▂▂▂▂",
        "",
        "🪀Join for live news",
        "വാർത്തകൾ തത്സമയം ലഭിക്കാൻ",
        `►${WHATSAPP_GROUP_URL}`,
      ];
      return `https://api.whatsapp.com/send?text=${encodeURIComponent(lines.join("\n"))}`;
    });
  };

  const buttonBase =
    "flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border bg-white transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:bg-[#111827]";

  return (
    <div
      className="print:hidden mt-4 flex items-center justify-end gap-2.5"
      aria-label="Share this article"
    >
      <button
        type="button"
        onClick={handleFacebook}
        aria-label="Share on Facebook"
        title="Share on Facebook"
        className={`${buttonBase} border-[#3B82F6] text-[#1877F2] hover:border-[#1877F2] hover:bg-[#1877F2] focus-visible:ring-[#1877F2]`}
      >
        <FaFacebookF className="h-[15px] w-[15px]" />
      </button>

      <button
        type="button"
        onClick={() => void handleInstagram()}
        aria-label={instaCopied ? "Link copied for Instagram" : "Share on Instagram"}
        title={instaCopied ? "Copied! Paste in Instagram" : "Share on Instagram"}
        className={`${buttonBase} border-[#E1306C] text-[#E1306C] hover:border-[#E1306C] hover:bg-[#E1306C] focus-visible:ring-[#E1306C]`}
      >
        {instaCopied ? (
          <FaCheck className="h-[14px] w-[14px]" />
        ) : (
          <FaInstagram className="h-[17px] w-[17px]" />
        )}
      </button>

      <button
        type="button"
        onClick={handleWhatsApp}
        aria-label="Share on WhatsApp"
        title="Share on WhatsApp"
        className={`${buttonBase} border-[#4ADE80] text-[#25D366] hover:border-[#25D366] hover:bg-[#25D366] focus-visible:ring-[#25D366]`}
      >
        <FaWhatsapp className="h-[17px] w-[17px]" />
      </button>
    </div>
  );
}
