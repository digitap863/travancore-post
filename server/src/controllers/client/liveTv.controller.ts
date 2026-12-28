import type { NextFunction, Request, Response } from "express";
import { getLiveTvState } from "../../models/LiveTv.js";

export async function getPublicLiveTvHandler(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const state = await getLiveTvState();
    res.setHeader(
      "Cache-Control",
      "public, s-maxage=30, stale-while-revalidate=60",
    );
    res.status(200).json({
      success: true,
      data: {
        url: state.url,
        isDefault: state.isDefault,
        status: state.status,
        live: state.live,
        upcoming: state.upcoming,
      },
    });
  } catch (err) {
    next(err);
  }
}
