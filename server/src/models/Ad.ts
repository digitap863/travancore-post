import mongoose, { Schema, type Document, type Types } from "mongoose";

export type AdStatus = "draft" | "active" | "paused" | "ended";
export type AdLanguage = "en" | "ml";

export interface IAdCreative {
  url: string;
  publicId: string;
  alt: string;
  width: number;
  height: number;
}

export interface IAdTargeting {
  layouts: string[];
  categories: Types.ObjectId[];
  languages: AdLanguage[];
}

export interface IAd extends Document {
  _id: Types.ObjectId;
  advertiserName: string;
  title: string;
  creative: IAdCreative;
  mobileCreative?: IAdCreative | undefined;
  targetUrl: string;
  slots: string[];
  targeting: IAdTargeting;
  startDate: Date;
  endDate: Date;
  status: AdStatus;
  weight: number;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const adCreativeSchema = new Schema<IAdCreative>(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, required: true, trim: true },
    alt: { type: String, required: true, trim: true },
    width: { type: Number, required: true },
    height: { type: Number, required: true },
  },
  { _id: false },
);

const adTargetingSchema = new Schema<IAdTargeting>(
  {
    layouts: { type: [String], default: [] },
    categories: {
      type: [{ type: Schema.Types.ObjectId, ref: "Category" }],
      default: [],
    },
    languages: {
      type: [{ type: String, enum: ["en", "ml"] }],
      default: [],
    },
  },
  { _id: false },
);

const adSchema = new Schema<IAd>(
  {
    advertiserName: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    creative: {
      type: adCreativeSchema,
      required: true,
    },
    mobileCreative: {
      type: adCreativeSchema,
    },
    targetUrl: {
      type: String,
      required: true,
      trim: true,
    },
    slots: {
      type: [String],
      required: true,
      validate: {
        validator: (arr: string[]) => Array.isArray(arr) && arr.length > 0,
        message: "At least one slot is required",
      },
    },
    targeting: {
      type: adTargetingSchema,
      default: () => ({ layouts: [], categories: [], languages: [] }),
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ["draft", "active", "paused", "ended"],
      default: "draft",
      required: true,
    },
    weight: {
      type: Number,
      min: 1,
      max: 10,
      default: 1,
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

adSchema.index({ status: 1, startDate: 1, endDate: 1 });
adSchema.index({ slots: 1 });

export const Ad = mongoose.model<IAd>("Ad", adSchema);
