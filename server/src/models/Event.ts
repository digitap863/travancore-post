import mongoose, { Schema, type Document, type Types } from "mongoose";

export type EventStatus = "draft" | "published";

export interface IEventCoverImage {
  url: string;
  publicId: string;
  alt: string;
}

export interface IEvent extends Document {
  _id: Types.ObjectId;
  title: string;
  slug: string;
  coverImage?: IEventCoverImage | undefined;
  eventDate: Date;
  endDate?: Date | undefined;
  dateLabel?: string | undefined;
  description?: string | undefined;
  linkUrl?: string | undefined;
  status: EventStatus;
  publishedAt?: Date | undefined;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const eventCoverImageSchema = new Schema<IEventCoverImage>(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, required: true, trim: true },
    alt: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const eventSchema = new Schema<IEvent>(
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
    coverImage: {
      type: eventCoverImageSchema,
    },
    eventDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
    },
    dateLabel: {
      type: String,
      trim: true,
      maxlength: 60,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 5000,
    },
    linkUrl: {
      type: String,
      trim: true,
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

eventSchema.index({ status: 1, eventDate: -1 });

export const Event = mongoose.model<IEvent>("Event", eventSchema);
