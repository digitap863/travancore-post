export interface MediaImage {
  url: string;
  publicId: string;
  alt: string;
  width?: number;
  height?: number;
}

export interface SignedUploadParams {
  signature: string;
  timestamp: number;
  cloudName: string;
  apiKey: string;
  folder: string;
  allowedFormats: string;
  maxFileSizeBytes: number;
}
