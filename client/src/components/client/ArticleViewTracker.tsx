"use client";

import { useEffect } from "react";
import { recordArticleView } from "@/services/client/article.service";

interface ArticleViewTrackerProps {
  articleId: string;
}

export function ArticleViewTracker({ articleId }: ArticleViewTrackerProps) {
  useEffect(() => {
    void recordArticleView(articleId);
  }, [articleId]);

  return null;
}
