import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock auth
vi.mock("~/server/auth", () => ({
  auth: vi.fn(),
}));

// Mock S3Client
const mockSend = vi.fn().mockResolvedValue({});
vi.mock("@aws-sdk/client-s3", () => {
  return {
    S3Client: class {
      send = mockSend;
    },
    PutObjectCommand: class {
      constructor(public input: unknown) {}
    },
  };
});

// Mock env
vi.mock("~/env", () => ({
  env: {
    R2_ENDPOINT: "https://r2.example.com",
    R2_ACCESS_KEY: "test-key",
    R2_SECRET_KEY: "test-secret",
    R2_BUCKET_NAME: "test-bucket",
    R2_PUBLIC_URL: "https://cdn.example.com",
  },
}));

import { auth } from "~/server/auth";
const mockedAuth = vi.mocked(auth);

describe("Upload API Route (Story 1.4, AC #5)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects unauthenticated requests with 401", async () => {
    mockedAuth.mockResolvedValue(null as never);

    const { POST } = await import("~/app/api/upload/route");
    const formData = new FormData();
    formData.append("file", new File(["test"], "test.jpg", { type: "image/jpeg" }));

    const request = new Request("http://localhost/api/upload", {
      method: "POST",
      body: formData,
    });

    const response = await POST(request);
    expect(response.status).toBe(401);
    const json = await response.json();
    expect(json.error).toBe("Unauthorized");
  });

  it("rejects request with no file with 400", async () => {
    mockedAuth.mockResolvedValue({
      user: { id: "user-1", email: "test@test.com", role: "buyer" },
      expires: "2099-01-01",
    } as never);

    const { POST } = await import("~/app/api/upload/route");
    const formData = new FormData();

    const request = new Request("http://localhost/api/upload", {
      method: "POST",
      body: formData,
    });

    const response = await POST(request);
    expect(response.status).toBe(400);
    const json = await response.json();
    expect(json.error).toBe("No file provided");
  });

  it("rejects files exceeding 10MB", async () => {
    mockedAuth.mockResolvedValue({
      user: { id: "user-1", email: "test@test.com", role: "buyer" },
      expires: "2099-01-01",
    } as never);

    const { POST } = await import("~/app/api/upload/route");

    // Create a mock request with a large file
    // (jsdom FormData serialization truncates large files, so we mock formData)
    const bigBuffer = new ArrayBuffer(11 * 1024 * 1024);
    const mockFile = {
      name: "big.jpg",
      type: "image/jpeg",
      size: 11 * 1024 * 1024,
      arrayBuffer: () => Promise.resolve(bigBuffer),
    };
    const mockFormData = new Map([["file", mockFile]]);

    const request = {
      formData: () => Promise.resolve({ get: (key: string) => mockFormData.get(key) }),
    } as unknown as Request;

    const response = await POST(request);
    expect(response.status).toBe(400);
    const json = await response.json();
    expect(json.error).toBe("Максимальний розмір 10МБ");
  });

  it("rejects unsupported file types", async () => {
    mockedAuth.mockResolvedValue({
      user: { id: "user-1", email: "test@test.com", role: "buyer" },
      expires: "2099-01-01",
    } as never);

    const { POST } = await import("~/app/api/upload/route");
    const formData = new FormData();
    formData.append(
      "file",
      new File(["test"], "test.exe", { type: "application/x-msdownload" }),
    );

    const request = new Request("http://localhost/api/upload", {
      method: "POST",
      body: formData,
    });

    const response = await POST(request);
    expect(response.status).toBe(400);
    const json = await response.json();
    expect(json.error).toBe("Підтримуються JPG, PNG, WebP, PDF");
  });

  it("uploads valid file and returns URL + key", async () => {
    mockedAuth.mockResolvedValue({
      user: { id: "user-123", email: "test@test.com", role: "buyer" },
      expires: "2099-01-01",
    } as never);

    const { POST } = await import("~/app/api/upload/route");
    const formData = new FormData();
    formData.append(
      "file",
      new File(["jpeg-data"], "photo.jpg", { type: "image/jpeg" }),
    );

    const request = new Request("http://localhost/api/upload", {
      method: "POST",
      body: formData,
    });

    const response = await POST(request);
    expect(response.status).toBe(200);
    const json = await response.json();
    expect(json.url).toBeDefined();
    expect(json.key).toContain("seller-docs/user-123/");
    expect(typeof json.key).toBe("string");
  });

  it("accepts PDF files", async () => {
    mockedAuth.mockResolvedValue({
      user: { id: "user-1", email: "test@test.com", role: "buyer" },
      expires: "2099-01-01",
    } as never);

    const { POST } = await import("~/app/api/upload/route");
    const formData = new FormData();
    formData.append(
      "file",
      new File(["pdf-data"], "doc.pdf", { type: "application/pdf" }),
    );

    const request = new Request("http://localhost/api/upload", {
      method: "POST",
      body: formData,
    });

    const response = await POST(request);
    expect(response.status).toBe(200);
  });
});
