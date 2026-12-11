"use client";

import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { FiAlertCircle, FiImage, FiTrash2, FiUploadCloud } from "react-icons/fi";
import { Button } from "@/components/ui/Button";
import { useToastStore } from "@/components/ui/Toast";
import { buildCloudinaryUrl } from "@/lib/cloudinary";
import {
  ALLOWED_INPUT_MIME_TYPES,
  MAX_INPUT_SIZE_BYTES,
  MAX_UPLOAD_SIZE_BYTES,
  convertImageToWebP,
  formatBytes,
} from "@/lib/imageConvert";
import { getApiErrorMessage, mediaService } from "@/services/adminApi";
import type { MediaImage } from "@/types/api";

interface ImageUploaderProps {
  value: MediaImage | null;
  onChange: (value: MediaImage | null) => void;
  type?: string;
  label?: string;
  required?: boolean;
  keepOriginalSize?: boolean;
  expectedSize?: { width: number; height: number } | undefined;
  altInputId?: string;
  hideAltInput?: boolean;
}

export function ImageUploader({
  value,
  onChange,
  type = "articles",
  label = "Cover Image",
  required = true,
  keepOriginalSize = false,
  expectedSize,
  altInputId = "image-uploader-alt",
  hideAltInput = false,
}: ImageUploaderProps) {
  const showToast = useToastStore((state) => state.showToast);
  const inputRef = useRef<HTMLInputElement>(null);

  const [altText, setAltText] = useState(value?.alt ?? "");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [sizeInfo, setSizeInfo] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [failedOriginalFile, setFailedOriginalFile] = useState<File | null>(
    null,
  );

  useEffect(() => {
    setAltText(value?.alt ?? "");
  }, [value?.alt]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const uploadFile = async (
    fileToUpload: File,
    dimensions?: { width: number; height: number },
  ) => {
    if (fileToUpload.size > MAX_UPLOAD_SIZE_BYTES) {
      const msg = `File is ${formatBytes(fileToUpload.size)} after conversion, which exceeds the 5 MB upload limit.`;
      setError(msg);
      showToast(msg, "error");
      return;
    }

    setUploading(true);
    setProgress(0);
    setError(null);
    setFailedOriginalFile(null);

    const localPreview = URL.createObjectURL(fileToUpload);
    setPreviewUrl(localPreview);

    try {
      const signed = await mediaService.signUpload(type, fileToUpload.size);
      const uploaded = await mediaService.uploadToCloudinary(
        fileToUpload,
        signed,
        (pct) => setProgress(pct),
      );

      onChange({
        url: uploaded.url,
        publicId: uploaded.publicId,
        alt: altText.trim(),
        ...(dimensions
          ? { width: dimensions.width, height: dimensions.height }
          : {}),
      });
      showToast("Image uploaded successfully.", "success");
    } catch (err) {
      let message = getApiErrorMessage(err, "Failed to upload image.");
      if (axios.isAxiosError(err) && err.response?.data?.error?.message) {
        message = String(err.response.data.error.message);
      }
      setError(message);
      showToast(message, "error");
    } finally {
      setUploading(false);
    }
  };

  const handleFileSelected = async (file: File) => {
    setError(null);
    setFailedOriginalFile(null);
    setSizeInfo(null);

    if (!ALLOWED_INPUT_MIME_TYPES.has(file.type)) {
      const msg =
        "Unsupported file type. Please choose a JPG, JPEG, PNG, or WebP image.";
      setError(msg);
      showToast(msg, "error");
      return;
    }

    if (file.size > MAX_INPUT_SIZE_BYTES) {
      const msg = `File is ${formatBytes(file.size)}. Maximum allowed input size is 10 MB.`;
      setError(msg);
      showToast(msg, "error");
      return;
    }

    try {
      const converted = await convertImageToWebP(file, {
        quality: 0.8,
        maxDimension: 1920,
        keepOriginalSize,
      });

      if (expectedSize) {
        const matchesExact =
          converted.width === expectedSize.width &&
          converted.height === expectedSize.height;
        const matches2x =
          converted.width === expectedSize.width * 2 &&
          converted.height === expectedSize.height * 2;

        if (!matchesExact && !matches2x) {
          showToast(
            `Note: image is ${converted.width}x${converted.height} (slot recommends ${expectedSize.width}x${expectedSize.height} or ${expectedSize.width * 2}x${expectedSize.height * 2}).`,
            "info",
          );
        }
      }

      if (converted.wasConverted) {
        setSizeInfo(
          `${formatBytes(converted.originalSize)} → ${formatBytes(converted.finalSize)}`,
        );
      } else {
        setSizeInfo(
          `${formatBytes(converted.finalSize)}${
            converted.skippedReason === "gif"
              ? " (GIF — kept original)"
              : " (WebP — kept original)"
          }`,
        );
      }

      await uploadFile(converted.file, {
        width: converted.width,
        height: converted.height,
      });
    } catch (err) {
      const reason =
        err instanceof Error ? err.message : "Failed to convert image to WebP.";
      setError(`${reason} You can upload the original file instead.`);
      setFailedOriginalFile(file);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) {
      void handleFileSelected(file);
    }
  };

  const handleAltChange = (nextAlt: string) => {
    setAltText(nextAlt);
    if (value) {
      onChange({
        ...value,
        alt: nextAlt,
      });
    }
  };

  const handleRemove = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setSizeInfo(null);
    setError(null);
    setFailedOriginalFile(null);
    setProgress(0);
    onChange(null);
  };

  const displayUrl = value?.url
    ? buildCloudinaryUrl(value.url, { width: 800 })
    : previewUrl;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="block text-[13px] font-medium text-[#374151]">
          {label} {required && <span className="text-[#C81E2B]">*</span>}
        </label>
        {sizeInfo && (
          <span className="rounded bg-[#F3F4F6] px-2 py-0.5 font-mono text-[12px] text-[#374151]">
            {sizeInfo}
          </span>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,.gif,image/jpeg,image/png,image/webp,image/gif"
        onChange={handleInputChange}
        className="hidden"
      />

      {!displayUrl ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#D1D5DB] bg-[#F9FAFB] px-4 py-8 text-center transition-colors hover:border-[#14306E] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14306E] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#14306E]/10 text-[#14306E]">
            <FiUploadCloud className="h-5 w-5" />
          </div>
          <p className="mt-2.5 text-[14px] font-medium text-[#111827]">
            Click to upload an image
          </p>
          <p className="mt-1 text-[12.5px] text-[#6B7280]">
            JPG, JPEG, PNG, or WebP up to 10 MB (auto-converted to WebP)
          </p>
        </button>
      ) : (
        <div className="overflow-hidden rounded-lg border border-[#E5E7EB] bg-white">
          <div className="relative aspect-[16/9] max-h-64 w-full bg-[#F3F4F6]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={displayUrl}
              alt={altText || "Uploaded preview"}
              className="h-full w-full object-contain"
            />
          </div>

          {uploading && (
            <div className="border-t border-[#E5E7EB] px-4 py-2.5">
              <div className="mb-1 flex items-center justify-between text-[12px] font-medium text-[#374151]">
                <span>Uploading…</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
                <div
                  className="h-full bg-[#14306E] transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E7EB] px-4 py-2.5">
            <Button
              size="sm"
              variant="secondary"
              leftIcon={<FiImage className="h-3.5 w-3.5" />}
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
            >
              Replace
            </Button>
            <Button
              size="sm"
              variant="ghost"
              leftIcon={<FiTrash2 className="h-3.5 w-3.5 text-[#C81E2B]" />}
              onClick={handleRemove}
              disabled={uploading}
              className="text-[#C81E2B] hover:bg-[#FEF2F2] hover:text-[#C81E2B]"
            >
              Remove
            </Button>
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-[#FEF2F2] px-3 py-2.5 text-[13px] text-[#B42318]"
        >
          <div className="flex items-start gap-2">
            <FiAlertCircle className="mt-[2px] h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          {failedOriginalFile && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setSizeInfo(`${formatBytes(failedOriginalFile.size)} (original)`);
                void uploadFile(failedOriginalFile);
              }}
            >
              Upload original instead
            </Button>
          )}
        </div>
      )}

      {!hideAltInput && (
        <div>
          <label
            htmlFor={altInputId}
            className="mb-1 block text-[12.5px] font-medium text-[#374151]"
          >
            Alt Text {required && <span className="text-[#C81E2B]">*</span>}
          </label>
          <input
            id={altInputId}
            type="text"
            value={altText}
            onChange={(e) => handleAltChange(e.target.value)}
            placeholder="Describe the image for accessibility and SEO…"
            className="h-10 w-full rounded-md border border-[#D1D5DB] bg-white px-3 text-[13.5px] text-[#111827] outline-none transition-colors focus:border-[#14306E]"
          />
          {required && value && !altText.trim() && (
            <p className="mt-1 text-[12px] text-[#C81E2B]">
              Alt text is required for cover images.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
