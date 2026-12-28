import type { NextFunction, Request, Response } from "express";
import { getResolvedHomeSections } from "../../models/HomeSection.js";

export async function getPublicHomeSectionsHandler(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const sections = await getResolvedHomeSections();
    res.setHeader(
      "Cache-Control",
      "public, s-maxage=60, stale-while-revalidate=300",
    );
    res.status(200).json({
      success: true,
      data: {
        sections: sections.map(({ updatedAt: _u, ...rest }) => rest),
      },
    });
  } catch (err) {
    next(err);
  }
}
