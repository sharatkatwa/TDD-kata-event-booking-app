import { afterEach, describe, expect, it, vi } from "vitest";
import { env } from "../../config/env.js";
import { createImageKitClient } from "../../config/imagekit.js";
import { ImageKitService } from "../../modules/imagekit/imagekit.service.js";
import { ApiError } from "../../utils/apiError.js";

describe("ImageKitService", () => {
  const originalPublicKey = env.imagekitPublicKey;
  const originalPrivateKey = env.imagekitPrivateKey;
  const originalUrlEndpoint = env.imagekitUrlEndpoint;

  afterEach(() => {
    env.imagekitPublicKey = originalPublicKey;
    env.imagekitPrivateKey = originalPrivateKey;
    env.imagekitUrlEndpoint = originalUrlEndpoint;
  });

  it("should return { token, expire, signature } from the ImageKit client", () => {
    const mockAuthParams = {
      token: "ik-token-123",
      expire: 1735689600,
      signature: "ik-signature-abc",
    };
    const getAuthenticationParameters = vi.fn().mockReturnValue(mockAuthParams);
    const service = new ImageKitService(() => ({
      getAuthenticationParameters,
    }));

    const result = service.getAuthParameters();

    expect(getAuthenticationParameters).toHaveBeenCalledTimes(1);
    expect(result).toEqual(mockAuthParams);
  });

  it("should throw 500 ApiError when ImageKit environment variables are missing", () => {
    env.imagekitPublicKey = "";
    env.imagekitPrivateKey = "";
    env.imagekitUrlEndpoint = "";

    expect(() => createImageKitClient()).toThrowError(ApiError);
    expect(() => createImageKitClient()).toThrowError(
      "ImageKit environment variables are not configured",
    );
  });

  it("should generate authentication parameters using the real ImageKit SDK", () => {
    env.imagekitPublicKey = "public_test_key";
    env.imagekitPrivateKey = "private_test_key";
    env.imagekitUrlEndpoint = "https://ik.imagekit.io/test_endpoint";

    const service = new ImageKitService(() => createImageKitClient());
    const result = service.getAuthParameters();

    expect(typeof result.token).toBe("string");
    expect(result.token.length).toBeGreaterThan(0);
    expect(typeof result.expire).toBe("number");
    expect(result.expire).toBeGreaterThan(Math.floor(Date.now() / 1000));
    expect(typeof result.signature).toBe("string");
    expect(result.signature.length).toBeGreaterThan(0);
    expect(Object.keys(result).sort()).toEqual(["expire", "signature", "token"]);
  });
});
