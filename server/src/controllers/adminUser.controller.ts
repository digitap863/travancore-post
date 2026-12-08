import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import * as adminUserService from "../services/adminUser.service.js";
import { AppError } from "../utils/AppError.js";

export const createUserSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Valid email is required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["admin", "editor"]).default("editor"),
});

export const updateUserSchema = z.object({
  name: z.string().trim().min(1, "Name cannot be empty").max(100).optional(),
  email: z.string().trim().email("Valid email is required").optional(),
  password: z.string().min(8, "Password must be at least 8 characters").optional(),
  role: z.enum(["admin", "editor"]).optional(),
  isActive: z.boolean().optional(),
});

const listUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  role: z.enum(["admin", "editor"]).optional(),
  isActive: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
  search: z.string().trim().min(1).optional(),
});

export async function listUsersHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = listUsersQuerySchema.parse(req.query);
    const result = await adminUserService.listUsers({
      page: parsed.page,
      limit: parsed.limit,
      ...(parsed.role ? { role: parsed.role } : {}),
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

export async function getUserHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = await adminUserService.getUserById(String(req.params.id));
    res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (err) {
    next(err);
  }
}

export async function createUserHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = req.body as z.infer<typeof createUserSchema>;
    const user = await adminUserService.createUser(body);

    res.status(201).json({
      success: true,
      data: { user },
    });
  } catch (err) {
    next(err);
  }
}

export async function updateUserHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401, "UNAUTHORIZED");
    }

    const body = req.body as z.infer<typeof updateUserSchema>;
    const user = await adminUserService.updateUser(
      String(req.params.id),
      body,
      req.user.id,
    );

    res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteUserHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401, "UNAUTHORIZED");
    }

    await adminUserService.deleteUser(String(req.params.id), req.user.id);
    res.status(200).json({
      success: true,
      data: { message: "User deleted successfully" },
    });
  } catch (err) {
    next(err);
  }
}
