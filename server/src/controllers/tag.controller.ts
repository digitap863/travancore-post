import type { NextFunction, Request, Response } from "express";
import {
  listAdminTagsQuerySchema,
  listPublicTagsQuerySchema,
  type CreateTagBody,
  type UpdateTagBody,
} from "../schemas/tag.schema.js";
import * as tagService from "../services/tag.service.js";

export async function listAdminTagsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = listAdminTagsQuerySchema.parse(req.query);
    const result = await tagService.listAdminTags({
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
    const result = await tagService.quickCreateTag(body);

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
    const tag = await tagService.updateTag(String(req.params.id), body);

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
    await tagService.deleteTag(String(req.params.id));

    res.status(200).json({
      success: true,
      data: { message: "Tag deleted successfully" },
    });
  } catch (err) {
    next(err);
  }
}

export async function listPublicTagsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = listPublicTagsQuerySchema.parse(req.query);
    const tags = await tagService.listPublicTags(parsed.limit);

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
    const tag = await tagService.getPublicTagBySlug(String(req.params.slug));

    res.status(200).json({
      success: true,
      data: { tag },
    });
  } catch (err) {
    next(err);
  }
}
