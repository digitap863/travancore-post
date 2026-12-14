import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface ITag extends Document {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const tagSchema = new Schema<ITag>(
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
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

tagSchema.index({ name: 1 });
tagSchema.index({ isActive: 1, name: 1 });

export const Tag = mongoose.model<ITag>("Tag", tagSchema);
