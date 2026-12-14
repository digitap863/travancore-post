import mongoose from "mongoose";
import { Event, type IEvent } from "../../models/Event.js";
import type {
  CreateEventBody,
  UpdateEventBody,
} from "../../schemas/event.schema.js";
import { AppError } from "../../utils/AppError.js";
import {
  formatEventDateLabel,
  generateEventSlug,
  sanitizeEventDescription,
} from "../../utils/event.js";
import { revalidateEvent } from "../revalidate.service.js";
import { deleteCloudinaryImage } from "./media.service.js";

function assertValidObjectId(id: string): void {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError("Invalid event ID", 400, "INVALID_ID");
  }
}

async function ensureUniqueSlug(
  desiredSlug: string,
  excludeId?: mongoose.Types.ObjectId,
): Promise<string> {
  let candidate = desiredSlug;
  let counter = 2;

  while (true) {
    const existing = await Event.findOne({
      slug: candidate,
      ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    }).select("_id");

    if (!existing) return candidate;
    candidate = `${desiredSlug}-${counter}`;
    counter += 1;
  }
}

function getMissingPublishFields(event: {
  title?: string | undefined;
  coverImage?: { url?: string; publicId?: string } | undefined;
  eventDate?: Date | undefined;
}): string[] {
  const missing: string[] = [];
  if (!event.title?.trim()) missing.push("title");
  if (!event.coverImage?.url?.trim() || !event.coverImage?.publicId?.trim()) {
    missing.push("coverImage");
  }
  if (!event.eventDate) missing.push("eventDate");
  return missing;
}

function toAdminEventDetailDTO(doc: IEvent) {
  const obj = doc.toObject();
  return {
    ...obj,
    id: doc._id.toString(),
    dateLabel: formatEventDateLabel(doc),
  };
}

export async function createEvent(
  input: CreateEventBody,
  createdBy: string,
) {
  const rawSlug = input.slug?.trim() || generateEventSlug(input.title);
  const slug = await ensureUniqueSlug(rawSlug);

  const eventDate = new Date(input.eventDate);
  const endDate =
    input.endDate && input.endDate.trim()
      ? new Date(input.endDate)
      : undefined;

  if (endDate && endDate.getTime() < eventDate.getTime()) {
    throw new AppError(
      "endDate must not be before eventDate",
      400,
      "INVALID_DATE_RANGE",
    );
  }

  const coverImage = input.coverImage
    ? {
        url: input.coverImage.url,
        publicId: input.coverImage.publicId,
        alt: input.coverImage.alt?.trim() || input.title,
      }
    : undefined;

  const description = input.description
    ? sanitizeEventDescription(input.description)
    : undefined;

  const dateLabel = input.dateLabel?.trim() || undefined;
  const linkUrl = input.linkUrl?.trim() || undefined;

  const created = await Event.create({
    title: input.title,
    slug,
    ...(coverImage ? { coverImage } : {}),
    eventDate,
    ...(endDate ? { endDate } : {}),
    ...(dateLabel ? { dateLabel } : {}),
    ...(description ? { description } : {}),
    ...(linkUrl ? { linkUrl } : {}),
    status: "draft",
    createdBy,
  });

  return getAdminEventDetailDTO(created._id.toString());
}

export async function listAdminEvents(query: {
  status?: "draft" | "published";
  search?: string;
  year?: number;
  page: number;
  limit: number;
}) {
  const filter: Record<string, unknown> = {};
  if (query.status) {
    filter.status = query.status;
  }
  if (query.search) {
    const escaped = query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.title = new RegExp(escaped, "i");
  }
  if (query.year !== undefined) {
    const startOfYear = new Date(`${query.year}-01-01T00:00:00+05:30`);
    const startOfNextYear = new Date(`${query.year + 1}-01-01T00:00:00+05:30`);
    filter.eventDate = { $gte: startOfYear, $lt: startOfNextYear };
  }

  const skip = (query.page - 1) * query.limit;

  const [items, total] = await Promise.all([
    Event.find(filter)
      .sort({ eventDate: -1, createdAt: -1 })
      .skip(skip)
      .limit(query.limit),
    Event.countDocuments(filter),
  ]);

  return {
    items: items.map((doc) => ({
      id: doc._id.toString(),
      title: doc.title,
      slug: doc.slug,
      coverImage: doc.coverImage ?? null,
      status: doc.status,
      eventDate: doc.eventDate,
      dateLabel: formatEventDateLabel(doc),
      publishedAt: doc.publishedAt ?? null,
    })),
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit) || 1,
    },
  };
}

