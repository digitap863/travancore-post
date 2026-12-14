import mongoose, { Schema, type Document, type Types } from "mongoose";

export type PodcastStatus = "draft" | "published";

export interface IPodcastThumbnail {
  url: string;
  publicId: string;
}

export interface IPodcast extends Document {
  _id: Types.ObjectId;
  title: string;
  slug: string;
  description: string;
  podcasterName: string;
  guestName?: string | undefined;
  youtubeUrl: string;
  youtubeVideoId: string;
  thumbnail?: IPodcastThumbnail | undefined;
  durationMinutes?: number | undefined;
  isFeatured: boolean;
  status: PodcastStatus;
  publishedAt?: Date | undefined;
  order: number;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const podcastThumbnailSchema = new Schema<IPodcastThumbnail>(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const podcastSchema = new Schema<IPodcast>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 2000,
    },
    podcasterName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    guestName: {
      type: String,
      trim: true,
      maxlength: 120,
    },
    youtubeUrl: {
      type: String,
      required: true,
      trim: true,
    },
    youtubeVideoId: {
      type: String,
      required: true,
      trim: true,
    },
    thumbnail: {
      type: podcastThumbnailSchema,
    },
    durationMinutes: {
      type: Number,
      min: 1,
      max: 600,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
      required: true,
    },
    publishedAt: {
      type: Date,
    },
    order: {
      type: Number,
      default: 0,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

podcastSchema.index({ status: 1, publishedAt: -1 });
podcastSchema.index({ isFeatured: 1 });

export const Podcast = mongoose.model<IPodcast>("Podcast", podcastSchema);
