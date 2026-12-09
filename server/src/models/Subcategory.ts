import mongoose, { Schema, type Document, type Types } from "mongoose";
import type { IBilingualText } from "./Category.js";

export interface ISubcategory extends Document {
  _id: Types.ObjectId;
  name: IBilingualText;
  slug: string;
  category: Types.ObjectId;
  isQuickLink: boolean;
  order: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const bilingualTextSchema = new Schema<IBilingualText>(
  {
    en: { type: String, required: true, trim: true },
    ml: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const subcategorySchema = new Schema<ISubcategory>(
  {
    name: {
      type: bilingualTextSchema,
      required: true,
    },
    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    isQuickLink: {
      type: Boolean,
      default: false,
    },
    order: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

subcategorySchema.index({ category: 1, slug: 1 }, { unique: true });
subcategorySchema.index({ category: 1, isActive: 1, order: 1 });

export const Subcategory = mongoose.model<ISubcategory>(
  "Subcategory",
  subcategorySchema,
);
