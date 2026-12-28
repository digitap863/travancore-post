import mongoose, { Schema, type Document, type Types } from "mongoose";

export const DEFAULT_LIVE_TV_URL = "https://www.youtube.com/@travancoreportnews24";

export interface ILiveTvThumbnail {
  url: string;
  publicId: string;
  alt: string;
}

export interface ILiveTv extends Document {
  _id: Types.ObjectId;
  url: string;
  youtubeVideoId?: string | undefined;
  title?: string | undefined;
  thumbnail?: ILiveTvThumbnail | undefined;
  scheduledAt?: Date | undefined;
  updatedBy?: Types.ObjectId | undefined;
  createdAt: Date;
  updatedAt: Date;
}

const liveTvThumbnailSchema = new Schema<ILiveTvThumbnail>(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, required: true, trim: true },
    alt: { type: String, default: "", trim: true, maxlength: 200 },
  },
  { _id: false },
);

const liveTvSchema = new Schema<ILiveTv>(
  {
    url: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    youtubeVideoId: {
      type: String,
      trim: true,
    },
    title: {
      type: String,
      trim: true,
      maxlength: 160,
    },
    thumbnail: {
      type: liveTvThumbnailSchema,
    },
    scheduledAt: {
      type: Date,
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

liveTvSchema.index({ scheduledAt: 1, updatedAt: -1 });

export const LiveTv = mongoose.model<ILiveTv>("LiveTv", liveTvSchema);

export interface SerializedLiveTvItem {
  id: string;
  url: string;
  youtubeVideoId: string | null;
  title: string;
  thumbnail: ILiveTvThumbnail | null;
  scheduledAt: string | null;
  status: "live" | "scheduled";
  updatedAt: string;
}

export function serializeLiveTv(
  doc: Pick<
    ILiveTv,
    | "_id"
    | "url"
    | "youtubeVideoId"
    | "title"
    | "thumbnail"
    | "scheduledAt"
    | "updatedAt"
  >,
  now = new Date(),
): SerializedLiveTvItem {
  const scheduledDate = doc.scheduledAt ? new Date(doc.scheduledAt) : null;
  const isScheduledFuture =
    scheduledDate !== null &&
    !Number.isNaN(scheduledDate.getTime()) &&
    scheduledDate.getTime() > now.getTime();

  return {
    id: doc._id.toString(),
    url: doc.url,
    youtubeVideoId: doc.youtubeVideoId ?? null,
    title: doc.title ?? "",
    thumbnail: doc.thumbnail ?? null,
    scheduledAt:
      scheduledDate && !Number.isNaN(scheduledDate.getTime())
        ? scheduledDate.toISOString()
        : null,
    status: isScheduledFuture ? "scheduled" : "live",
    updatedAt: new Date(doc.updatedAt).toISOString(),
  };
}

export async function getLiveTvState(now = new Date()) {
  const docs = await LiveTv.find().sort({ updatedAt: -1 }).lean();
  const serialized = docs.map((doc) => serializeLiveTv(doc, now));

  const liveCandidates = serialized
    .filter((item) => item.status === "live")
    .sort((a, b) => {
      const aTime = a.scheduledAt
        ? new Date(a.scheduledAt).getTime()
        : new Date(a.updatedAt).getTime();
      const bTime = b.scheduledAt
        ? new Date(b.scheduledAt).getTime()
        : new Date(b.updatedAt).getTime();
      return bTime - aTime;
    });

  const upcoming = serialized
    .filter((item) => item.status === "scheduled")
    .sort((a, b) => {
      const aTime = a.scheduledAt ? new Date(a.scheduledAt).getTime() : 0;
      const bTime = b.scheduledAt ? new Date(b.scheduledAt).getTime() : 0;
      return aTime - bTime;
    });

  const live = liveCandidates[0] ?? null;

  return {
    url: live?.url || DEFAULT_LIVE_TV_URL,
    defaultUrl: DEFAULT_LIVE_TV_URL,
    isDefault: !live,
    status: live ? "live" : upcoming.length > 0 ? "scheduled" : "default",
    live,
    upcoming,
    items: [...liveCandidates, ...upcoming],
  };
}
