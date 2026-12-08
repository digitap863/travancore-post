import bcrypt from "bcrypt";
import { User, type UserRole } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import {
  REFRESH_TOKEN_TTL_MS,
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt.js";

export const BCRYPT_SALT_ROUNDS = 12;

export interface AuthUserDTO {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface LoginResult {
  accessToken: string;
  refreshToken: string;
  user: AuthUserDTO;
}

export interface RefreshResult {
  accessToken: string;
  refreshToken: string;
}

export async function login(
  email: string,
  password: string,
  userAgent?: string,
): Promise<LoginResult> {
  const user = await User.findOne({ email: email.toLowerCase() }).select(
    "+passwordHash +refreshTokens",
  );

  if (!user) {
    throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");
  }

  if (!user.isActive) {
    throw new AppError("Account is disabled", 403, "ACCOUNT_DISABLED");
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");
  }

  const now = new Date();
  user.refreshTokens = user.refreshTokens.filter((t) => t.expiresAt > now);

  const userId = user._id.toString();
  const accessToken = signAccessToken({ sub: userId, role: user.role });
  const refreshToken = signRefreshToken(userId);

  user.refreshTokens.push({
    tokenHash: hashToken(refreshToken),
    expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
    ...(userAgent ? { userAgent } : {}),
  });
  user.lastLoginAt = now;

  await user.save();

  return {
    accessToken,
    refreshToken,
    user: {
      id: userId,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
}

export async function refresh(
  refreshToken: string,
  userAgent?: string,
): Promise<RefreshResult> {
  const payload = verifyRefreshToken(refreshToken);
  const user = await User.findById(payload.sub).select("+refreshTokens");

  if (!user || !user.isActive) {
    throw new AppError("Account is inactive or no longer exists", 401, "UNAUTHORIZED");
  }

  const now = new Date();
  const presentedHash = hashToken(refreshToken);
  const matchingToken = user.refreshTokens.find(
    (t) => t.tokenHash === presentedHash && t.expiresAt > now,
  );

  if (!matchingToken) {
    // Reuse of a rotated/revoked token invalidates all active sessions for safety.
    user.refreshTokens = [];
    await user.save();
    throw new AppError(
      "Refresh token reuse detected. Please log in again.",
      401,
      "TOKEN_REUSE_DETECTED",
    );
  }

  const userId = user._id.toString();
  const accessToken = signAccessToken({ sub: userId, role: user.role });
  const newRefreshToken = signRefreshToken(userId);

  user.refreshTokens = user.refreshTokens.filter(
    (t) => t.tokenHash !== presentedHash && t.expiresAt > now,
  );
  user.refreshTokens.push({
    tokenHash: hashToken(newRefreshToken),
    expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
    ...(userAgent ? { userAgent } : {}),
  });

  await user.save();

  return {
    accessToken,
    refreshToken: newRefreshToken,
  };
}

export async function logout(refreshToken?: string): Promise<void> {
  if (!refreshToken) return;

  try {
    const payload = verifyRefreshToken(refreshToken);
    const tokenHash = hashToken(refreshToken);
    await User.updateOne(
      { _id: payload.sub },
      { $pull: { refreshTokens: { tokenHash } } },
    );
  } catch {
    // Ignore invalid/expired tokens on logout; cookie will still be cleared.
  }
}

export async function getMe(userId: string) {
  const user = await User.findById(userId).select(
    "name email role isActive lastLoginAt createdAt updatedAt",
  );

  if (!user || !user.isActive) {
    throw new AppError("User not found", 404, "NOT_FOUND");
  }

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}
