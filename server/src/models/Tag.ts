import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface ITagName {
  en: string;
  ml?: string | undefined;
}

export interface ITag extends Document {
  _id: Types.ObjectId;
  name: ITagName;
  slug: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const tagNameSchema = new Schema<ITagName>(
  {
    en: { type: String, required: true, trim: true },
    ml: { type: String, trim: true },
  },
  { _id: false },
);

const tagSchema = new Schema<ITag>(
  {
    name: {
      type: tagNameSchema,
      required: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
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

tagSchema.index({ "name.en": 1 });
tagSchema.index({ "name.ml": 1 });
tagSchema.index({ isActive: 1, "name.en": 1 });

export const Tag = mongoose.model<ITag>("Tag", tagSchema);
