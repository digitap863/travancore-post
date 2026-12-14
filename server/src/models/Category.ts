import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface ICategory extends Document {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  subcategories: Types.ObjectId[];
  layout: string;
  showInMenu: boolean;
  order: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const categorySchema = new Schema<ICategory>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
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
