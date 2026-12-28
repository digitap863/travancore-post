import type { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import { Category } from "../../models/Category.js";
import {
  DEFAULT_HOME_SECTIONS,
  HomeSection,
  getResolvedHomeSections,
} from "../../models/HomeSection.js";
import { updateHomeSectionsSchema } from "../../schemas/homeSection.schema.js";
import { AppError } from "../../utils/AppError.js";

export async function getAdminHomeSectionsHandler(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const [sections, categories] = await Promise.all([
      getResolvedHomeSections(),
      Category.find({ isActive: true })
        .sort({ order: 1, name: 1 })
        .select("name slug")
        .lean(),
    ]);

    res.status(200).json({
      success: true,
      data: {
        sections,
        categories: categories.map((c) => ({
          id: c._id.toString(),
          name: c.name,
          slug: c.slug,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function updateAdminHomeSectionsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = updateHomeSectionsSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message || "Invalid homepage section settings",
        422,
        "VALIDATION_ERROR",
      );
    }

    const activeCategories = await Category.find({ isActive: true })
      .select("slug")
      .lean();
    const validSlugs = new Set(activeCategories.map((c) => c.slug));

    for (const item of parsed.data.sections) {
      if (item.categorySlug !== "all" && !validSlugs.has(item.categorySlug)) {
        throw new AppError(
          `Category "${item.categorySlug}" does not exist or is inactive.`,
          400,
          "INVALID_CATEGORY",
        );
      }
    }

    const defaultByKey = new Map(DEFAULT_HOME_SECTIONS.map((d) => [d.key, d]));
    const updatedBy =
      req.user?.id && mongoose.isValidObjectId(req.user.id)
        ? new mongoose.Types.ObjectId(req.user.id)
        : undefined;

    await Promise.all(
      parsed.data.sections.map((item) => {
        const def = defaultByKey.get(item.key);
        const safeTitle = def?.hasTitle
          ? item.title.trim() || def.title
          : "";

        return HomeSection.findOneAndUpdate(
          { key: item.key },
          {
            $set: {
              title: safeTitle,
              categorySlug: item.categorySlug,
              ...(updatedBy ? { updatedBy } : {}),
            },
          },
          { upsert: true, new: true },
        );
      }),
    );

    const sections = await getResolvedHomeSections();
    res.status(200).json({
      success: true,
      data: { sections },
    });
  } catch (err) {
    next(err);
  }
}
