"use client";

import { useEffect, type ReactNode } from "react";
import { usePublicAdStore } from "@/stores/client/publicAdStore";
import type { ArticleLanguage } from "@/types/article";

interface AdsProviderProps {
  layout: string;
  lang: ArticleLanguage;
  category?: string;
  children: ReactNode;
}

export function AdsProvider({
  layout,
  lang,
  category,
  children,
}: AdsProviderProps) {
  const fetchPageAds = usePublicAdStore((state) => state.fetchPageAds);

  useEffect(() => {
    void fetchPageAds({ layout, lang, category, force: true });
  }, [fetchPageAds, layout, lang, category]);

  return <>{children}</>;
}
