import ImageKit from "imagekit";
import { env } from "./env.js";
import { ApiError } from "../utils/apiError.js";

export interface ImageKitAuthParameters {
  token: string;
  expire: number;
  signature: string;
}

export interface ImageKitClient {
  getAuthenticationParameters(
    token?: string,
    expire?: number,
  ): ImageKitAuthParameters;
}

let cachedImageKitClient: ImageKit | null = null;

/**
 * Creates a configured ImageKit SDK client from the backend environment variables.
 */
export function createImageKitClient(): ImageKit {
  const { imagekitPublicKey, imagekitPrivateKey, imagekitUrlEndpoint } = env;

  if (!imagekitPublicKey || !imagekitPrivateKey || !imagekitUrlEndpoint) {
    throw new ApiError(500, "ImageKit environment variables are not configured");
  }

  return new ImageKit({
    publicKey: imagekitPublicKey,
    privateKey: imagekitPrivateKey,
    urlEndpoint: imagekitUrlEndpoint,
  });
}

/**
 * Returns the singleton ImageKit SDK client, initializing it on first use.
 */
export function getImageKitClient(): ImageKit {
  if (!cachedImageKitClient) {
    cachedImageKitClient = createImageKitClient();
  }
  return cachedImageKitClient;
}
