import axios from "axios";
import { api } from "@/lib/api";
import type { ApiResponse } from "@/types/common";
import type { SignedUploadParams } from "@/types/media";

export const mediaService = {
  async signUpload(type: string, fileSize: number): Promise<SignedUploadParams> {
    const { data } = await api.post<ApiResponse<SignedUploadParams>>(
      "/admin/media/sign",
      { type, fileSize },
    );
    if (!data.success || !data.data) {
      throw new Error(data.error?.message || "Failed to sign media upload");
    }
    return data.data;
  },

  async uploadToCloudinary(
    file: File,
    signed: SignedUploadParams,
    onProgress?: (percent: number) => void,
  ): Promise<{ url: string; publicId: string }> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("api_key", signed.apiKey);
    formData.append("timestamp", String(signed.timestamp));
    formData.append("signature", signed.signature);
    formData.append("folder", signed.folder);
    formData.append("allowed_formats", signed.allowedFormats);

    const endpoint = `https://api.cloudinary.com/v1_1/${signed.cloudName}/image/upload`;
    const { data } = await axios.post<{
      secure_url: string;
      public_id: string;
    }>(endpoint, formData, {
      onUploadProgress: (event) => {
        if (event.total && onProgress) {
          onProgress(Math.round((event.loaded / event.total) * 100));
        }
      },
    });

    return {
      url: data.secure_url,
      publicId: data.public_id,
    };
  },
};
