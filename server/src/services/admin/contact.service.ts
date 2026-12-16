import mongoose, { Types } from "mongoose";
import {
  ContactMessage,
  type ContactEmailStatus,
  type ContactMessageStatus,
  type IContactMessage,
} from "../../models/ContactMessage.js";
import type {
  BulkAdminContactMessagesBody,
  UpdateAdminContactMessageBody,
} from "../../schemas/contact.schema.js";
import { AppError } from "../../utils/AppError.js";
import { mailer, sanitizeEmailError } from "../mailer.js";

const istCsvFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  dateStyle: "medium",
  timeStyle: "short",
});

function assertValidObjectId(id: string): void {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError("Invalid message ID", 400, "INVALID_ID");
  }
}

export interface ContactFilterInput {
  status?: ContactMessageStatus;
  industry?: string;
  emailStatus?: ContactEmailStatus;
  search?: string;
  from?: string;
  to?: string;
}

function parseKolkataRangeDate(raw: string, bound: "start" | "end"): Date {
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return new Date(
      bound === "start" ? `${raw}T00:00:00+05:30` : `${raw}T23:59:59.999+05:30`,
    );
  }
  return new Date(raw);
}

function buildContactFilter(query: ContactFilterInput): Record<string, unknown> {
  const filter: Record<string, unknown> = {};

  if (query.status) filter.status = query.status;
  if (query.industry) filter.industry = query.industry;
  if (query.emailStatus) filter.emailStatus = query.emailStatus;

  if (query.search) {
    const escaped = query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    filter.$or = [{ name: regex }, { email: regex }, { company: regex }];
  }

  if (query.from || query.to) {
    const createdAt: Record<string, Date> = {};
    if (query.from) {
      createdAt.$gte = parseKolkataRangeDate(query.from, "start");
    }
    if (query.to) {
      createdAt.$lte = parseKolkataRangeDate(query.to, "end");
    }
    filter.createdAt = createdAt;
  }

  return filter;
}

function buildMessagePreview(message: string): string {
  const compact = message.replace(/\s+/g, " ").trim();
  if (compact.length <= 120) return compact;
  return `${compact.slice(0, 117)}...`;
}

function toAdminDetailDTO(doc: IContactMessage) {
  const obj = doc.toObject();
  delete (obj as { ipHash?: unknown }).ipHash;
  return {
    ...obj,
    id: doc._id.toString(),
  };
}

export async function listAdminContactMessages(
  query: ContactFilterInput & { page: number; limit: number },
) {
  const filter = buildContactFilter(query);
  const skip = (query.page - 1) * query.limit;

  const [docs, total] = await Promise.all([
    ContactMessage.find(filter)
      .select("-ipHash")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(query.limit),
    ContactMessage.countDocuments(filter),
  ]);

  return {
    items: docs.map((doc) => ({
      id: doc._id.toString(),
      name: doc.name,
      email: doc.email,
      mobile: doc.mobile,
      country: doc.country,
      region: doc.region,
      company: doc.company,
      industry: doc.industry,
      source: doc.source,
      status: doc.status,
      messagePreview: buildMessagePreview(doc.message),
      emailStatus: doc.emailStatus,
      emailAttempts: doc.emailAttempts,
      handledAt: doc.handledAt ?? null,
      createdAt: doc.createdAt,
    })),
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit) || 1,
    },
  };
}

