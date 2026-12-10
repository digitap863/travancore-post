import type { NextFunction, Request, Response } from "express";
import {
  listPublicArticlesQuerySchema,
  publicArticleDetailQuerySchema,
  searchArticlesQuerySchema,
  trendingArticlesQuerySchema,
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

export async function recordArticleViewHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const clientIp = req.ip || req.socket.remoteAddress || "unknown";
    const userAgent = String(req.headers["user-agent"] ?? "");
    await clientArticleService.recordArticleView(
      String(req.params.id),
      clientIp,
      userAgent,
    );
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function getTrendingArticlesHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = trendingArticlesQuerySchema.parse(req.query);
    const items = await clientArticleService.getTrendingArticles(parsed);

    res.setHeader(
      "Cache-Control",
      "public, s-maxage=300, stale-while-revalidate=600",
    );
    res.status(200).json({
      success: true,
      data: { items },
    });
  } catch (err) {
    next(err);
  }
}

export async function searchPublicArticlesHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = searchArticlesQuerySchema.parse(req.query);
    const result = await clientArticleService.searchPublicArticles({
      q: parsed.q,
      ...(parsed.lang ? { lang: parsed.lang } : {}),
      ...(parsed.category ? { category: parsed.category } : {}),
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
