export const MAX_INPUT_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB before conversion
export const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB after conversion

export const ALLOWED_INPUT_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
]);

export interface ImageConversionResult {
  file: File;
  originalSize: number;
  finalSize: number;
  width: number;
  height: number;
  wasConverted: boolean;
  skippedReason?: "gif" | "already-webp";
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(1)} MB`;
}

function toWebpFileName(originalName: string): string {
  const dotIndex = originalName.lastIndexOf(".");
  const baseName = dotIndex > 0 ? originalName.slice(0, dotIndex) : originalName;
  return `${baseName}.webp`;
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not decode image in browser."));
    img.src = url;
  });
}

function canvasToWebpBlob(
  canvas: HTMLCanvasElement,
  quality: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob || blob.type !== "image/webp") {
          reject(new Error("Browser failed to encode image as WebP."));
          return;
        }
        resolve(blob);
      },
      "image/webp",
      quality,
    );
  });
}

/**
 * Converts JPG/JPEG/PNG (or oversized WebP) images to WebP in the browser
 * with quality ~0.8 and longest side capped at 1920px (never enlarging).
 * Skips GIFs and already-compliant WebP files.
 */
export async function convertImageToWebP(
  file: File,
  options?: {
    quality?: number;
    maxDimension?: number;
    keepOriginalSize?: boolean;
  },
): Promise<ImageConversionResult> {
  const quality = options?.quality ?? 0.8;
  const maxDimension = options?.maxDimension ?? 1920;
  const keepOriginalSize = options?.keepOriginalSize ?? false;

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImage(objectUrl);
    const srcW = img.naturalWidth;
    const srcH = img.naturalHeight;

    if (!srcW || !srcH) {
      throw new Error("Invalid image dimensions.");
    }

    if (file.type === "image/gif") {
      return {
        file,
        originalSize: file.size,
        finalSize: file.size,
        width: srcW,
        height: srcH,
        wasConverted: false,
        skippedReason: "gif",
      };
    }

    const longestSide = Math.max(srcW, srcH);

    if (
      file.type === "image/webp" &&
      (keepOriginalSize || longestSide <= maxDimension)
    ) {
      return {
        file,
        originalSize: file.size,
        finalSize: file.size,
        width: srcW,
        height: srcH,
        wasConverted: false,
        skippedReason: "already-webp",
      };
    }

    const scale =
      !keepOriginalSize && longestSide > maxDimension
        ? maxDimension / longestSide
        : 1;
    const targetW = Math.max(1, Math.round(srcW * scale));
    const targetH = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas 2D context is not available.");
    }

    ctx.drawImage(img, 0, 0, targetW, targetH);

    const blob = await canvasToWebpBlob(canvas, quality);
    const webpFile = new File([blob], toWebpFileName(file.name), {
      type: "image/webp",
      lastModified: Date.now(),
    });

    return {
      file: webpFile,
      originalSize: file.size,
      finalSize: webpFile.size,
      width: targetW,
      height: targetH,
      wasConverted: true,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
