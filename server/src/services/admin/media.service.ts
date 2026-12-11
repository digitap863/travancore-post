import { v2 as cloudinary } from "cloudinary";
import { env } from "../../config/env.js";
import { MAX_UPLOAD_SIZE_BYTES } from "../../schemas/media.schema.js";
import { AppError } from "../../utils/AppError.js";

export const ALLOWED_UPLOAD_FORMATS = "webp,jpg,png";

export interface SignedUploadResult {
  signature: string;
  timestamp: number;
  cloudName: string;
  apiKey: string;
  folder: string;
  allowedFormats: string;
  maxFileSizeBytes: number;
}

export function generateSignedUpload(
  type: string,
  fileSize?: number,
): SignedUploadResult {
  const cloudName = env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    throw new AppError(
      "Cloudinary is not configured on the server",
      500,
      "CLOUDINARY_NOT_CONFIGURED",
    );
  }

  if (fileSize !== undefined && fileSize > MAX_UPLOAD_SIZE_BYTES) {
    throw new AppError(
      "File size after conversion must be 5 MB or smaller",
      400,
      "FILE_TOO_LARGE",
    );
  }

  const timestamp = Math.round(Date.now() / 1000);
  const folder = `travancore-post/${type}`;

  const signature = cloudinary.utils.api_sign_request(
    {
      timestamp,
      folder,
      allowed_formats: ALLOWED_UPLOAD_FORMATS,
    },
    apiSecret,
  );

  return {
    signature,
    timestamp,
    cloudName,
    apiKey,
    folder,
    allowedFormats: ALLOWED_UPLOAD_FORMATS,
    maxFileSizeBytes: MAX_UPLOAD_SIZE_BYTES,
  };
}

/**
 * Deletes a Cloudinary asset by publicId. Never throws so caller deletions are not blocked.
 */
export async function deleteCloudinaryImage(publicId?: string): Promise<void> {
  if (!publicId?.trim()) return;

  const cloudName = env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = env.CLOUDINARY_API_SECRET?.trim();
  if (!cloudName || !apiKey || !apiSecret) return;

  try {
    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
    });
    await cloudinary.uploader.destroy(publicId.trim(), {
      resource_type: "image",
    });
  } catch (err) {
    console.warn(`[Media] Failed to delete Cloudinary asset ${publicId}:`, err);
  }
}
