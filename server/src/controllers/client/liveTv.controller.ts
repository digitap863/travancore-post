import type { NextFunction, Request, Response } from "express";
import { DEFAULT_LIVE_TV_URL, LiveTv } from "../../models/LiveTv.js";

export async function getPublicLiveTvHandler(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const doc = await LiveTv.findOne().sort({ updatedAt: -1 }).lean();
    res.setHeader(
      "Cache-Control",
      "public, s-maxage=60, stale-while-revalidate=300",
    );
    res.status(200).json({
      success: true,
      data: {
        url: doc?.url || DEFAULT_LIVE_TV_URL,
        isDefault: !doc?.url,
      },
    });
  } catch (err) {
    next(err);
  }
}
