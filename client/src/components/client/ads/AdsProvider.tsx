"use client";

import { useEffect, type ReactNode } from "react";
import { usePublicAdStore } from "@/stores/client/publicAdStore";

interface AdsProviderProps {
  layout: string;
  category?: string;
  children: ReactNode;
}

export function AdsProvider({
  layout,
  category,
  children,
}: AdsProviderProps) {
  const fetchPageAds = usePublicAdStore((state) => state.fetchPageAds);

  useEffect(() => {
    void fetchPageAds({ layout, category, force: true });
  }, [fetchPageAds, layout, category]);

  return <>{children}</>;
}
