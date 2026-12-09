import type { NextFunction, Request, Response } from "express";
import {
  listPublicArticlesQuerySchema,
  publicArticleDetailQuerySchema,
} from "../../schemas/article.schema.js";
import * as clientArticleService from "../../services/client/article.service.js";

export async function listPublicArticlesHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = listPublicArticlesQuerySchema.parse(req.query);
    const result = await clientArticleService.listPublicArticles({
      ...(parsed.lang ? { lang: parsed.lang } : {}),
      ...(parsed.category ? { category: parsed.category } : {}),
      ...(parsed.subcategory ? { subcategory: parsed.subcategory } : {}),
      ...(parsed.tag ? { tag: parsed.tag } : {}),
      page: parsed.page,
      limit: parsed.limit,
    });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

export async function getPublicArticleHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { lang } = publicArticleDetailQuerySchema.parse(req.query);
    const result = await clientArticleService.getPublicArticleBySlug(
      String(req.params.slug),
      lang,
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
}
