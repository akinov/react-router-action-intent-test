import { describe, expect, it, vi, beforeEach } from "vitest";
import {
  handleCreateIntent,
  handleDeleteIntent,
  handleLikeIntent,
  handleUpdateIntent,
} from "../lib/post-action-handlers.server";
import * as postServer from "../lib/post.server";

vi.mock("../lib/post.server", () => ({
  createPost: vi.fn(),
  likePost: vi.fn(),
  updatePost: vi.fn(),
  deletePost: vi.fn(),
  validateUpdateInput: vi.fn(),
}));

const db = {} as Env["DB"];

function formData(entries: Record<string, string>) {
  const fd = new FormData();
  for (const [key, value] of Object.entries(entries)) {
    fd.set(key, value);
  }
  return fd;
}

type DataResult = { data: unknown; init: ResponseInit | null };

function isDataResult(result: unknown): result is DataResult {
  return (
    typeof result === "object" &&
    result !== null &&
    "data" in result &&
    "init" in result
  );
}

function getDataResult(result: unknown): DataResult {
  expect(isDataResult(result)).toBe(true);
  return result as DataResult;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("handleCreateIntent", () => {
  it("returns 400 when validation fails", async () => {
    vi.mocked(postServer.validateUpdateInput).mockReturnValue({
      error: "Title is required",
    });

    const result = await handleCreateIntent({
      formData: formData({ title: "", body: "body" }),
      db,
    });

    const dataResult = getDataResult(result);
    expect(dataResult.init?.status).toBe(400);
    expect(dataResult.data).toEqual({ error: "Title is required" });
  });

  it("returns 500 when createPost fails", async () => {
    vi.mocked(postServer.validateUpdateInput).mockReturnValue({
      title: "Title",
      body: "Body",
    });
    vi.mocked(postServer.createPost).mockResolvedValue(null);

    const result = await handleCreateIntent({
      formData: formData({ title: "Title", body: "Body" }),
      db,
    });

    const dataResult = getDataResult(result);
    expect(dataResult.init?.status).toBe(500);
    expect(dataResult.data).toEqual({ error: "Failed to create post" });
  });

  it("redirects to the new post on success", async () => {
    vi.mocked(postServer.validateUpdateInput).mockReturnValue({
      title: "Title",
      body: "Body",
    });
    vi.mocked(postServer.createPost).mockResolvedValue(42);

    const result = await handleCreateIntent({
      formData: formData({ title: "Title", body: "Body" }),
      db,
    });

    expect(result).toBeInstanceOf(Response);
    expect((result as Response).status).toBe(302);
    expect((result as Response).headers.get("Location")).toBe("/posts/42");
  });
});

describe("handleLikeIntent", () => {
  it("returns 404 when post is not found", async () => {
    vi.mocked(postServer.likePost).mockResolvedValue(false);

    const result = await handleLikeIntent({ postId: 1, db });

    const dataResult = getDataResult(result);
    expect(dataResult.init?.status).toBe(404);
    expect(dataResult.data).toEqual({ error: "Post not found" });
  });

  it("returns ok when like succeeds", async () => {
    vi.mocked(postServer.likePost).mockResolvedValue(true);

    const result = await handleLikeIntent({ postId: 1, db });

    expect(result).toEqual({ ok: true });
  });
});

describe("handleUpdateIntent", () => {
  it("returns 400 when validation fails", async () => {
    vi.mocked(postServer.validateUpdateInput).mockReturnValue({
      error: "Body is required",
    });

    const result = await handleUpdateIntent({
      postId: 1,
      formData: formData({ title: "Title", body: "" }),
      db,
    });

    const dataResult = getDataResult(result);
    expect(dataResult.init?.status).toBe(400);
    expect(dataResult.data).toEqual({ error: "Body is required" });
  });

  it("returns 404 when post is not found", async () => {
    vi.mocked(postServer.validateUpdateInput).mockReturnValue({
      title: "Title",
      body: "Body",
    });
    vi.mocked(postServer.updatePost).mockResolvedValue(false);

    const result = await handleUpdateIntent({
      postId: 1,
      formData: formData({ title: "Title", body: "Body" }),
      db,
    });

    const dataResult = getDataResult(result);
    expect(dataResult.init?.status).toBe(404);
    expect(dataResult.data).toEqual({ error: "Post not found" });
  });

  it("returns ok when update succeeds", async () => {
    vi.mocked(postServer.validateUpdateInput).mockReturnValue({
      title: "Title",
      body: "Body",
    });
    vi.mocked(postServer.updatePost).mockResolvedValue(true);

    const result = await handleUpdateIntent({
      postId: 1,
      formData: formData({ title: "Title", body: "Body" }),
      db,
    });

    expect(result).toEqual({ ok: true });
  });
});

describe("handleDeleteIntent", () => {
  it("returns 404 when post is not found", async () => {
    vi.mocked(postServer.deletePost).mockResolvedValue(false);

    const result = await handleDeleteIntent({ postId: 1, db });

    const dataResult = getDataResult(result);
    expect(dataResult.init?.status).toBe(404);
    expect(dataResult.data).toEqual({ error: "Post not found" });
  });

  it("redirects to posts list on success", async () => {
    vi.mocked(postServer.deletePost).mockResolvedValue(true);

    const result = await handleDeleteIntent({ postId: 1, db });

    expect(result).toBeInstanceOf(Response);
    expect((result as Response).status).toBe(302);
    expect((result as Response).headers.get("Location")).toBe("/posts");
  });
});
