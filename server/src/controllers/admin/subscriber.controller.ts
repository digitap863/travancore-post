import type { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import { Subscriber } from "../../models/Subscriber.js";
import { listAdminSubscribersQuerySchema } from "../../schemas/subscriber.schema.js";
import { AppError } from "../../utils/AppError.js";

function buildFilter(query: { search?: string | undefined; source?: string | undefined }) {
  const filter: Record<string, unknown> = {};

  if (query.source) {
    filter.source = query.source;
  }

  if (query.search) {
    const escaped = query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
  }

  return filter;
}

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export async function listAdminSubscribersHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = listAdminSubscribersQuerySchema.parse(req.query);
    const filter = buildFilter(parsed);
    const skip = (parsed.page - 1) * parsed.limit;

    const [items, total] = await Promise.all([
      Subscriber.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parsed.limit)
        .lean(),
      Subscriber.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: {
        items: items.map((item) => ({
          id: item._id.toString(),
          name: item.name,
          phone: item.phone,
          email: item.email,
          source: item.source,
          createdAt: item.createdAt,
        })),
        pagination: {
          page: parsed.page,
          limit: parsed.limit,
          total,
          totalPages: Math.ceil(total / parsed.limit) || 1,
        },
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function exportAdminSubscribersHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = listAdminSubscribersQuerySchema.parse(req.query);
    const filter = buildFilter(parsed);

    const rows = await Subscriber.find(filter)
      .sort({ createdAt: -1 })
      .limit(5000)
      .lean();

    const header = ["Name", "Phone", "Email", "Source", "Subscribed At"]
      .map(escapeCsvCell)
      .join(",");

    const lines = rows.map((row) => {
      const dateStr = new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(row.createdAt));

      return [row.name, row.phone, row.email, row.source, dateStr]
        .map(escapeCsvCell)
        .join(",");
    });

    const csv = `\uFEFF${[header, ...lines].join("\r\n")}`;
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="subscribers.csv"',
    );
    res.status(200).send(csv);
  } catch (err) {
    next(err);
  }
}

export async function deleteAdminSubscriberHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const id = String(req.params.id ?? "");
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError("Invalid subscriber ID", 400, "INVALID_ID");
    }

    const deleted = await Subscriber.findByIdAndDelete(id);
    if (!deleted) {
      throw new AppError("Subscriber not found", 404, "NOT_FOUND");
    }

    res.status(200).json({
      success: true,
      data: { message: "Subscriber deleted" },
    });
  } catch (err) {
    next(err);
  }
}
