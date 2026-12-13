import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ImageUpload from "../../src/components/shared/ImageUpload.jsx";
import { apiClient } from "../../src/lib/axios.js";
import {
  IMAGEKIT_UPLOAD_URL,
  imageKitUploadClient,
} from "../../src/lib/imagekit.js";

describe("ImageUpload & ImageKit direct upload", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    if (!URL.createObjectURL) {
      URL.createObjectURL = vi.fn(() => "blob:preview-url");
    } else {
      vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:preview-url");
    }
    if (!URL.revokeObjectURL) {
      URL.revokeObjectURL = vi.fn();
    } else {
      vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    }
  });

  afterEach(() => {
    cleanup();
  });

  it("rejects unsupported file types without calling backend auth or ImageKit", async () => {
    const authSpy = vi.spyOn(apiClient, "get");
    const uploadSpy = vi.spyOn(imageKitUploadClient, "post");

    render(<ImageUpload publicKey="public_test_key" />);

    const input = screen.getByLabelText("Event Image");
    const invalidFile = new File(["hello"], "notes.txt", { type: "text/plain" });

    fireEvent.change(input, { target: { files: [invalidFile] } });

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /Unsupported file type/i,
    );
    expect(authSpy).not.toHaveBeenCalled();
    expect(uploadSpy).not.toHaveBeenCalled();
  });

  it("fetches fresh auth params on every upload and posts FormData directly without Authorization header", async () => {
    const authSpy = vi
      .spyOn(apiClient, "get")
      .mockResolvedValueOnce({
        data: { token: "token-1", expire: 1735689600, signature: "sig-1" },
      })
      .mockResolvedValueOnce({
        data: { token: "token-2", expire: 1735689900, signature: "sig-2" },
      });

    const uploadSpy = vi
      .spyOn(imageKitUploadClient, "post")
      .mockImplementation(async (_url, _formData, config) => {
        config?.onUploadProgress?.({ loaded: 50, total: 100 });
        return {
          data: {
            url: "https://ik.imagekit.io/demo/poster-1.png",
            fileId: "ik_file_1",
            name: "poster-1.png",
          },
        };
      });

    const onChange = vi.fn();
    const user = userEvent.setup();

    render(<ImageUpload publicKey="public_test_key" onChange={onChange} />);

    const input = screen.getByLabelText("Event Image");
    const firstFile = new File(["img-1"], "poster-1.png", { type: "image/png" });
    await user.upload(input, firstFile);

    await waitFor(() => {
      expect(onChange).toHaveBeenCalledWith({
        url: "https://ik.imagekit.io/demo/poster-1.png",
        fileId: "ik_file_1",
        name: "poster-1.png",
        thumbnailUrl: "https://ik.imagekit.io/demo/poster-1.png",
      });
    });

    expect(screen.getByText("Uploaded")).toBeInTheDocument();
    expect(screen.getByText("ID: ik_file_1")).toBeInTheDocument();
    expect(screen.getByAltText("Uploaded preview")).toHaveAttribute(
      "src",
      "https://ik.imagekit.io/demo/poster-1.png",
    );

    // Verify first direct upload request payload & headers
    const [url, formData, config] = uploadSpy.mock.calls[0];
    expect(url).toBe(IMAGEKIT_UPLOAD_URL);
    expect(formData).toBeInstanceOf(FormData);
    expect(formData.get("file")).toBe(firstFile);
    expect(formData.get("fileName")).toBe("poster-1.png");
    expect(formData.get("publicKey")).toBe("public_test_key");
    expect(formData.get("signature")).toBe("sig-1");
    expect(formData.get("expire")).toBe("1735689600");
    expect(formData.get("token")).toBe("token-1");
    expect(config?.headers?.Authorization).toBeUndefined();
    expect(imageKitUploadClient.defaults.headers.common.Authorization).toBeUndefined();

    // Upload a second file to ensure a fresh token is fetched (never reused)
    uploadSpy.mockResolvedValueOnce({
      data: {
        url: "https://ik.imagekit.io/demo/poster-2.png",
        fileId: "ik_file_2",
        name: "poster-2.png",
      },
    });

    const secondFile = new File(["img-2"], "poster-2.png", { type: "image/png" });
    await user.upload(input, secondFile);

    await waitFor(() => {
      expect(onChange).toHaveBeenLastCalledWith(
        expect.objectContaining({
          url: "https://ik.imagekit.io/demo/poster-2.png",
          fileId: "ik_file_2",
        }),
      );
    });

    expect(authSpy).toHaveBeenCalledTimes(2);
    expect(authSpy).toHaveBeenNthCalledWith(1, "/imagekit-auth");
    expect(authSpy).toHaveBeenNthCalledWith(2, "/imagekit-auth");
    expect(uploadSpy.mock.calls[1][1].get("token")).toBe("token-2");

    // Verify remove resets uploaded asset
    await user.click(screen.getByRole("button", { name: "Remove image" }));
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it("displays an error alert if ImageKit upload fails", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValueOnce({
      data: { token: "token-err", expire: 1735689600, signature: "sig-err" },
    });
    vi.spyOn(imageKitUploadClient, "post").mockRejectedValueOnce(
      new Error("ImageKit upload rejected"),
    );

    const user = userEvent.setup();
    render(<ImageUpload publicKey="public_test_key" />);

    const input = screen.getByLabelText("Event Image");
    const file = new File(["img"], "poster.png", { type: "image/png" });
    await user.upload(input, file);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "ImageKit upload rejected",
    );
  });
});
