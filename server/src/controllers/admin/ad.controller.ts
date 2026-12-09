import type { NextFunction, Request, Response } from "express";
import {
  listAdminAdsQuerySchema,
  type CreateAdBody,
  type UpdateAdBody,
} from "../../schemas/ad.schema.js";
import * as adminAdService from "../../services/admin/ad.service.js";
import { AppError } from "../../utils/AppError.js";

export async function createAdHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401, "UNAUTHORIZED");
    }

    const body = req.body as CreateAdBody;
    const ad = await adminAdService.createAd(body, req.user);

    res.status(201).json({
      success: true,
      data: { ad },
    });
  } catch (err) {
    next(err);
  }
}

export async function listAdminAdsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = listAdminAdsQuerySchema.parse(req.query);
    const result = await adminAdService.listAds({
      ...(parsed.status ? { status: parsed.status } : {}),
      ...(parsed.slot ? { slot: parsed.slot } : {}),
      ...(parsed.advertiser ? { advertiser: parsed.advertiser } : {}),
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

export async function getAdminAdHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const ad = await adminAdService.getAdById(String(req.params.id));
    res.status(200).json({
      success: true,
      data: { ad },
    });
  } catch (err) {
    next(err);
  }
}

export async function updateAdHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = req.body as UpdateAdBody;
    const ad = await adminAdService.updateAd(String(req.params.id), body);

    res.status(200).json({
      success: true,
      data: { ad },
    });
  } catch (err) {
    next(err);
  }
}

export async function pauseAdHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const ad = await adminAdService.pauseAd(String(req.params.id));
    res.status(200).json({
      success: true,
      data: { ad },
    });
  } catch (err) {
    next(err);
  }
}

export async function resumeAdHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const ad = await adminAdService.resumeAd(String(req.params.id));
    res.status(200).json({
      success: true,
      data: { ad },
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteAdHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await adminAdService.deleteAd(String(req.params.id));
    res.status(200).json({
      success: true,
      data: { message: "Ad deleted successfully" },
    });
  } catch (err) {
    next(err);
  }
}
