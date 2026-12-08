import nodemailer from "nodemailer";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

const transporter =
  env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS
    ? nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        secure: env.SMTP_PORT === 465,
        auth: {
          user: env.SMTP_USER,
          pass: env.SMTP_PASS,
        },
      })
    : null;

/**
 * Sends a password reset link email via Nodemailer (or logs to console in non-production if SMTP is unconfigured).
 */
export async function sendPasswordResetLinkEmail(
  to: string,
  name: string,
  resetUrl: string,
): Promise<void> {
  if (!transporter) {
    if (env.NODE_ENV === "production") {
      throw new AppError("Email service is not configured", 500, "EMAIL_NOT_CONFIGURED");
    }
    console.log(`[DEV EMAIL] Password reset link for ${to}: ${resetUrl} (valid for 15 minutes)`);
    return;
  }

  const from =
    env.SMTP_FROM?.trim() ||
    env.NEWSLETTER_FROM?.trim() ||
    env.SMTP_USER;

  try {
    await transporter.sendMail({
      from,
      to,
      subject: "Travancore Post - Reset Your Password",
      html: `
        <div style="font-family: sans-serif; line-height: 1.6; color: #111;">
          <h2>Password Reset Request</h2>
          <p>Hello ${name},</p>
          <p>Click the button below to set a new password:</p>
          <p style="margin: 24px 0;">
            <a
              href="${resetUrl}"
              style="display: inline-block; padding: 12px 24px; background-color: #14306E; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 600;"
            >
              Reset Password
            </a>
          </p>
          <p>Or copy and paste this link into your browser:</p>
          <p style="word-break: break-all; color: #14306E;">${resetUrl}</p>
          <p>This link expires in 15 minutes. If you did not request this, you can ignore this email.</p>
        </div>
      `,
    });
  } catch (error) {
    console.error("Failed to send password reset email via Nodemailer:", error);
    throw new AppError("Failed to send password reset email", 502, "EMAIL_SEND_FAILED");
  }
}