export async function getAdminEventDetailDTO(id: string) {
  assertValidObjectId(id);
  const event = await Event.findById(id).populate("createdBy", "name");
  if (!event) {
    throw new AppError("Event not found", 404, "NOT_FOUND");
  }
  return toAdminEventDetailDTO(event);
}

export async function updateEvent(id: string, input: UpdateEventBody) {
  assertValidObjectId(id);

  const event = await Event.findById(id);
  if (!event) {
    throw new AppError("Event not found", 404, "NOT_FOUND");
  }

  const wasPublishedOnce =
    event.status === "published" || Boolean(event.publishedAt);

  if (input.slug !== undefined && input.slug !== event.slug) {
    if (wasPublishedOnce) {
      throw new AppError(
        "Slug is locked after an event has been published",
        409,
        "SLUG_LOCKED",
      );
    }

    const existingSlug = await Event.findOne({
      slug: input.slug,
      _id: { $ne: event._id },
    }).select("_id");

    if (existingSlug) {
      throw new AppError(
        "An event with this slug already exists",
        409,
        "SLUG_EXISTS",
      );
    }

    event.slug = input.slug;
  }

  if (input.title !== undefined) {
    event.title = input.title;
  }

  if (input.coverImage !== undefined) {
    event.coverImage = input.coverImage
      ? {
          url: input.coverImage.url,
          publicId: input.coverImage.publicId,
          alt: input.coverImage.alt?.trim() || event.title,
        }
      : undefined;
  }

  const nextEventDate =
    input.eventDate !== undefined ? new Date(input.eventDate) : event.eventDate;
  const nextEndDate =
    input.endDate !== undefined
      ? input.endDate && input.endDate.trim()
        ? new Date(input.endDate)
        : undefined
      : event.endDate;

  if (nextEndDate && nextEndDate.getTime() < nextEventDate.getTime()) {
    throw new AppError(
      "endDate must not be before eventDate",
      400,
      "INVALID_DATE_RANGE",
    );
  }

  event.eventDate = nextEventDate;
  event.endDate = nextEndDate;

  if (input.dateLabel !== undefined) {
    event.dateLabel = input.dateLabel?.trim() || undefined;
  }

  if (input.description !== undefined) {
    event.description = input.description
      ? sanitizeEventDescription(input.description) || undefined
      : undefined;
  }

  if (input.linkUrl !== undefined) {
    event.linkUrl = input.linkUrl?.trim() || undefined;
  }

  await event.save();

  if (event.status === "published") {
    void revalidateEvent({ slug: event.slug });
  }

  return getAdminEventDetailDTO(id);
}

export async function publishEvent(id: string) {
  assertValidObjectId(id);

  const event = await Event.findById(id);
  if (!event) {
    throw new AppError("Event not found", 404, "NOT_FOUND");
  }

  const missing = getMissingPublishFields({
    title: event.title,
    coverImage: event.coverImage,
    eventDate: event.eventDate,
  });

  if (missing.length > 0) {
    throw new AppError(
      "Complete all required fields before publishing",
      422,
      "INCOMPLETE_EVENT",
      { missingFields: missing },
    );
  }

  event.status = "published";
  if (!event.publishedAt) {
    event.publishedAt = new Date();
  }
  await event.save();

  void revalidateEvent({ slug: event.slug });

  return getAdminEventDetailDTO(id);
}

export async function unpublishEvent(id: string) {
  assertValidObjectId(id);

  const event = await Event.findByIdAndUpdate(
    id,
    { $set: { status: "draft" } },
    { new: true },
  );

  if (!event) {
    throw new AppError("Event not found", 404, "NOT_FOUND");
  }

  void revalidateEvent({ slug: event.slug });

  return getAdminEventDetailDTO(id);
}

export async function deleteEvent(id: string): Promise<void> {
  assertValidObjectId(id);

  const deleted = await Event.findByIdAndDelete(id);
  if (!deleted) {
    throw new AppError("Event not found", 404, "NOT_FOUND");
  }

  await deleteCloudinaryImage(deleted.coverImage?.publicId);

  if (deleted.status === "published") {
    void revalidateEvent({ slug: deleted.slug });
  }
}
