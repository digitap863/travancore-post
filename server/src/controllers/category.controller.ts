import type { NextFunction, Request, Response } from "express";
import {
  listCategoriesQuerySchema,
  type CreateCategoryBody,
  type ReorderCategoriesBody,
  type UpdateCategoryBody,
} from "../schemas/category.schema.js";
import * as categoryService from "../services/category.service.js";

export async function getPublicCategoriesHandler(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const categories = await categoryService.getPublicCategoryTree();
    res.status(200).json({
      success: true,
      data: { categories },
    });
  } catch (err) {
    next(err);
  }
}

export async function listAdminCategoriesHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = listCategoriesQuerySchema.parse(req.query);
    const result = await categoryService.listCategories({
      page: parsed.page,
      limit: parsed.limit,
      ...(parsed.isActive !== undefined ? { isActive: parsed.isActive } : {}),
      ...(parsed.search ? { search: parsed.search } : {}),
    });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

export async function getAdminCategoryHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const category = await categoryService.getCategoryById(String(req.params.id));
    res.status(200).json({
      success: true,
      data: { category },
    });
  } catch (err) {
    next(err);
  }
}

export async function createCategoryHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = req.body as CreateCategoryBody;
    const category = await categoryService.createCategory(body);

    res.status(201).json({
      success: true,
      data: { category },
    });
  } catch (err) {
    next(err);
  }
}

export async function updateCategoryHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = req.body as UpdateCategoryBody;
    const category = await categoryService.updateCategory(
      String(req.params.id),
      body,
    );

    res.status(200).json({
      success: true,
      data: { category },
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteCategoryHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await categoryService.deleteCategory(String(req.params.id));
    res.status(200).json({
      success: true,
      data: { message: "Category deleted successfully" },
    });
  } catch (err) {
    next(err);
  }
}

export async function reorderCategoriesHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { items } = req.body as ReorderCategoriesBody;
    const categories = await categoryService.reorderCategories(items);

    res.status(200).json({
      success: true,
      data: { categories },
    });
  } catch (err) {
    next(err);
  }
}
