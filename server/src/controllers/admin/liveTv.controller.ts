import type { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import { LiveTv, getLiveTvState } from "../../models/LiveTv.js";
import {
  createLiveTvSchema,
  updateLiveTvSchema,
} from "../../schemas/liveTv.schema.js";
import { AppError } from "../../utils/AppError.js";
import { parseYoutubeUrl } from "../../utils/youtube.js";

function extractOptionalYoutubeId(url: string): string | undefined {
  try {
    return parseYoutubeUrl(url);
  } catch {
    return undefined;
  }
}

export async function getAdminLiveTvHandler(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const state = await getLiveTvState();
    res.status(200).json({
      success: true,
      data: state,
    });
  } catch (err) {
    next(err);
  }
}

export async function createAdminLiveTvHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = createLiveTvSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message || "Invalid Live TV entry",
        422,
        "VALIDATION_ERROR",
      );
    }

    const { url, title, thumbnail, scheduledAt } = parsed.data;
    const youtubeVideoId = extractOptionalYoutubeId(url);
    const scheduledDate = scheduledAt ? new Date(scheduledAt) : undefined;

    await LiveTv.create({
      url,
      ...(youtubeVideoId ? { youtubeVideoId } : {}),
      ...(title ? { title } : {}),
      ...(thumbnail
        ? {
            thumbnail: {
              url: thumbnail.url,
              publicId: thumbnail.publicId,
              alt: thumbnail.alt || title || "Live TV thumbnail",
            },
          }
        : {}),
      ...(scheduledDate ? { scheduledAt: scheduledDate } : {}),
      ...(req.user?.id && mongoose.isValidObjectId(req.user.id)
        ? { updatedBy: new mongoose.Types.ObjectId(req.user.id) }
        : {}),
    });

    const state = await getLiveTvState();
    res.status(201).json({
      success: true,
      data: state,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateAdminLiveTvHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const id = String(req.params.id ?? "");
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError("Invalid Live TV ID", 400, "INVALID_ID");
    }

    const parsed = updateLiveTvSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message || "Invalid Live TV update",
        422,
        "VALIDATION_ERROR",
      );
    }

    const doc = await LiveTv.findById(id);
    if (!doc) {
      throw new AppError("Live TV stream not found", 404, "NOT_FOUND");
    }

    if (parsed.data.url !== undefined) {
      doc.url = parsed.data.url;
      doc.youtubeVideoId = extractOptionalYoutubeId(parsed.data.url);
    }
    if (parsed.data.title !== undefined) {
      doc.title = parsed.data.title;
    }
    if (parsed.data.thumbnail !== undefined) {
      if (parsed.data.thumbnail === null) {
        doc.thumbnail = undefined;
      } else {
        doc.thumbnail = {
          url: parsed.data.thumbnail.url,
          publicId: parsed.data.thumbnail.publicId,
          alt:
            parsed.data.thumbnail.alt ||
            doc.title ||
            "Live TV thumbnail",
        };
      }
    }
    if (parsed.data.scheduledAt !== undefined) {
      doc.scheduledAt = parsed.data.scheduledAt
        ? new Date(parsed.data.scheduledAt)
        : undefined;
    }
    if (req.user?.id && mongoose.isValidObjectId(req.user.id)) {
      doc.updatedBy = new mongoose.Types.ObjectId(req.user.id);
    }

    await doc.save();

    const state = await getLiveTvState();
    res.status(200).json({
      success: true,
      data: state,
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteAdminLiveTvHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const id = String(req.params.id ?? "");
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError("Invalid Live TV ID", 400, "INVALID_ID");
    }

    const deleted = await LiveTv.findByIdAndDelete(id);
    if (!deleted) {
      throw new AppError("Live TV stream not found", 404, "NOT_FOUND");
    }

    const state = await getLiveTvState();
    res.status(200).json({
      success: true,
      data: state,
    });
  } catch (err) {
    next(err);
  }
}
