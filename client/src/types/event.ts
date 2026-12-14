export type EventStatus = "draft" | "published";

export interface EventCoverImage {
  url: string;
  publicId: string;
  alt: string;
}

export interface AdminEventListItem {
  id: string;
  title: string;
  slug: string;
  coverImage: EventCoverImage | null;
  status: EventStatus;
  eventDate: string;
  dateLabel: string;
  publishedAt: string | null;
}

export interface AdminEventDetail {
  id: string;
  _id?: string;
  title: string;
  slug: string;
  coverImage?: EventCoverImage | null;
  eventDate: string;
  endDate?: string | null;
  dateLabel: string;
  description?: string | null;
  linkUrl?: string | null;
  status: EventStatus;
  publishedAt?: string | null;
  createdBy?: { _id: string; name: string } | string;
  createdAt: string;
  updatedAt: string;
}
