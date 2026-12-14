import type { NextFunction, Request, Response } from "express";
import {
  listSlotsQuerySchema,
  type UpdateSlotBody,
} from "../../schemas/ad.schema.js";
import * as adminSlotService from "../../services/admin/slot.service.js";

export async function listSlotsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = listSlotsQuerySchema.parse(req.query);
    const slots = await adminSlotService.listSlots({
      ...(parsed.layout ? { layout: parsed.layout } : {}),
      ...(parsed.format ? { format: parsed.format } : {}),
    });

    res.status(200).json({
      success: true,
      data: { slots },
    });
  } catch (err) {
    next(err);
  }
}

export async function updateSlotHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = req.body as UpdateSlotBody;
    const slot = await adminSlotService.updateSlot(String(req.params.id), body);

    res.status(200).json({
      success: true,
      data: { slot },
    });
  } catch (err) {
    next(err);
  }
}

export async function getSlotMapHandler(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const map = await adminSlotService.getSlotMap();
    res.status(200).json({
      success: true,
      data: { layouts: map },
    });
  } catch (err) {
    next(err);
  }
}

export async function listLayoutsHandler(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const layouts = await adminSlotService.listLayouts();
    res.status(200).json({
      success: true,
      data: { layouts },
    });
  } catch (err) {
    next(err);
  }
}
