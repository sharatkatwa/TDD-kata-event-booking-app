import {
  getImageKitClient,
  type ImageKitAuthParameters,
  type ImageKitClient,
} from "../../config/imagekit.js";

/**
 * Business logic for generating ImageKit client-side upload authentication parameters.
 */
export class ImageKitService {
  constructor(
    private readonly getClient: () => ImageKitClient = getImageKitClient,
  ) {}

  getAuthParameters(): ImageKitAuthParameters {
    const client = this.getClient();
    const { token, expire, signature } = client.getAuthenticationParameters();
    return { token, expire, signature };
  }
}
