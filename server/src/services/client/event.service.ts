import { Event, type IEvent } from "../../models/Event.js";
import { AppError } from "../../utils/AppError.js";
import { formatEventDateLabel } from "../../utils/event.js";

export interface PublicEventCoverImage {
  url: string;
  alt: string;
}

export interface PublicEventListItemDTO {
  id: string;
  slug: string;
  title: string;
  coverImage: PublicEventCoverImage | null;
  dateLabel: string;
  eventDate: Date;
  linkUrl: string | null;
}

export interface PublicEventDetailDTO extends PublicEventListItemDTO {
  endDate: Date | null;
  description: string | null;
  publishedAt: Date | null;
}

function toPublicEventListItemDTO(doc: IEvent): PublicEventListItemDTO {
  return {
    id: doc._id.toString(),
    slug: doc.slug,
    title: doc.title,
    coverImage: doc.coverImage
      ? {
          url: doc.coverImage.url,
          alt: doc.coverImage.alt,
        }
      : null,
    dateLabel: formatEventDateLabel(doc),
    eventDate: doc.eventDate,
    linkUrl: doc.linkUrl ?? null,
  };
}

function toPublicEventDetailDTO(doc: IEvent): PublicEventDetailDTO {
  return {
    ...toPublicEventListItemDTO(doc),
    endDate: doc.endDate ?? null,
    description: doc.description ?? null,
    publishedAt: doc.publishedAt ?? null,
  };
}

export async function listPublicEvents(query: {
  page: number;
  limit: number;
}) {
  const filter = { status: "published" as const };
  const skip = (query.page - 1) * query.limit;

  const [docs, total] = await Promise.all([
    Event.find(filter)
      .select("slug title coverImage eventDate dateLabel linkUrl")
      .sort({ eventDate: -1, createdAt: -1 })
      .skip(skip)
      .limit(query.limit),
    Event.countDocuments(filter),
  ]);

  return {
    items: docs.map(toPublicEventListItemDTO),
    total,
    page: query.page,
    limit: query.limit,
    totalPages: Math.ceil(total / query.limit) || 1,
  };
}

export async function getPublicEventBySlug(
  slug: string,
): Promise<PublicEventDetailDTO> {
  const doc = await Event.findOne({
    slug: slug.trim().toLowerCase(),
    status: "published",
  }).select(
    "slug title coverImage eventDate endDate dateLabel description linkUrl publishedAt",
  );

  if (!doc) {
    throw new AppError("Event not found", 404, "NOT_FOUND");
  }

  return toPublicEventDetailDTO(doc);
}
