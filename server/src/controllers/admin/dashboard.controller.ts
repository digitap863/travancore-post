import type { NextFunction, Request, Response } from "express";
import { getDashboardStats } from "../../services/admin/dashboard.service.js";
import { AppError } from "../../utils/AppError.js";

export async function getDashboardStatsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401, "UNAUTHORIZED");
    }

    const stats = await getDashboardStats(req.user);
    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (err) {
    next(err);
  }
}
