import mongoose, { Schema, type Document, type Types } from "mongoose";
import { AD_FORMAT_KEYS, type AdFormatKey } from "../constants/adFormats.js";

export interface ISlot extends Document {
  _id: Types.ObjectId;
  key: string;
  name: string;
  description: string;
  layout: string;
  format: AdFormatKey;
  isActive: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const slotSchema = new Schema<ISlot>(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
    },
    layout: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    format: {
      type: String,
      enum: AD_FORMAT_KEYS,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
);

slotSchema.index({ layout: 1, order: 1 });
slotSchema.index({ isActive: 1 });

export const Slot = mongoose.model<ISlot>("Slot", slotSchema);
