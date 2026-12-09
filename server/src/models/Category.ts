import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface IBilingualText {
  en: string;
  ml: string;
}

export interface ICategory extends Document {
  _id: Types.ObjectId;
  name: IBilingualText;
  slug: string;
  subcategories: Types.ObjectId[];
  layout: string;
  showInMenu: boolean;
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

const categorySchema = new Schema<ICategory>(
  {
    name: {
      type: bilingualTextSchema,
      required: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    subcategories: {
      type: [{ type: Schema.Types.ObjectId, ref: "Subcategory" }],
      default: [],
    },
    layout: {
      type: String,
      default: "category-default",
      lowercase: true,
      trim: true,
    },
    showInMenu: {
      type: Boolean,
      default: true,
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

categorySchema.index({ isActive: 1, order: 1 });

export const Category = mongoose.model<ICategory>("Category", categorySchema);
