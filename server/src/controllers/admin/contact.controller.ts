import type { NextFunction, Request, Response } from "express";
import {
  exportAdminContactMessagesQuerySchema,
  listAdminContactMessagesQuerySchema,
  type BulkAdminContactMessagesBody,
  type UpdateAdminContactMessageBody,
} from "../../schemas/contact.schema.js";
import * as adminContactService from "../../services/admin/contact.service.js";
import { AppError } from "../../utils/AppError.js";

export async function listAdminContactMessagesHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = listAdminContactMessagesQuerySchema.parse(req.query);
    const result = await adminContactService.listAdminContactMessages({
      ...(parsed.status ? { status: parsed.status } : {}),
      ...(parsed.industry ? { industry: parsed.industry } : {}),
      ...(parsed.emailStatus ? { emailStatus: parsed.emailStatus } : {}),
      ...(parsed.search ? { search: parsed.search } : {}),
      ...(parsed.from ? { from: parsed.from } : {}),
      ...(parsed.to ? { to: parsed.to } : {}),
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

export async function getAdminContactStatsHandler(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const stats = await adminContactService.getAdminContactStats();
    res.status(200).json({
      success: true,
      data: { stats },
    });
  } catch (err) {
    next(err);
  }
}

export async function exportAdminContactMessagesHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = exportAdminContactMessagesQuerySchema.parse(req.query);
    const csv = await adminContactService.exportAdminContactMessagesCsv({
      ...(parsed.status ? { status: parsed.status } : {}),
      ...(parsed.industry ? { industry: parsed.industry } : {}),
      ...(parsed.emailStatus ? { emailStatus: parsed.emailStatus } : {}),
      ...(parsed.search ? { search: parsed.search } : {}),
      ...(parsed.from ? { from: parsed.from } : {}),
      ...(parsed.to ? { to: parsed.to } : {}),
    });

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="contact-messages.csv"',
    );
    res.status(200).send(csv);
  } catch (err) {
    next(err);
  }
}

export async function getAdminContactMessageHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const message = await adminContactService.getAdminContactMessageById(
      String(req.params.id),
    );
    res.status(200).json({
      success: true,
      data: { message },
    });
  } catch (err) {
    next(err);
  }
}

export async function updateAdminContactMessageHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401, "UNAUTHORIZED");
    }

    const body = req.body as UpdateAdminContactMessageBody;
    const message = await adminContactService.updateAdminContactMessage(
      String(req.params.id),
      body,
      req.user.id,
    );

    res.status(200).json({
      success: true,
      data: { message },
    });
  } catch (err) {
    next(err);
  }
}

export async function retryAdminContactEmailHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const message = await adminContactService.retryAdminContactEmail(
      String(req.params.id),
    );
    res.status(200).json({
      success: true,
      data: { message },
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteAdminContactMessageHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await adminContactService.deleteAdminContactMessage(String(req.params.id));
    res.status(200).json({
      success: true,
      data: { message: "Contact message deleted successfully" },
    });
  } catch (err) {
    next(err);
  }
}

export async function bulkAdminContactMessagesHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401, "UNAUTHORIZED");
    }

    const body = req.body as BulkAdminContactMessagesBody;
    const result = await adminContactService.bulkAdminContactMessages(
      body,
      req.user.id,
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
}
