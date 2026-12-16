import mongoose, { Schema, type Document, type Types } from "mongoose";
import {
  CONTACT_INDUSTRIES,
  type ContactIndustry,
} from "../constants/contact.js";

export type ContactMessageStatus = "new" | "read" | "replied" | "archived";
export type ContactEmailStatus = "pending" | "sent" | "failed";

export interface IContactMessage extends Document {
  _id: Types.ObjectId;
  name: string;
  email: string;
  mobile: string;
  country: string;
  region: string;
  company: string;
  industry: ContactIndustry;
  message: string;
  consent: boolean;
  consentAt: Date;
  source: string;
  status: ContactMessageStatus;
  handledBy?: Types.ObjectId | undefined;
  handledAt?: Date | undefined;
  emailStatus: ContactEmailStatus;
  emailAttempts: number;
  emailError?: string | undefined;
  ipHash: string;
  userAgent: string;
  createdAt: Date;
  updatedAt: Date;
}

const contactMessageSchema = new Schema<IContactMessage>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
    mobile: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30,
    },
    country: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    region: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    company: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    industry: {
      type: String,
      enum: CONTACT_INDUSTRIES,
      required: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 2000,
    },
    consent: {
      type: Boolean,
      required: true,
      validate: {
        validator: (v: boolean) => v === true,
        message: "Consent must be accepted",
      },
    },
    consentAt: {
      type: Date,
      required: true,
    },
    source: {
      type: String,
      default: "contact",
      trim: true,
      maxlength: 40,
    },
    status: {
      type: String,
      enum: ["new", "read", "replied", "archived"],
      default: "new",
      required: true,
    },
    handledBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    handledAt: {
      type: Date,
    },
    emailStatus: {
      type: String,
      enum: ["pending", "sent", "failed"],
      default: "pending",
      required: true,
    },
    emailAttempts: {
      type: Number,
      default: 0,
      required: true,
    },
    emailError: {
      type: String,
      trim: true,
      maxlength: 300,
    },
    ipHash: {
      type: String,
      required: true,
    },
    userAgent: {
      type: String,
      default: "",
      maxlength: 300,
    },
  },
  {
    timestamps: true,
  },
);

contactMessageSchema.index({ status: 1, createdAt: -1 });
contactMessageSchema.index({ createdAt: -1 });
contactMessageSchema.index({ email: 1 });
contactMessageSchema.index({ name: "text", email: "text", company: "text" });

export const ContactMessage = mongoose.model<IContactMessage>(
  "ContactMessage",
  contactMessageSchema,
);
