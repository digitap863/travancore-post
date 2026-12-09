import type { NextFunction, Request, Response } from "express";
import * as clientCategoryService from "../../services/client/category.service.js";

export async function getPublicCategoriesHandler(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const categories = await clientCategoryService.getPublicCategoryTree();
    res.status(200).json({
      success: true,
      data: { categories },
    });
  } catch (err) {
    next(err);
  }
}
