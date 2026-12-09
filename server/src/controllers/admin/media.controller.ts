import type { NextFunction, Request, Response } from "express";
import type { SignUploadBody } from "../../schemas/media.schema.js";
import { generateSignedUpload } from "../../services/admin/media.service.js";

export function signMediaUploadHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const { type, fileSize } = req.body as SignUploadBody;
    const data = generateSignedUpload(type, fileSize);

    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    next(err);
  }
}
