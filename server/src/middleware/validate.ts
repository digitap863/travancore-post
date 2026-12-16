import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";
import { AppError } from "../utils/AppError.js";

function hasOperatorKey(value: unknown): boolean {
  if (Array.isArray(value)) {
    return value.some(hasOperatorKey);
  }
  if (value !== null && typeof value === "object") {
    for (const [key, val] of Object.entries(value)) {
      if (key.startsWith("$") || key.includes(".")) {
        return true;
      }
      if (hasOperatorKey(val)) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Validates request body against a Zod schema and rejects MongoDB operator keys.
 */
export function validateBody<T>(
  schema: ZodType<T>,
  options?: { keywordErrorStatus?: number },
) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (hasOperatorKey(req.body)) {
      next(new AppError("Invalid input keys", 400, "INVALID_INPUT"));
      return;
    }

    const result = schema.safeParse(req.body);
    if (!result.success) {
      if (options?.keywordErrorStatus) {
        const details = result.error.flatten().fieldErrors as Record<
          string,
          string[] | undefined
        >;
        const keywordMsg = details.keywords?.[0];
        if (keywordMsg) {
          next(
            new AppError(
              keywordMsg,
              options.keywordErrorStatus,
              "VALIDATION_ERROR",
              details,
            ),
          );
          return;
        }
      }
      next(result.error);
      return;
    }

    req.body = result.data;
    next();
  };
}
