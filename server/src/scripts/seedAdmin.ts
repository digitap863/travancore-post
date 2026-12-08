import bcrypt from "bcrypt";
import mongoose from "mongoose";
import { connectDatabase } from "../config/db.js";
import { env } from "../config/env.js";
import { User } from "../models/User.js";
import { BCRYPT_SALT_ROUNDS } from "../services/auth.service.js";

async function seedAdmin(): Promise<void> {
  const name = process.env.ADMIN_NAME?.trim() || "Admin";
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!env.MONGODB_URI) {
    console.error("MONGODB_URI must be set in .env to seed the admin user.");
    process.exit(1);
  }

  if (!email || !password) {
    console.error("ADMIN_EMAIL and ADMIN_PASSWORD environment variables are required.");
    process.exit(1);
  }

  await connectDatabase();

  try {
    const existing = await User.findOne({ email });
    if (existing) {
      console.log(`Admin user ${email} already exists (id: ${existing._id.toString()}).`);
      return;
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
    const admin = await User.create({
      name,
      email,
      passwordHash,
      role: "admin",
      isActive: true,
    });

    console.log(`Created initial admin user: ${admin.email} (id: ${admin._id.toString()})`);
  } finally {
    await mongoose.disconnect();
  }
}

seedAdmin().catch((error: unknown) => {
  console.error("Failed to seed admin:", error);
  process.exit(1);
});
