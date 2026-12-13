import { useCallback, useState } from "react";
import {
  DEFAULT_ALLOWED_IMAGE_TYPES,
  DEFAULT_MAX_FILE_SIZE_BYTES,
  uploadImageToImageKit,
  validateImageFile,
} from "../lib/imagekit.js";

/**
 * Reusable React hook for validating and uploading images directly to ImageKit.
 */
export function useImageKitUpload({
  publicKey,
  folder,
  allowedTypes = DEFAULT_ALLOWED_IMAGE_TYPES,
  maxSizeBytes = DEFAULT_MAX_FILE_SIZE_BYTES,
  onSuccess,
  onError,
} = {}) {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const [uploadedAsset, setUploadedAsset] = useState(null);

  const reset = useCallback(() => {
    setIsUploading(false);
    setProgress(0);
    setError(null);
    setUploadedAsset(null);
  }, []);

  const uploadFile = useCallback(
    async (file, overrideOptions = {}) => {
      const validation = validateImageFile(file, {
        allowedTypes,
        maxSizeBytes,
      });

      if (!validation.valid) {
        setError(validation.error);
        onError?.(new Error(validation.error));
        return null;
      }

      setIsUploading(true);
      setProgress(0);
      setError(null);

      try {
        const asset = await uploadImageToImageKit(file, {
          publicKey: overrideOptions.publicKey ?? publicKey,
          folder: overrideOptions.folder ?? folder,
          fileName: overrideOptions.fileName,
          signal: overrideOptions.signal,
          onProgress: (percent) => {
            setProgress(percent);
          },
        });

        setProgress(100);
        setUploadedAsset(asset);
        onSuccess?.(asset);
        return asset;
      } catch (err) {
        const message =
          err instanceof Error && err.message
            ? err.message
            : "Image upload failed. Please try again.";
        setError(message);
        setProgress(0);
        onError?.(err);
        return null;
      } finally {
        setIsUploading(false);
      }
    },
    [allowedTypes, folder, maxSizeBytes, onError, onSuccess, publicKey],
  );

  return {
    uploadFile,
    reset,
    isUploading,
    progress,
    error,
    uploadedAsset,
    setError,
  };
}
