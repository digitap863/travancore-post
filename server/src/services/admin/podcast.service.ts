import crypto from "node:crypto";
import mongoose from "mongoose";
import { Podcast, type IPodcast } from "../../models/Podcast.js";
import type {
  CreatePodcastBody,
  UpdatePodcastBody,
} from "../../schemas/podcast.schema.js";
import { deleteCloudinaryImage } from "./media.service.js";
import { revalidatePodcast } from "../revalidate.service.js";
import { AppError } from "../../utils/AppError.js";
import { getYoutubeThumbnailUrl, parseYoutubeUrl } from "../../utils/youtube.js";

function assertValidObjectId(id: string): void {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError("Invalid podcast ID", 400, "INVALID_ID");
  }
}

function generateSlugFromTitle(title: string): string {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  if (base) return base;
  return `podcast-${crypto.randomBytes(3).toString("hex")}`;
}

async function ensureUniqueSlug(
  desiredSlug: string,
  excludeId?: mongoose.Types.ObjectId,
): Promise<string> {
  let candidate = desiredSlug;
  let counter = 2;

  while (true) {
    const existing = await Podcast.findOne({
      slug: candidate,
      ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    }).select("_id");

    if (!existing) return candidate;
    candidate = `${desiredSlug}-${counter}`;
    counter += 1;
  }
}

function getMissingPublishFields(podcast: {
  title?: string | undefined;
  podcasterName?: string | undefined;
  youtubeVideoId?: string | undefined;
}): string[] {
  const missing: string[] = [];
  if (!podcast.title?.trim()) missing.push("title");
  if (!podcast.podcasterName?.trim()) missing.push("podcasterName");
  if (!podcast.youtubeVideoId?.trim()) missing.push("youtubeUrl");
  return missing;
}

export async function createPodcast(
  input: CreatePodcastBody,
  createdBy: string,
): Promise<IPodcast> {
  const youtubeVideoId = parseYoutubeUrl(input.youtubeUrl);

  const rawSlug = input.slug?.trim() || generateSlugFromTitle(input.title);
  const slug = await ensureUniqueSlug(rawSlug);

  if (input.status === "published") {
    const missing = getMissingPublishFields({
      title: input.title,
      podcasterName: input.podcasterName,
      youtubeVideoId,
    });
    if (missing.length > 0) {
      throw new AppError(
        "Complete all required fields before publishing",
        422,
        "INCOMPLETE_PODCAST",
        { missingFields: missing },
      );
    }
  }

  const publishedAt =
    input.publishedAt !== undefined && input.publishedAt !== null
      ? new Date(input.publishedAt)
      : input.status === "published"
        ? new Date()
        : undefined;

  const created = await Podcast.create({
    title: input.title,
    slug,
    description: input.description ?? "",
    podcasterName: input.podcasterName,
    ...(input.guestName?.trim() ? { guestName: input.guestName.trim() } : {}),
    youtubeUrl: input.youtubeUrl,
    youtubeVideoId,
    ...(input.thumbnail ? { thumbnail: input.thumbnail } : {}),
    ...(input.durationMinutes ? { durationMinutes: input.durationMinutes } : {}),
    isFeatured: Boolean(input.isFeatured),
    status: input.status,
    ...(publishedAt ? { publishedAt } : {}),
    order: input.order ?? 0,
    createdBy,
  });

  if (created.isFeatured) {
    await Podcast.updateMany(
      {
        isFeatured: true,
        _id: { $ne: created._id },
      },
      { $set: { isFeatured: false } },
    );
  }

  if (created.status === "published") {
    void revalidatePodcast({ slug: created.slug });
  }

  return created;
}

export async function listAdminPodcasts(query: {
  status?: "draft" | "published";
  search?: string;
  page: number;
  limit: number;
}) {
  const filter: Record<string, unknown> = {};
  if (query.status) filter.status = query.status;
  if (query.search) {
    const escaped = query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    filter.$or = [{ title: regex }, { podcasterName: regex }];
  }

  const skip = (query.page - 1) * query.limit;

  const [items, total] = await Promise.all([
    Podcast.find(filter)
      .sort({ order: 1, publishedAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .populate("createdBy", "name"),
    Podcast.countDocuments(filter),
  ]);

  return {
    items: items.map((doc) => ({
      ...doc.toObject(),
      id: doc._id.toString(),
      effectiveThumbnailUrl:
        doc.thumbnail?.url || getYoutubeThumbnailUrl(doc.youtubeVideoId),
    })),
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit) || 1,
    },
  };
}

