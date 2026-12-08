import { Resend } from "resend";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

const resendClient = env.RESEND_API_KEY ? new Resend(env.RESEND_API_KEY) : null;
const DEFAULT_FROM = "Travancore Post <onboarding@resend.dev>";

/**
 * Sends a password reset OTP email via Resend (or logs to console in non-production if unconfigured).
 */
export async function sendPasswordResetOtpEmail(
  to: string,
  name: string,
  otp: string,
): Promise<void> {
  if (!resendClient) {
    if (env.NODE_ENV === "production") {
      throw new AppError("Email service is not configured", 500, "EMAIL_NOT_CONFIGURED");
    }
    console.log(`[DEV EMAIL] Password reset OTP for ${to}: ${otp} (valid for 10 minutes)`);
    return;
  }

  const from = env.NEWSLETTER_FROM?.trim() || DEFAULT_FROM;

  const { error } = await resendClient.emails.send({
    from,
    to,
    subject: "Travancore Post - Password Reset OTP",
    html: `
      <div style="font-family: sans-serif; line-height: 1.6; color: #111;">
        <h2>Password Reset Request</h2>
        <p>Hello ${name},</p>
        <p>Use the following 6-digit OTP to reset your password:</p>
        <p style="font-size: 24px; font-weight: bold; letter-spacing: 4px;">${otp}</p>
        <p>This code expires in 10 minutes. If you did not request this, you can ignore this email.</p>
      </div>
    `,
  });

  if (error) {
    console.error("Failed to send password reset email via Resend:", error);
    throw new AppError("Failed to send OTP email", 502, "EMAIL_SEND_FAILED");
  }
}