export async function getAdminContactStats() {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [statusRows, last7Days, failedEmails] = await Promise.all([
    ContactMessage.aggregate<{ _id: ContactMessageStatus; count: number }>([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    ContactMessage.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
    ContactMessage.countDocuments({ emailStatus: "failed" }),
  ]);

  const counts: Record<ContactMessageStatus, number> = {
    new: 0,
    read: 0,
    replied: 0,
    archived: 0,
  };

  let total = 0;
  for (const row of statusRows) {
    if (row._id in counts) {
      counts[row._id] = row.count;
      total += row.count;
    }
  }

  return {
    ...counts,
    total,
    last7Days,
    failedEmails,
  };
}

export async function getAdminContactMessageById(id: string) {
  assertValidObjectId(id);

  const doc = await ContactMessage.findById(id)
    .select("-ipHash")
    .populate("handledBy", "name email");

  if (!doc) {
    throw new AppError("Contact message not found", 404, "NOT_FOUND");
  }

  return toAdminDetailDTO(doc);
}

export async function updateAdminContactMessage(
  id: string,
  input: UpdateAdminContactMessageBody,
  adminUserId: string,
) {
  assertValidObjectId(id);

  const doc = await ContactMessage.findById(id);
  if (!doc) {
    throw new AppError("Contact message not found", 404, "NOT_FOUND");
  }

  if (input.status !== doc.status && input.status !== "new" && !doc.handledAt) {
    doc.handledBy = new Types.ObjectId(adminUserId);
    doc.handledAt = new Date();
  }
  doc.status = input.status;

  await doc.save();
  return getAdminContactMessageById(id);
}

export async function retryAdminContactEmail(id: string) {
  assertValidObjectId(id);

  const existing = await ContactMessage.findById(id);
  if (!existing) {
    throw new AppError("Contact message not found", 404, "NOT_FOUND");
  }

  if (existing.emailStatus === "sent") {
    throw new AppError(
      "Notification email has already been sent",
      409,
      "EMAIL_ALREADY_SENT",
    );
  }

  const claimed = await ContactMessage.findOneAndUpdate(
    { _id: existing._id, emailStatus: { $ne: "sent" } },
    { $inc: { emailAttempts: 1 } },
    { returnDocument: "after" },
  );

  if (!claimed) {
    throw new AppError(
      "Notification email has already been sent",
      409,
      "EMAIL_ALREADY_SENT",
    );
  }

  try {
    await mailer.sendContactNotification({
      id: claimed._id.toString(),
      name: claimed.name,
      email: claimed.email,
      mobile: claimed.mobile,
      country: claimed.country,
      region: claimed.region,
      company: claimed.company,
      industry: claimed.industry,
      message: claimed.message,
      source: claimed.source,
      consentAt: claimed.consentAt,
      createdAt: claimed.createdAt,
    });

    await ContactMessage.updateOne(
      { _id: claimed._id },
      {
        $set: { emailStatus: "sent" },
        $unset: { emailError: "" },
      },
    );
  } catch (err) {
    await ContactMessage.updateOne(
      { _id: claimed._id },
      {
        $set: {
          emailStatus: "failed",
          emailError: sanitizeEmailError(err),
        },
      },
    );
    throw new AppError(
      `Email retry failed: ${sanitizeEmailError(err)}`,
      502,
      "EMAIL_SEND_FAILED",
    );
  }

  return getAdminContactMessageById(id);
}

export async function deleteAdminContactMessage(id: string): Promise<void> {
  assertValidObjectId(id);

  const deleted = await ContactMessage.findByIdAndDelete(id);
  if (!deleted) {
    throw new AppError("Contact message not found", 404, "NOT_FOUND");
  }
}

export async function bulkAdminContactMessages(
  input: BulkAdminContactMessagesBody,
  adminUserId: string,
): Promise<{ affectedCount: number }> {
  for (const id of input.ids) {
    assertValidObjectId(id);
  }

  const objectIds = input.ids.map((id) => new Types.ObjectId(id));
  const now = new Date();
  const adminObjectId = new Types.ObjectId(adminUserId);

  if (input.action === "delete") {
    const res = await ContactMessage.deleteMany({ _id: { $in: objectIds } });
    return { affectedCount: res.deletedCount ?? 0 };
  }

  if (input.action === "read") {
    const [res] = await Promise.all([
      ContactMessage.updateMany(
        { _id: { $in: objectIds }, status: "new" },
        {
          $set: {
            status: "read",
            handledBy: adminObjectId,
            handledAt: now,
          },
        },
      ),
    ]);
    return { affectedCount: res.modifiedCount ?? 0 };
  }

  const [, archiveRes] = await Promise.all([
    ContactMessage.updateMany(
      { _id: { $in: objectIds }, handledAt: { $exists: false } },
      { $set: { handledBy: adminObjectId, handledAt: now } },
    ),
    ContactMessage.updateMany(
      { _id: { $in: objectIds } },
      { $set: { status: "archived" } },
    ),
  ]);

  return { affectedCount: archiveRes.modifiedCount ?? 0 };
}

function escapeCsvCell(value: unknown): string {
  const str = value === null || value === undefined ? "" : String(value);
  // Prevent CSV formula injection in Excel/Sheets
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export async function exportAdminContactMessagesCsv(
  query: ContactFilterInput,
): Promise<string> {
  const filter = buildContactFilter(query);

  const docs = await ContactMessage.find(filter)
    .select("-ipHash")
    .sort({ createdAt: -1 })
    .limit(5000);

  const headers = [
    "ID",
    "Name",
    "Email",
    "Mobile",
    "Company",
    "Industry",
    "Country",
    "Region",
    "Source",
    "Status",
    "Email Status",
    "Email Attempts",
    "Received (IST)",
    "Consent At (IST)",
    "Message",
  ];

  const lines = [headers.map(escapeCsvCell).join(",")];

  for (const doc of docs) {
    const row = [
      doc._id.toString(),
      doc.name,
      doc.email,
      doc.mobile,
      doc.company,
      doc.industry,
      doc.country,
      doc.region,
      doc.source,
      doc.status,
      doc.emailStatus,
      doc.emailAttempts,
      istCsvFormatter.format(doc.createdAt),
      istCsvFormatter.format(doc.consentAt),
      doc.message,
    ];
    lines.push(row.map(escapeCsvCell).join(","));
  }

  return `\uFEFF${lines.join("\r\n")}`;
}
