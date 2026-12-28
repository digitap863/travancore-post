import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface HomeSectionDefault {
  key: string;
  label: string;
  title: string;
  hasTitle: boolean;
  categorySlug: string;
  limit: number;
  order: number;
  component:
    | "LatestNews"
    | "NewsSectionTwoLeft"
    | "NewsSectionTwoRight"
    | "NewsCarousel"
    | "NewsImageGrid"
    | "NewsListGrid";
}

export const DEFAULT_HOME_SECTIONS: readonly HomeSectionDefault[] = [
  {
    key: "top-left-column",
    label: "Two-Column Section — Left",
    title: "",
    hasTitle: false,
    categorySlug: "kerala",
    limit: 8,
    order: 1,
    component: "NewsSectionTwoLeft",
  },
  {
    key: "top-right-column",
    label: "Two-Column Section — Right",
    title: "",
    hasTitle: false,
    categorySlug: "politics",
    limit: 8,
    order: 2,
    component: "NewsSectionTwoRight",
  },
  {
    key: "local-carousel",
    label: "Carousel Section",
    title: "Local News",
    hasTitle: true,
    categorySlug: "local",
    limit: 10,
    order: 3,
    component: "NewsCarousel",
  },
  {
    key: "business-grid",
    label: "Image Grid Section (3 Cards)",
    title: "Business News",
    hasTitle: true,
    categorySlug: "business",
    limit: 6,
    order: 4,
    component: "NewsImageGrid",
  },
  {
    key: "mixed-list-health",
    label: "Bottom List Grid — Slot 1",
    title: "",
    hasTitle: false,
    categorySlug: "health",
    limit: 4,
    order: 5,
    component: "NewsListGrid",
  },
  {
    key: "mixed-list-technology",
    label: "Bottom List Grid — Slot 2",
    title: "",
    hasTitle: false,
    categorySlug: "technology",
    limit: 4,
    order: 6,
    component: "NewsListGrid",
  },
  {
    key: "mixed-list-movies",
    label: "Bottom List Grid — Slot 3",
    title: "",
    hasTitle: false,
    categorySlug: "movies-music",
    limit: 4,
    order: 7,
    component: "NewsListGrid",
  },
  {
    key: "mixed-list-india",
    label: "Bottom List Grid — Slot 4",
    title: "",
    hasTitle: false,
    categorySlug: "india",
    limit: 4,
    order: 8,
    component: "NewsListGrid",
  },
];

export const HOME_SECTION_KEY_SET = new Set(
  DEFAULT_HOME_SECTIONS.map((s) => s.key),
);

export interface IHomeSection extends Document {
  _id: Types.ObjectId;
  key: string;
  title: string;
  categorySlug: string;
  updatedBy?: Types.ObjectId | undefined;
  createdAt: Date;
  updatedAt: Date;
}

const homeSectionSchema = new Schema<IHomeSection>(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    title: {
      type: String,
      default: "",
      trim: true,
      maxlength: 100,
    },
    categorySlug: {
      type: String,
      required: true,
      default: "all",
      trim: true,
      lowercase: true,
      maxlength: 120,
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

export const HomeSection = mongoose.model<IHomeSection>(
  "HomeSection",
  homeSectionSchema,
);

export interface ResolvedHomeSection extends HomeSectionDefault {
  updatedAt: Date | null;
}

export async function getResolvedHomeSections(): Promise<
  ResolvedHomeSection[]
> {
  const savedDocs = await HomeSection.find().lean();
  const savedByKey = new Map(savedDocs.map((doc) => [doc.key, doc]));

  return DEFAULT_HOME_SECTIONS.map((def) => {
    const saved = savedByKey.get(def.key);
    return {
      ...def,
      title: def.hasTitle ? (saved?.title?.trim() || def.title) : "",
      categorySlug: saved?.categorySlug?.trim() || def.categorySlug,
      updatedAt: saved?.updatedAt ?? null,
    };
  });
}
