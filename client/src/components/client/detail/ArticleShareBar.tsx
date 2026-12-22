"use client";

import {
  FaFacebookF,
  FaPinterestP,
  FaPrint,
  FaTwitter,
  FaWhatsapp,
} from "react-icons/fa";

const WHATSAPP_GROUP_URL =
  process.env.NEXT_PUBLIC_WHATSAPP_GROUP_URL ||
  "https://chat.whatsapp.com/BDgw11OtWd7405OSJoA4fO?s=cl&p=a&mlu=4&ilr=4";

interface ArticleShareBarProps {
  title: string;
  image?: string;
}

export function ArticleShareBar({ title, image }: ArticleShareBarProps) {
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

  const handleFacebook = () => {
    openSharePopup(
      (url) =>
        `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    );
  };

  const handleTwitter = () => {
    openSharePopup(
      (url) =>
        `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
    );
  };

  const handleWhatsApp = () => {
    openSharePopup((url) => {
      const message = [
        `*${title.trim()}*`,
        url,
        "▂▂▂▂▂▂▂▂▂▂▂▂▂▂▂▂",
        "",
        "🪀Join for live news",
        "വാർത്തകൾ തത്സമയം ലഭിക്കാൻ",
        `►${WHATSAPP_GROUP_URL}`,
      ].join("\n");
      return `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
    });
  };

  const handlePinterest = () => {
    openSharePopup((url) => {
      const params = new URLSearchParams({
        url,
        description: title,
      });
      if (image) {
        params.set("media", image);
      }
      return `https://pinterest.com/pin/create/button/?${params.toString()}`;
    });
  };

  const handlePrint = () => {
    window.print();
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
        onClick={handleTwitter}
        aria-label="Share on Twitter"
        title="Share on Twitter"
        className={`${buttonBase} border-[#38BDF8] text-[#1DA1F2] hover:border-[#1DA1F2] hover:bg-[#1DA1F2] focus-visible:ring-[#1DA1F2]`}
      >
        <FaTwitter className="h-[15px] w-[15px]" />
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

      <button
        type="button"
        onClick={handlePinterest}
        aria-label="Share on Pinterest"
        title="Share on Pinterest"
        className={`${buttonBase} border-[#FB7185] text-[#E60023] hover:border-[#E60023] hover:bg-[#E60023] focus-visible:ring-[#E60023]`}
      >
        <FaPinterestP className="h-[16px] w-[16px]" />
      </button>

      <button
        type="button"
        onClick={handlePrint}
        aria-label="Print article"
        title="Print article"
        className={`${buttonBase} border-[#B91C1C] text-[#B91C1C] hover:border-[#B91C1C] hover:bg-[#B91C1C] focus-visible:ring-[#B91C1C]`}
      >
        <FaPrint className="h-[15px] w-[15px]" />
      </button>
    </div>
  );
}
