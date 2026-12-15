import nodemailer, { type Transporter } from "nodemailer";
import { env } from "../config/env.js";

export interface ContactEmailPayload {
  id: string;
  name: string;
  email: string;
  mobile: string;
  country: string;
  region: string;
  company: string;
  industry: string;
  message: string;
  source: string;
  consentAt: Date;
  createdAt: Date;
}

export interface ContactMailer {
  verify: () => Promise<boolean>;
  sendContactNotification: (message: ContactEmailPayload) => Promise<void>;
}

const istFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  dateStyle: "medium",
  timeStyle: "short",
});

function createSmtpTransporter(): Transporter | null {
  const host = env.SMTP_HOST?.trim();
  const user = env.SMTP_USER?.trim();
  const pass = env.SMTP_PASS?.trim();
  if (!host || !user || !pass) {
    return null;
  }

  const secure = env.SMTP_SECURE ?? env.SMTP_PORT === 465;

  return nodemailer.createTransport({
    pool: true,
    host,
    port: env.SMTP_PORT,
    secure,
    auth: {
      user,
      pass,
    },
  });
}

const transporter = createSmtpTransporter();

function stripHeaderLineBreaks(value: string): string {
  return value.replace(/[\r\n\u0000-\u001f\u007f]+/g, " ").trim();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getMailFrom(): string {
  const from =
    env.MAIL_FROM?.trim() ||
    env.SMTP_FROM?.trim() ||
    env.SMTP_USER?.trim();
  if (!from) {
    throw new Error("MAIL_FROM or SMTP_USER is not configured");
  }
  return from;
}

function getNotifyRecipients(): string[] {
  const raw = env.CONTACT_NOTIFY_EMAIL?.trim() ?? "";
  return raw
    .split(",")
    .map((addr) => stripHeaderLineBreaks(addr))
    .filter(Boolean);
}

export function sanitizeEmailError(err: unknown): string {
  const raw =
    err instanceof Error
      ? err.message
      : typeof err === "string"
        ? err
        : "Failed to send email";

  let cleaned = stripHeaderLineBreaks(raw);
  const secrets = [env.SMTP_PASS, env.SMTP_USER, env.TURNSTILE_SECRET_KEY];
  for (const secret of secrets) {
    if (secret && secret.length >= 4) {
      cleaned = cleaned.split(secret).join("***");
    }
  }
  return cleaned.slice(0, 300) || "Email delivery failed";
}

export const mailer: ContactMailer = {
  async verify(): Promise<boolean> {
    if (!transporter) {
      console.warn(
        "[Mailer] SMTP is not configured (SMTP_HOST/SMTP_USER/SMTP_PASS missing). Contact notifications will fail until configured.",
      );
      return false;
    }

    try {
      await transporter.verify();
      console.log("[Mailer] SMTP transporter verified and ready.");
      return true;
    } catch (err) {
      console.warn(
        `[Mailer] SMTP verification failed: ${sanitizeEmailError(err)}`,
      );
      return false;
    }
  },

  async sendContactNotification(msg: ContactEmailPayload): Promise<void> {
    if (!transporter) {
      throw new Error("SMTP transporter is not configured");
    }

    const recipients = getNotifyRecipients();
    if (recipients.length === 0) {
      throw new Error("CONTACT_NOTIFY_EMAIL is not configured");
    }

    const from = getMailFrom();
    const safeName = stripHeaderLineBreaks(msg.name);
    const safeCompany = stripHeaderLineBreaks(msg.company);
    const safeSenderEmail = stripHeaderLineBreaks(msg.email);
    const subject = stripHeaderLineBreaks(
      `New contact message: ${safeName} (${safeCompany})`,
    );

    const receivedIst = istFormatter.format(msg.createdAt);
    const consentIst = istFormatter.format(msg.consentAt);
    const adminUrl = `${env.CLIENT_URL.replace(/\/+$/, "")}/admin/messages/${encodeURIComponent(msg.id)}`;

    const rows: [string, string][] = [
      ["Name", msg.name],
      ["Email", msg.email],
      ["Mobile", msg.mobile],
      ["Company", msg.company],
      ["Industry", msg.industry],
      ["Country", msg.country],
      ["Region", msg.region],
      ["Source", msg.source],
      ["Received (IST)", receivedIst],
      ["Consent", `Yes (${consentIst})`],
    ];

    const htmlRows = rows
      .map(
        ([label, val]) => `
        <tr>
          <td style="padding:8px 12px;border:1px solid #e5e7eb;background:#f9fafb;font-weight:600;color:#374151;width:160px;">${escapeHtml(label)}</td>
          <td style="padding:8px 12px;border:1px solid #e5e7eb;color:#111827;">${escapeHtml(val)}</td>
        </tr>`,
      )
      .join("");

    const escapedMessageHtml = escapeHtml(msg.message).replace(/\n/g, "<br />");

    const html = `
      <div style="font-family:Arial,Helvetica,sans-serif;line-height:1.5;color:#111827;max-width:640px;">
        <h2 style="margin:0 0 12px;color:#14306E;">New Contact Message</h2>
        <table style="width:100%;border-collapse:collapse;margin-bottom:16px;font-size:14px;">
          ${htmlRows}
        </table>
        <div style="padding:14px;border:1px solid #e5e7eb;background:#f9fafb;border-radius:6px;margin-bottom:18px;">
          <p style="margin:0 0 6px;font-size:12px;font-weight:700;text-transform:uppercase;color:#6b7280;">Message</p>
          <div style="font-size:14px;color:#111827;">${escapedMessageHtml}</div>
        </div>
        <p style="margin:0;">
          <a href="${escapeHtml(adminUrl)}" style="display:inline-block;padding:10px 18px;background:#14306E;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:600;font-size:14px;">
            View in Admin Panel
          </a>
        </p>
      </div>
    `;

    const textRows = rows
      .map(([label, val]) => `${label}: ${val}`)
      .join("\n");

    const text = [
      "New Contact Message",
      "===================",
      textRows,
      "",
      "Message:",
      msg.message,
      "",
      `View in Admin Panel: ${adminUrl}`,
    ].join("\n");

    await transporter.sendMail({
      from,
      to: recipients,
      replyTo: safeSenderEmail,
      subject,
      text,
      html,
    });
  },
};
