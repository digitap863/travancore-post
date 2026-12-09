import type { ArticleLanguage } from "@/types/api";

export function LanguageBadge({ language }: { language: ArticleLanguage }) {
  return (
    <span
      className={`inline-flex items-center rounded px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
        language === "ml"
          ? "bg-[#C81E2B]/10 text-[#C81E2B]"
          : "bg-[#14306E]/10 text-[#14306E]"
      }`}
    >
      {language.toUpperCase()}
    </span>
  );
}
