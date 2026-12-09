import type { NextFunction, Request, Response } from "express";
import { listPublicTagsQuerySchema } from "../../schemas/tag.schema.js";
import * as clientTagService from "../../services/client/tag.service.js";

export async function listPublicTagsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = listPublicTagsQuerySchema.parse(req.query);
    const tags = await clientTagService.listPublicTags(parsed.limit);

    res.status(200).json({
      success: true,
      data: { tags },
    });
  } catch (err) {
    next(err);
  }
}

export async function getPublicTagHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const tag = await clientTagService.getPublicTagBySlug(
      String(req.params.slug),
    );

    res.status(200).json({
      success: true,
      data: { tag },
    });
  } catch (err) {
    next(err);
  }
}
