export type ContactMessageStatus = "new" | "read" | "replied" | "archived";
export type ContactEmailStatus = "pending" | "sent" | "failed";

export interface ContactMessageListItem {
  id: string;
  name: string;
  email: string;
  mobile: string;
  country: string;
  region: string;
  company: string;
  industry: string;
  source: string;
  status: ContactMessageStatus;
  messagePreview: string;
  emailStatus: ContactEmailStatus;
  emailAttempts: number;
  handledAt: string | null;
  createdAt: string;
}

export interface ContactMessageDetail {
  id: string;
  _id?: string;
  name: string;
  email: string;
  mobile: string;
  country: string;
  region: string;
  company: string;
  industry: string;
  message: string;
  consent: boolean;
  consentAt: string;
  source: string;
  status: ContactMessageStatus;
  handledBy?: { _id: string; name: string; email?: string } | string | null;
  handledAt?: string | null;
  emailStatus: ContactEmailStatus;
  emailAttempts: number;
  emailError?: string | null;
  userAgent: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContactStats {
  new: number;
  read: number;
  replied: number;
  archived: number;
  total: number;
  last7Days: number;
  failedEmails: number;
}
