import type { CookieOptions, NextFunction, Request, Response } from "express";
import { z } from "zod";
import { env } from "../config/env.js";
import * as authService from "../services/auth.service.js";
import { AppError } from "../utils/AppError.js";
import { REFRESH_TOKEN_TTL_MS } from "../utils/jwt.js";

const REFRESH_COOKIE_NAME = "refreshToken";

const refreshCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/api/v1/auth",
  maxAge: REFRESH_TOKEN_TTL_MS,
};

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email is required"),
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Valid email is required"),
});

export const resetPasswordSchema = z.object({
  email: z.string().trim().email("Valid email is required"),
  otp: z.string().trim().regex(/^\d{6}$/, "OTP must be a 6-digit code"),
  newPassword: z.string().min(8, "Password must be at least 8 characters"),
});

export async function loginHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { email, password } = req.body as z.infer<typeof loginSchema>;
    const userAgent = req.get("user-agent");

    const result = await authService.login(email, password, userAgent);

    res.cookie(REFRESH_COOKIE_NAME, result.refreshToken, refreshCookieOptions);
    res.status(200).json({
      success: true,
      data: {
        accessToken: result.accessToken,
        user: result.user,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function refreshHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const token = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
    if (!token) {
      throw new AppError("Refresh token is missing", 401, "MISSING_REFRESH_TOKEN");
    }

    const userAgent = req.get("user-agent");
    const result = await authService.refresh(token, userAgent);

    res.cookie(REFRESH_COOKIE_NAME, result.refreshToken, refreshCookieOptions);
    res.status(200).json({
      success: true,
      data: {
        accessToken: result.accessToken,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function logoutHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const token = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
    await authService.logout(token);

    res.clearCookie(REFRESH_COOKIE_NAME, {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/api/v1/auth",
    });

    res.status(200).json({
      success: true,
      data: {
        message: "Logged out successfully",
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function meHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401, "UNAUTHORIZED");
    }

    const user = await authService.getMe(req.user.id);
    res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (err) {
    next(err);
  }
}

export async function forgotPasswordHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { email } = req.body as z.infer<typeof forgotPasswordSchema>;
    await authService.forgotPassword(email);

    res.status(200).json({
      success: true,
      data: {
        message: "If an account with that email exists, an OTP has been sent.",
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function resetPasswordHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { email, otp, newPassword } = req.body as z.infer<typeof resetPasswordSchema>;
    await authService.resetPassword(email, otp, newPassword);

    res.status(200).json({
      success: true,
      data: {
        message: "Password has been reset successfully. Please log in again.",
      },
    });
  } catch (err) {
    next(err);
  }
}
