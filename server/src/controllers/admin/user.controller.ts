import type { NextFunction, Request, Response } from "express";
import {
  listUsersQuerySchema,
  type CreateUserBody,
  type ResetUserPasswordBody,
  type UpdateUserBody,
} from "../../schemas/adminUser.schema.js";
import * as adminUserService from "../../services/admin/user.service.js";
import { AppError } from "../../utils/AppError.js";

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
    const body = req.body as CreateUserBody;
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

    const body = req.body as UpdateUserBody;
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

export async function resetUserPasswordHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = req.body as ResetUserPasswordBody;
    await adminUserService.resetUserPassword(String(req.params.id), body.password);
    res.status(200).json({
      success: true,
      data: { message: "Password reset and active sessions revoked" },
    });
  } catch (err) {
    next(err);
  }
}
