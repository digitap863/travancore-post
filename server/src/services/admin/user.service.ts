import bcrypt from "bcrypt";
import mongoose from "mongoose";
import { Article } from "../../models/Article.js";
import { User, type IUser, type UserRole } from "../../models/User.js";
import { AppError } from "../../utils/AppError.js";
import { BCRYPT_SALT_ROUNDS } from "../auth.service.js";

export interface AdminUserDTO {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  articleCount: number;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ListUsersQuery {
  page: number;
  limit: number;
  role?: UserRole;
  isActive?: boolean;
  search?: string;
}

export interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  isActive?: boolean | undefined;
}

export interface UpdateUserInput {
  name?: string | undefined;
  email?: string | undefined;
  password?: string | undefined;
  role?: UserRole | undefined;
  isActive?: boolean | undefined;
}

function toAdminUserDTO(user: IUser, articleCount = 0): AdminUserDTO {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    articleCount,
    ...(user.lastLoginAt ? { lastLoginAt: user.lastLoginAt } : {}),
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

async function assertNotLastActiveAdmin(targetUserId: mongoose.Types.ObjectId): Promise<void> {
  const otherActiveAdmins = await User.countDocuments({
    role: "admin",
    isActive: true,
    _id: { $ne: targetUserId },
  });
  if (otherActiveAdmins === 0) {
    throw new AppError(
      "Cannot deactivate, demote, or delete the last active admin",
      409,
      "LAST_ACTIVE_ADMIN",
    );
  }
}

function assertValidObjectId(id: string): void {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError("Invalid user ID", 400, "INVALID_ID");
  }
}

export async function listUsers(query: ListUsersQuery) {
  const filter: Record<string, unknown> = {};

  if (query.role) {
    filter.role = query.role;
  }
  if (typeof query.isActive === "boolean") {
    filter.isActive = query.isActive;
  }
  if (query.search) {
    const escaped = query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    filter.$or = [{ name: regex }, { email: regex }];
  }

  const skip = (query.page - 1) * query.limit;

  const [users, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(query.limit),
    User.countDocuments(filter),
  ]);

  const userIds = users.map((u) => u._id);
  const articleCounts =
    userIds.length > 0
      ? await Article.aggregate<{ _id: mongoose.Types.ObjectId; count: number }>([
          { $match: { author: { $in: userIds } } },
          { $group: { _id: "$author", count: { $sum: 1 } } },
        ])
      : [];

  const countMap = new Map<string, number>();
  for (const row of articleCounts) {
    countMap.set(row._id.toString(), row.count);
  }

  return {
    items: users.map((u) => toAdminUserDTO(u, countMap.get(u._id.toString()) ?? 0)),
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit) || 1,
    },
  };
}

export async function getUserById(id: string): Promise<AdminUserDTO> {
  assertValidObjectId(id);

  const user = await User.findById(id);
  if (!user) {
    throw new AppError("User not found", 404, "NOT_FOUND");
  }

  return toAdminUserDTO(user);
}

export async function createUser(input: CreateUserInput): Promise<AdminUserDTO> {
  const normalizedEmail = input.email.trim().toLowerCase();

  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new AppError("A user with this email already exists", 409, "EMAIL_EXISTS");
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_SALT_ROUNDS);
  const user = await User.create({
    name: input.name.trim(),
    email: normalizedEmail,
    passwordHash,
    role: input.role,
    isActive: input.isActive ?? true,
  });

  return toAdminUserDTO(user, 0);
}

export async function updateUser(
  id: string,
  input: UpdateUserInput,
  currentAdminId: string,
): Promise<AdminUserDTO> {
  assertValidObjectId(id);

  const user = await User.findById(id).select("+refreshTokens");
  if (!user) {
    throw new AppError("User not found", 404, "NOT_FOUND");
  }

  if (id === currentAdminId) {
    if (input.isActive === false) {
      throw new AppError("You cannot deactivate your own account", 400, "INVALID_OPERATION");
    }
    if (input.role && input.role !== "admin") {
      throw new AppError("You cannot change your own role", 400, "INVALID_OPERATION");
    }
  }

  const isCurrentlyActiveAdmin = user.role === "admin" && user.isActive;
  const willLoseAdminOrActive =
    input.isActive === false || (input.role !== undefined && input.role !== "admin");
  if (isCurrentlyActiveAdmin && willLoseAdminOrActive) {
    await assertNotLastActiveAdmin(user._id);
  }

  if (input.email !== undefined) {
    const normalizedEmail = input.email.trim().toLowerCase();
    if (normalizedEmail !== user.email) {
      const existing = await User.findOne({ email: normalizedEmail });
      if (existing) {
        throw new AppError("A user with this email already exists", 409, "EMAIL_EXISTS");
      }
      user.email = normalizedEmail;
    }
  }

  if (input.name !== undefined) {
    user.name = input.name.trim();
  }

  if (input.role !== undefined) {
    user.role = input.role;
  }

  if (input.isActive !== undefined) {
    user.isActive = input.isActive;
    if (!input.isActive) {
      user.refreshTokens = [];
    }
  }

  if (input.password !== undefined) {
    user.passwordHash = await bcrypt.hash(input.password, BCRYPT_SALT_ROUNDS);
    user.refreshTokens = [];
  }

  await user.save();
  const articleCount = await Article.countDocuments({ author: user._id });
  return toAdminUserDTO(user, articleCount);
}

export async function resetUserPassword(
  id: string,
  password: string,
): Promise<void> {
  assertValidObjectId(id);

  const user = await User.findById(id).select("+refreshTokens");
  if (!user) {
    throw new AppError("User not found", 404, "NOT_FOUND");
  }

  user.passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
  user.refreshTokens = [];
  await user.save();
}

export async function deleteUser(id: string, currentAdminId: string): Promise<void> {
  assertValidObjectId(id);

  if (id === currentAdminId) {
    throw new AppError("You cannot delete your own account", 400, "INVALID_OPERATION");
  }

  const user = await User.findById(id);
  if (!user) {
    throw new AppError("User not found", 404, "NOT_FOUND");
  }

  if (user.role === "admin" && user.isActive) {
    await assertNotLastActiveAdmin(user._id);
  }

  const hasArticles = await Article.exists({ author: user._id });
  if (hasArticles) {
    throw new AppError(
      "This user has articles and cannot be deleted. Deactivate their account instead.",
      409,
      "USER_HAS_ARTICLES",
    );
  }

  await user.deleteOne();
}
