import type { NextFunction, Request, Response } from "express";
import {
  listPublicEventsQuerySchema,
  publicEventDetailQuerySchema,
} from "../../schemas/event.schema.js";
import * as clientEventService from "../../services/client/event.service.js";

const CACHE_HEADER = "public, s-maxage=300, stale-while-revalidate=600";

export async function listPublicEventsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = listPublicEventsQuerySchema.parse(req.query);
    const result = await clientEventService.listPublicEvents(parsed);

    res.setHeader("Cache-Control", CACHE_HEADER);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

export async function getPublicEventHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    publicEventDetailQuerySchema.parse(req.query);
    const event = await clientEventService.getPublicEventBySlug(
      String(req.params.slug),
    );

    res.setHeader("Cache-Control", CACHE_HEADER);
    res.status(200).json({
      success: true,
      data: { event },
    });
  } catch (err) {
    next(err);
  }
}
