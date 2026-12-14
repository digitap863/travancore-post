import type { NextFunction, Request, Response } from "express";
import {
  listAdminEventsQuerySchema,
  type CreateEventBody,
  type UpdateEventBody,
} from "../../schemas/event.schema.js";
import * as adminEventService from "../../services/admin/event.service.js";
import { AppError } from "../../utils/AppError.js";

export async function createEventHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401, "UNAUTHORIZED");
    }

    const body = req.body as CreateEventBody;
    const event = await adminEventService.createEvent(body, req.user.id);

    res.status(201).json({
      success: true,
      data: { event },
    });
  } catch (err) {
    next(err);
  }
}

export async function listAdminEventsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = listAdminEventsQuerySchema.parse(req.query);
    const result = await adminEventService.listAdminEvents({
      ...(parsed.status ? { status: parsed.status } : {}),
      ...(parsed.search ? { search: parsed.search } : {}),
      ...(parsed.year !== undefined ? { year: parsed.year } : {}),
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

export async function getAdminEventHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const event = await adminEventService.getAdminEventDetailDTO(
      String(req.params.id),
    );
    res.status(200).json({
      success: true,
      data: { event },
    });
  } catch (err) {
    next(err);
  }
}

export async function updateEventHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = req.body as UpdateEventBody;
    const event = await adminEventService.updateEvent(
      String(req.params.id),
      body,
    );

    res.status(200).json({
      success: true,
      data: { event },
    });
  } catch (err) {
    next(err);
  }
}

export async function publishEventHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const event = await adminEventService.publishEvent(String(req.params.id));
    res.status(200).json({
      success: true,
      data: { event },
    });
  } catch (err) {
    next(err);
  }
}

export async function unpublishEventHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const event = await adminEventService.unpublishEvent(String(req.params.id));
    res.status(200).json({
      success: true,
      data: { event },
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteEventHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await adminEventService.deleteEvent(String(req.params.id));
    res.status(200).json({
      success: true,
      data: { message: "Event deleted successfully" },
    });
  } catch (err) {
    next(err);
  }
}
