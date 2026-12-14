export type PodcastStatus = "draft" | "published";

export interface PodcastThumbnail {
  url: string;
  publicId: string;
}

export interface Podcast {
  id: string;
  _id?: string;
  title: string;
  slug: string;
  description: string;
  podcasterName: string;
  guestName?: string;
  youtubeUrl: string;
  youtubeVideoId: string;
  thumbnail?: PodcastThumbnail;
  effectiveThumbnailUrl: string;
  durationMinutes?: number;
  isFeatured: boolean;
  status: PodcastStatus;
  publishedAt?: string;
  order: number;
  createdBy?: { _id: string; name: string } | string;
  createdAt: string;
  updatedAt: string;
}

export interface YoutubePreview {
  videoId: string;
  title: string;
  authorName: string;
  thumbnailUrl: string;
}
