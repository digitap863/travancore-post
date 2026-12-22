import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface ISubscriber extends Document {
  _id: Types.ObjectId;
  name: string;
  phone: string;
  email: string;
  source: string;
  createdAt: Date;
  updatedAt: Date;
}

const subscriberSchema = new Schema<ISubscriber>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
      maxlength: 254,
    },
    source: {
      type: String,
      default: "website",
      trim: true,
      maxlength: 40,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

subscriberSchema.index({ createdAt: -1 });

export const Subscriber = mongoose.model<ISubscriber>(
  "Subscriber",
  subscriberSchema,
);
