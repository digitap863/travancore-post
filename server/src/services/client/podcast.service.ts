import { Podcast, type IPodcast } from "../../models/Podcast.js";
import { AppError } from "../../utils/AppError.js";
import { getYoutubeThumbnailUrl } from "../../utils/youtube.js";

export interface PublicPodcastDTO {
  id: string;
  slug: string;
  title: string;
  description?: string;
  podcasterName: string;
  guestName?: string;
  youtubeVideoId: string;
  thumbnailUrl: string;
  durationMinutes?: number;
  publishedAt: Date;
}

function toPublicPodcastDTO(
  doc: IPodcast,
  includeDescription: boolean,
): PublicPodcastDTO {
  return {
    id: doc._id.toString(),
    slug: doc.slug,
    title: doc.title,
    ...(includeDescription ? { description: doc.description } : {}),
    podcasterName: doc.podcasterName,
    ...(doc.guestName ? { guestName: doc.guestName } : {}),
    youtubeVideoId: doc.youtubeVideoId,
    thumbnailUrl: doc.thumbnail?.url || getYoutubeThumbnailUrl(doc.youtubeVideoId),
    ...(doc.durationMinutes ? { durationMinutes: doc.durationMinutes } : {}),
    publishedAt: doc.publishedAt ?? doc.createdAt,
  };
}

export async function listPublicPodcasts(query: {
  page: number;
  limit: number;
}) {
  const now = new Date();
  const filter = {
    status: "published" as const,
    publishedAt: { $lte: now },
  };

  const skip = (query.page - 1) * query.limit;

  const [docs, total] = await Promise.all([
    Podcast.find(filter)
      .sort({ publishedAt: -1 })
      .skip(skip)
      .limit(query.limit),
    Podcast.countDocuments(filter),
  ]);

  return {
    items: docs.map((d) => toPublicPodcastDTO(d, false)),
    total,
    page: query.page,
    limit: query.limit,
  };
}

export async function getHomePodcasts() {
  const now = new Date();
  const baseFilter = {
    status: "published" as const,
    publishedAt: { $lte: now },
  };

  let featuredDoc = await Podcast.findOne({
    ...baseFilter,
    isFeatured: true,
  }).sort({ publishedAt: -1 });

  if (!featuredDoc) {
    featuredDoc = await Podcast.findOne(baseFilter).sort({ publishedAt: -1 });
  }

  if (!featuredDoc) {
    return {
      featured: null,
      items: [],
    };
  }

  const nextDocs = await Podcast.find({
    ...baseFilter,
    _id: { $ne: featuredDoc._id },
  })
    .sort({ publishedAt: -1 })
    .limit(4);

  return {
    featured: toPublicPodcastDTO(featuredDoc, false),
    items: nextDocs.map((d) => toPublicPodcastDTO(d, false)),
  };
}

export async function getPublicPodcastBySlug(slug: string) {
  const now = new Date();
  const doc = await Podcast.findOne({
    slug: slug.trim().toLowerCase(),
    status: "published",
    publishedAt: { $lte: now },
  });

  if (!doc) {
    throw new AppError("Podcast not found", 404, "NOT_FOUND");
  }

  return toPublicPodcastDTO(doc, true);
}
