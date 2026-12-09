import type { NextFunction, Request, Response } from "express";
import {
  listSubcategoriesQuerySchema,
  type CreateSubcategoryBody,
  type ReorderSubcategoriesBody,
  type UpdateSubcategoryBody,
} from "../../schemas/subcategory.schema.js";
import * as adminSubcategoryService from "../../services/admin/subcategory.service.js";

export async function listSubcategoriesHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = listSubcategoriesQuerySchema.parse(req.query);
    const result = await adminSubcategoryService.listSubcategories({
      page: parsed.page,
      limit: parsed.limit,
      ...(parsed.category ? { category: parsed.category } : {}),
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

export async function getSubcategoryHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const subcategory = await adminSubcategoryService.getSubcategoryById(
      String(req.params.id),
    );
    res.status(200).json({
      success: true,
      data: { subcategory },
    });
  } catch (err) {
    next(err);
  }
}

export async function createSubcategoryHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = req.body as CreateSubcategoryBody;
    const subcategory = await adminSubcategoryService.createSubcategory(body);

    res.status(201).json({
      success: true,
      data: { subcategory },
    });
  } catch (err) {
    next(err);
  }
}

export async function updateSubcategoryHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = req.body as UpdateSubcategoryBody;
    const subcategory = await adminSubcategoryService.updateSubcategory(
      String(req.params.id),
      body,
    );

    res.status(200).json({
      success: true,
      data: { subcategory },
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteSubcategoryHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await adminSubcategoryService.deleteSubcategory(String(req.params.id));
    res.status(200).json({
      success: true,
      data: { message: "Subcategory deleted successfully" },
    });
  } catch (err) {
    next(err);
  }
}

export async function reorderSubcategoriesHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { category, items } = req.body as ReorderSubcategoriesBody;
    const subcategories = await adminSubcategoryService.reorderSubcategories(
      category,
      items,
    );

    res.status(200).json({
      success: true,
      data: { subcategories },
    });
  } catch (err) {
    next(err);
  }
}
