import type { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import { DEFAULT_LIVE_TV_URL, LiveTv } from "../../models/LiveTv.js";
import { upsertLiveTvSchema } from "../../schemas/liveTv.schema.js";
import { AppError } from "../../utils/AppError.js";

export async function getAdminLiveTvHandler(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const doc = await LiveTv.findOne().sort({ updatedAt: -1 }).lean();
    res.status(200).json({
      success: true,
      data: {
        url: doc?.url || null,
        effectiveUrl: doc?.url || DEFAULT_LIVE_TV_URL,
        defaultUrl: DEFAULT_LIVE_TV_URL,
        isDefault: !doc?.url,
        updatedAt: doc?.updatedAt ?? null,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function upsertAdminLiveTvHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = upsertLiveTvSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message || "Invalid Live TV URL",
        422,
        "VALIDATION_ERROR",
      );
    }

    // Remove any previous link so only the latest link exists in the DB.
    await LiveTv.deleteMany({});

    const created = await LiveTv.create({
      url: parsed.data.url,
      ...(req.user?.id && mongoose.isValidObjectId(req.user.id)
        ? { updatedBy: new mongoose.Types.ObjectId(req.user.id) }
        : {}),
    });

    res.status(200).json({
      success: true,
      data: {
        url: created.url,
        effectiveUrl: created.url,
        defaultUrl: DEFAULT_LIVE_TV_URL,
        isDefault: false,
        updatedAt: created.updatedAt,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteAdminLiveTvHandler(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await LiveTv.deleteMany({});
    res.status(200).json({
      success: true,
      data: {
        url: null,
        effectiveUrl: DEFAULT_LIVE_TV_URL,
        defaultUrl: DEFAULT_LIVE_TV_URL,
        isDefault: true,
        updatedAt: null,
      },
    });
  } catch (err) {
    next(err);
  }
}
