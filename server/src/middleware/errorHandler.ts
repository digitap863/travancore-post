import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { AppError } from "../utils/AppError.js";
import { env } from "../config/env.js";

/**
 * Handles requests to undefined routes with a consistent 404 JSON response.
 */
export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    error: {
      code: "NOT_FOUND",
      message: `Route ${req.method} ${req.originalUrl} not found`,
    },
  });
}

/**
 * Global Express error-handling middleware.
 */
export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof ZodError) {
    const details = err.flatten().fieldErrors;
    if (env.NODE_ENV !== "test") {
      console.error(
        `[ERROR] ${req.method} ${req.originalUrl} -> 400 VALIDATION_ERROR`,
        details,
      );
    }
    res.status(400).json({
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Validation failed",
        details,
      },
    });
    return;
  }

  if (err instanceof AppError) {
    if (env.NODE_ENV !== "test") {
      console.error(
        `[ERROR] ${req.method} ${req.originalUrl} -> ${err.statusCode} ${err.code}: ${err.message}`,
      );
    }
    res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        ...(err.details !== undefined ? { details: err.details } : {}),
      },
    });
    return;
  }

  const message =
    env.NODE_ENV === "production"
      ? "Internal server error"
      : err instanceof Error
        ? err.message
        : "Internal server error";

  if (env.NODE_ENV !== "test") {
    console.error(`[ERROR] ${req.method} ${req.originalUrl} -> 500 INTERNAL_ERROR`, err);
  }

  res.status(500).json({
    success: false,
    error: {
      code: "INTERNAL_ERROR",
      message,
    },
  });
}