export async function getAdminPodcastById(id: string) {
  assertValidObjectId(id);
  const podcast = await Podcast.findById(id).populate("createdBy", "name");
  if (!podcast) {
    throw new AppError("Podcast not found", 404, "NOT_FOUND");
  }
  return {
    ...podcast.toObject(),
    id: podcast._id.toString(),
    effectiveThumbnailUrl:
      podcast.thumbnail?.url || getYoutubeThumbnailUrl(podcast.youtubeVideoId),
  };
}

export async function updatePodcast(id: string, input: UpdatePodcastBody) {
  assertValidObjectId(id);

  const podcast = await Podcast.findById(id);
  if (!podcast) {
    throw new AppError("Podcast not found", 404, "NOT_FOUND");
  }

  const wasPublishedOnce =
    podcast.status === "published" || Boolean(podcast.publishedAt);

  if (input.slug !== undefined && input.slug !== podcast.slug) {
    if (wasPublishedOnce) {
      throw new AppError(
        "Slug is locked after a podcast has been published",
        400,
        "SLUG_LOCKED",
      );
    }
    const existingSlug = await Podcast.findOne({
      slug: input.slug,
      _id: { $ne: podcast._id },
    }).select("_id");
    if (existingSlug) {
      throw new AppError(
        "A podcast with this slug already exists",
        409,
        "SLUG_EXISTS",
      );
    }
    podcast.slug = input.slug;
  }

  if (input.title !== undefined) podcast.title = input.title;
  if (input.description !== undefined) podcast.description = input.description;
  if (input.podcasterName !== undefined) podcast.podcasterName = input.podcasterName;

  if (input.guestName !== undefined) {
    podcast.guestName = input.guestName?.trim() || undefined;
  }

  if (input.youtubeUrl !== undefined) {
    podcast.youtubeVideoId = parseYoutubeUrl(input.youtubeUrl);
    podcast.youtubeUrl = input.youtubeUrl;
  }

  if (input.thumbnail !== undefined) {
    podcast.thumbnail = input.thumbnail ?? undefined;
  }

  if (input.durationMinutes !== undefined) {
    podcast.durationMinutes = input.durationMinutes ?? undefined;
  }

  if (input.publishedAt !== undefined) {
    podcast.publishedAt = input.publishedAt ? new Date(input.publishedAt) : undefined;
  }

  if (input.order !== undefined) {
    podcast.order = input.order;
  }

  const featuredChanged =
    input.isFeatured !== undefined && input.isFeatured !== podcast.isFeatured;
  if (input.isFeatured !== undefined) {
    podcast.isFeatured = input.isFeatured;
  }

  await podcast.save();

  if (podcast.isFeatured) {
    await Podcast.updateMany(
      {
        isFeatured: true,
        _id: { $ne: podcast._id },
      },
      { $set: { isFeatured: false } },
    );
  }

  if (podcast.status === "published" || featuredChanged) {
    void revalidatePodcast({ slug: podcast.slug });
  }

  return getAdminPodcastById(id);
}

export async function publishPodcast(id: string) {
  assertValidObjectId(id);

  const podcast = await Podcast.findById(id);
  if (!podcast) {
    throw new AppError("Podcast not found", 404, "NOT_FOUND");
  }

  // Re-validate YouTube URL/ID completeness
  let derivedVideoId = podcast.youtubeVideoId;
  try {
    derivedVideoId = parseYoutubeUrl(podcast.youtubeUrl);
  } catch {
    derivedVideoId = "";
  }

  const missing = getMissingPublishFields({
    title: podcast.title,
    podcasterName: podcast.podcasterName,
    youtubeVideoId: derivedVideoId,
  });

  if (missing.length > 0) {
    throw new AppError(
      "Complete all required fields before publishing",
      422,
      "INCOMPLETE_PODCAST",
      { missingFields: missing },
    );
  }

  podcast.youtubeVideoId = derivedVideoId;
  podcast.status = "published";
  if (!podcast.publishedAt) {
    podcast.publishedAt = new Date();
  }
  await podcast.save();

  void revalidatePodcast({ slug: podcast.slug });

  return getAdminPodcastById(id);
}

export async function unpublishPodcast(id: string) {
  assertValidObjectId(id);

  const podcast = await Podcast.findByIdAndUpdate(
    id,
    { $set: { status: "draft" } },
    { new: true },
  );

  if (!podcast) {
    throw new AppError("Podcast not found", 404, "NOT_FOUND");
  }

  void revalidatePodcast({ slug: podcast.slug });

  return getAdminPodcastById(id);
}

export async function deletePodcast(id: string): Promise<void> {
  assertValidObjectId(id);

  const deleted = await Podcast.findByIdAndDelete(id);
  if (!deleted) {
    throw new AppError("Podcast not found", 404, "NOT_FOUND");
  }

  await deleteCloudinaryImage(deleted.thumbnail?.publicId);

  if (deleted.status === "published") {
    void revalidatePodcast({ slug: deleted.slug });
  }
}
