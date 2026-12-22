import type { NextFunction, Request, Response } from "express";
import { Subscriber } from "../../models/Subscriber.js";
import { createSubscriberSchema } from "../../schemas/subscriber.schema.js";
import { AppError } from "../../utils/AppError.js";

export async function createSubscriberHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = createSubscriberSchema.safeParse(req.body);
    if (!parsed.success) {
      const fieldErrors: Record<string, string[]> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!fieldErrors[key]) fieldErrors[key] = [];
        fieldErrors[key].push(issue.message);
      }
      throw new AppError(
        "Please check the highlighted fields.",
        422,
        "VALIDATION_ERROR",
        fieldErrors,
      );
    }

    const { name, phone, email, source } = parsed.data;

    const existing = await Subscriber.exists({ email });
    if (existing) {
      throw new AppError(
        "This email is already subscribed.",
        409,
        "DUPLICATE_SUBSCRIBER",
      );
    }

    await Subscriber.create({
      name: name.replace(/\s+/g, " "),
      phone,
      email,
      source: source || "website",
    });

    res.status(201).json({
      success: true,
      data: {
        message: "Thank you for subscribing!",
      },
    });
  } catch (err) {
    if (
      err &&
      typeof err === "object" &&
      "code" in err &&
      (err as { code?: number }).code === 11000
    ) {
      next(
        new AppError(
          "This email is already subscribed.",
          409,
          "DUPLICATE_SUBSCRIBER",
        ),
      );
      return;
    }
    next(err);
  }
}
