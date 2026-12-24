import mongoose, { Schema, type Document, type Types } from "mongoose";

export const DEFAULT_LIVE_TV_URL = "https://www.youtube.com/@travancoreportnews24";

export interface ILiveTv extends Document {
  _id: Types.ObjectId;
  url: string;
  updatedBy?: Types.ObjectId | undefined;
  createdAt: Date;
  updatedAt: Date;
}

const liveTvSchema = new Schema<ILiveTv>(
  {
    url: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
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

export const LiveTv = mongoose.model<ILiveTv>("LiveTv", liveTvSchema);
