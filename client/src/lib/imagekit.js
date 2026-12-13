import axios from "axios";
import { apiClient, getApiErrorMessage } from "./axios.js";

export const IMAGEKIT_UPLOAD_URL =
  "https://upload.imagekit.io/api/v1/files/upload";

export const DEFAULT_ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

export const DEFAULT_MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Dedicated Axios client for direct ImageKit uploads.
 * Keeps `Authorization` unset because ImageKit upload auth uses FormData signature fields.
 */
export const imageKitUploadClient = axios.create();

/**
 * Validates a user-selected image file before requesting an upload signature.
 */
export function validateImageFile(
  file,
  {
    allowedTypes = DEFAULT_ALLOWED_IMAGE_TYPES,
    maxSizeBytes = DEFAULT_MAX_FILE_SIZE_BYTES,
  } = {},
) {
  if (!file) {
    return { valid: false, error: "Please select an image file to upload." };
  }

  if (allowedTypes.length > 0 && !allowedTypes.includes(file.type)) {
    const readableTypes = allowedTypes
      .map((type) => type.replace("image/", "").toUpperCase())
      .join(", ");
    return {
      valid: false,
      error: `Unsupported file type. Allowed formats: ${readableTypes}.`,
    };
  }

  if (file.size <= 0) {
    return { valid: false, error: "Selected file is empty." };
  }

  if (file.size > maxSizeBytes) {
    const maxMB = (maxSizeBytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, "");
    return {
      valid: false,
      error: `File size exceeds the ${maxMB} MB limit.`,
    };
  }

  return { valid: true, error: null };
}

/**
 * Fetches fresh single-use ImageKit authentication parameters from the backend.
 */
export async function fetchImageKitAuthParams() {
  const { data } = await apiClient.get("/imagekit-auth");

  if (!data?.token || data?.expire === undefined || !data?.signature) {
    throw new Error("Invalid ImageKit authentication response from server.");
  }

  return {
    token: data.token,
    expire: data.expire,
    signature: data.signature,
  };
}

/**
 * Uploads an image directly from the browser to ImageKit using fresh backend auth parameters.
 */
export async function uploadImageToImageKit(file, options = {}) {
  if (!file) {
    throw new Error("No file selected for upload.");
  }

  const publicKey =
    options.publicKey ?? import.meta.env.VITE_IMAGEKIT_PUBLIC_KEY;

  if (!publicKey) {
    throw new Error(
      "Missing ImageKit public key. Set VITE_IMAGEKIT_PUBLIC_KEY in client/.env.",
    );
  }

  const { token, expire, signature } = await fetchImageKitAuthParams();

  const formData = new FormData();
  formData.append("file", file);
  formData.append("fileName", options.fileName ?? file.name ?? "image");
  formData.append("publicKey", publicKey);
  formData.append("signature", signature);
  formData.append("expire", String(expire));
  formData.append("token", token);

  if (options.folder) {
    formData.append("folder", options.folder);
  }

  try {
    const response = await imageKitUploadClient.post(
      IMAGEKIT_UPLOAD_URL,
      formData,
      {
        signal: options.signal,
        onUploadProgress: (progressEvent) => {
          if (!options.onProgress || !progressEvent.total) {
            return;
          }
          const percent = Math.min(
            100,
            Math.round((progressEvent.loaded * 100) / progressEvent.total),
          );
          options.onProgress(percent);
        },
      },
    );

    const uploaded = response.data;
    if (!uploaded?.url || !uploaded?.fileId) {
      throw new Error("Unexpected upload response from ImageKit.");
    }

    return {
      url: uploaded.url,
      fileId: uploaded.fileId,
      name: uploaded.name ?? file.name,
      thumbnailUrl: uploaded.thumbnailUrl ?? uploaded.url,
    };
  } catch (error) {
    throw new Error(
      getApiErrorMessage(error, "Failed to upload image to ImageKit."),
      { cause: error },
    );
  }
}
