import { useEffect, useId, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, ImagePlus, Upload, X } from "lucide-react";
import { useImageKitUpload } from "../../hooks/useImageKitUpload.js";
import {
  DEFAULT_ALLOWED_IMAGE_TYPES,
  DEFAULT_MAX_FILE_SIZE_BYTES,
} from "../../lib/imagekit.js";
import Button from "../ui/Button.jsx";
import Loader from "../ui/Loader.jsx";

export default function ImageUpload({
  label = "Event Image",
  helperText = "PNG, JPG, WebP, or GIF up to 5 MB.",
  value = "",
  onChange,
  onUploadingChange,
  folder = "/events",
  publicKey,
  allowedTypes = DEFAULT_ALLOWED_IMAGE_TYPES,
  maxSizeBytes = DEFAULT_MAX_FILE_SIZE_BYTES,
  disabled = false,
  className = "",
}) {
  const inputId = useId();
  const inputRef = useRef(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);

  const {
    uploadFile,
    reset,
    isUploading,
    progress,
    error,
    uploadedAsset,
  } = useImageKitUpload({
    publicKey,
    folder,
    allowedTypes,
    maxSizeBytes,
    onSuccess: (asset) => {
      onChange?.(asset);
    },
  });

  useEffect(() => {
    return () => {
      if (localPreviewUrl) {
        URL.revokeObjectURL(localPreviewUrl);
      }
    };
  }, [localPreviewUrl]);

  const previewUrl =
    isUploading && localPreviewUrl
      ? localPreviewUrl
      : uploadedAsset?.url || value || localPreviewUrl;

  const handleSelectedFile = async (file) => {
    if (!file || disabled || isUploading) {
      return;
    }

    if (localPreviewUrl) {
      URL.revokeObjectURL(localPreviewUrl);
    }

    const objectUrl =
      typeof URL.createObjectURL === "function"
        ? URL.createObjectURL(file)
        : "";
    setLocalPreviewUrl(objectUrl);
    onUploadingChange?.(true);

    try {
      const result = await uploadFile(file);
      if (!result && objectUrl) {
        URL.revokeObjectURL(objectUrl);
        setLocalPreviewUrl("");
      }
    } finally {
      onUploadingChange?.(false);
    }
  };

  const handleInputChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    await handleSelectedFile(file);
  };

  const handleDrop = async (event) => {
    event.preventDefault();
    setIsDragOver(false);
    const file = event.dataTransfer?.files?.[0];
    await handleSelectedFile(file);
  };

  const handleRemove = () => {
    if (localPreviewUrl) {
      URL.revokeObjectURL(localPreviewUrl);
      setLocalPreviewUrl("");
    }
    reset();
    onChange?.(null);
  };

  return (
    <div className={`flex flex-col gap-2 ${className}`.trim()}>
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={inputId}
          className="font-label text-label-lg text-on-surface"
        >
          {label}
        </label>
        {uploadedAsset?.fileId && (
          <span className="inline-flex items-center gap-1 rounded-full bg-success-container px-2.5 py-0.5 text-label-sm font-medium text-on-success-container">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Uploaded
          </span>
        )}
      </div>

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={allowedTypes.join(",")}
        disabled={disabled || isUploading}
        onChange={handleInputChange}
        className="sr-only"
      />

      {previewUrl ? (
        <div className="relative overflow-hidden rounded-xl border border-outline-variant bg-surface">
          <img
            src={previewUrl}
            alt="Uploaded preview"
            className="h-48 w-full object-cover bg-surface-container-low"
          />

          {isUploading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-surface/85 px-6 backdrop-blur-[1px]">
              <Loader size="md" label={`Uploading image (${progress}%)...`} />
              <div
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
                className="h-2 w-full max-w-xs overflow-hidden rounded-full bg-surface-variant"
              >
                <div
                  className="h-full rounded-full bg-primary-container transition-all duration-150 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-outline-variant/60 bg-surface px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="truncate font-label text-label-md text-on-surface">
                {uploadedAsset?.name ?? "Selected image"}
              </p>
              {uploadedAsset?.fileId && (
                <p className="truncate font-mono text-body-sm text-on-surface-variant">
                  ID: {uploadedAsset.fileId}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={disabled || isUploading}
                onClick={() => inputRef.current?.click()}
                leftIcon={<Upload className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Replace
              </Button>
              <Button
                size="sm"
                variant="ghost"
                disabled={disabled || isUploading}
                onClick={handleRemove}
                aria-label="Remove image"
                leftIcon={<X className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Remove
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={disabled || isUploading}
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => {
            event.preventDefault();
            if (!disabled && !isUploading) {
              setIsDragOver(true);
            }
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors duration-150 ease-out focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-container/20 disabled:cursor-not-allowed disabled:opacity-50 ${
            isDragOver
              ? "border-primary-container bg-surface-container-low"
              : "border-outline-variant bg-surface hover:border-primary-container/60 hover:bg-surface-container-low/50"
          }`}
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface-container-low text-primary-container">
            <ImagePlus className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-label text-label-lg text-on-surface">
            Click to upload or drag and drop
          </span>
          <span className="font-body text-body-sm text-on-surface-variant">
            {helperText}
          </span>
        </button>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg bg-error-container px-3 py-2 text-body-sm font-medium text-on-error-container"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
