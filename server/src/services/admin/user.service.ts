import bcrypt from "bcrypt";
import mongoose from "mongoose";
import { User, type IUser, type UserRole } from "../../models/User.js";
import { AppError } from "../../utils/AppError.js";
import { BCRYPT_SALT_ROUNDS } from "../auth.service.js";

export interface AdminUserDTO {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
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
}

export interface UpdateUserInput {
  name?: string | undefined;
  email?: string | undefined;
  password?: string | undefined;
  role?: UserRole | undefined;
  isActive?: boolean | undefined;
}

function toAdminUserDTO(user: IUser): AdminUserDTO {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    ...(user.lastLoginAt ? { lastLoginAt: user.lastLoginAt } : {}),
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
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

  return {
    items: users.map(toAdminUserDTO),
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
    isActive: true,
  });

  return toAdminUserDTO(user);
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
  return toAdminUserDTO(user);
}

export async function deleteUser(id: string, currentAdminId: string): Promise<void> {
  assertValidObjectId(id);

  if (id === currentAdminId) {
    throw new AppError("You cannot delete your own account", 400, "INVALID_OPERATION");
  }

  const deleted = await User.findByIdAndDelete(id);
  if (!deleted) {
    throw new AppError("User not found", 404, "NOT_FOUND");
  }
}
