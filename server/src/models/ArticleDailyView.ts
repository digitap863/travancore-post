import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface IArticleDailyView extends Document {
  _id: Types.ObjectId;
  articleId: Types.ObjectId;
  date: string;
  views: number;
  createdAt: Date;
  updatedAt: Date;
}

const articleDailyViewSchema = new Schema<IArticleDailyView>(
  {
    articleId: {
      type: Schema.Types.ObjectId,
      ref: "Article",
      required: true,
    },
    date: {
      type: String,
      required: true,
      trim: true,
    },
    views: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  },
);

articleDailyViewSchema.index({ articleId: 1, date: 1 }, { unique: true });
articleDailyViewSchema.index({ date: 1 });

export const ArticleDailyView = mongoose.model<IArticleDailyView>(
  "ArticleDailyView",
  articleDailyViewSchema,
);
