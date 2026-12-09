"use client";

import Link from "next/link";
import { FiGlobe } from "react-icons/fi";
import { Button } from "@/components/ui/Button";
import { LanguageBadge } from "@/components/ui/LanguageBadge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { ArticleTranslationRef } from "@/types/api";

interface ArticleTranslationsPanelProps {
  articleId: string;
  translations: ArticleTranslationRef[];
  hasOtherTranslation: boolean;
  otherLanguageLabel: string;
  onCreateTranslation: () => void;
}

export function ArticleTranslationsPanel({
  translations,
  hasOtherTranslation,
  otherLanguageLabel,
  onCreateTranslation,
}: ArticleTranslationsPanelProps) {
  return (
    <div className="space-y-3 rounded-lg border border-[#E5E7EB] bg-white p-5">
      <div className="flex items-center gap-2 text-[14px] font-semibold text-[#111827]">
        <FiGlobe className="h-4 w-4 text-[#14306E]" />
        <span>Translations</span>
      </div>

      {translations.length > 0 ? (
        <div className="space-y-2">
          {translations.map((t) => (
            <Link
              key={t.id}
              href={`/admin/articles/${t.id}/edit`}
              className="flex items-center justify-between rounded-md border border-[#E5E7EB] px-3 py-2 text-[13px] hover:border-[#14306E] hover:bg-[#F9FAFB]"
            >
              <div className="flex items-center gap-2">
                <LanguageBadge language={t.language} />
                <span className="truncate font-mono text-[12px] text-[#374151]">
                  {t.slug}
                </span>
              </div>
              <StatusBadge status={t.status} />
            </Link>
          ))}
        </div>
      ) : (
        <p className="text-[13px] text-[#6B7280]">
          No other language version yet.
        </p>
      )}

      {!hasOtherTranslation && (
        <Button
          variant="secondary"
          size="sm"
          className="w-full"
          onClick={onCreateTranslation}
        >
          Create {otherLanguageLabel} version
        </Button>
      )}
    </div>
  );
}
