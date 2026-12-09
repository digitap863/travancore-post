import type { NextFunction, Request, Response } from "express";
import {
  listAdminTagsQuerySchema,
  type CreateTagBody,
  type UpdateTagBody,
} from "../../schemas/tag.schema.js";
import * as adminTagService from "../../services/admin/tag.service.js";

export async function listAdminTagsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = listAdminTagsQuerySchema.parse(req.query);
    const result = await adminTagService.listAdminTags({
      ...(parsed.search ? { search: parsed.search } : {}),
      status: parsed.status,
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

export async function quickCreateTagHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = req.body as CreateTagBody;
    const result = await adminTagService.quickCreateTag(body);

    res.status(result.existing ? 200 : 201).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateTagHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = req.body as UpdateTagBody;
    const tag = await adminTagService.updateTag(String(req.params.id), body);

    res.status(200).json({
      success: true,
      data: { tag },
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteTagHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await adminTagService.deleteTag(String(req.params.id));

    res.status(200).json({
      success: true,
      data: { message: "Tag deleted successfully" },
    });
  } catch (err) {
    next(err);
  }
}
