import type { NextFunction, Request, Response } from "express";
import { publicPageAdsQuerySchema } from "../../schemas/ad.schema.js";
import * as clientAdService from "../../services/client/ad.service.js";

export async function getPublicPageAdsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = publicPageAdsQuerySchema.parse(req.query);
    const data = await clientAdService.getPageAds({
      layout: parsed.layout,
      ...(parsed.category ? { category: parsed.category } : {}),
      lang: parsed.lang,
    });

    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    next(err);
  }
}
