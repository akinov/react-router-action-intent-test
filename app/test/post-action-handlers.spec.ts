import { describe, expect, it, vi, beforeEach } from "vitest";
import {
  handleCreateIntent,
  handleDeleteIntent,
  handleLikeIntent,
  handlePostUnlikeIntent,
  handleReplyCreateIntent,
  handleReplyDeleteIntent,
  handleReplyLikeIntent,
  handleReplyUnlikeIntent,
  handleReplyUpdateIntent,
  handleUpdateIntent,
} from "../lib/post-action-handlers.server";
import * as postServer from "../lib/post.server";

vi.mock("../lib/post.server", () => ({
  createPost: vi.fn(),
  createReply: vi.fn(),
  likePost: vi.fn(),
  unlikePost: vi.fn(),
  likeReply: vi.fn(),
  unlikeReply: vi.fn(),
  updatePost: vi.fn(),
  deletePost: vi.fn(),
  updateReply: vi.fn(),
  deleteReply: vi.fn(),
  parseReplyId: vi.fn(),
  validateUpdateInput: vi.fn(),
  validateReplyBodyInput: vi.fn(),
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
    vi.mocked(postServer.likePost).mockResolvedValue("not_found");

    const result = await handleLikeIntent({ postId: 1, db });

    const dataResult = getDataResult(result);
    expect(dataResult.init?.status).toBe(404);
    expect(dataResult.data).toEqual({ error: "Post not found" });
  });

  it("returns ok when like succeeds", async () => {
    vi.mocked(postServer.likePost).mockResolvedValue("liked");

    const result = await handleLikeIntent({ postId: 1, db });

    expect(result).toEqual({ ok: true, duplicate: false });
  });
});

describe("handlePostUnlikeIntent", () => {
  it("returns 404 when post is not found", async () => {
    vi.mocked(postServer.unlikePost).mockResolvedValue("not_found");

    const result = await handlePostUnlikeIntent({ postId: 1, db });

    const dataResult = getDataResult(result);
    expect(dataResult.init?.status).toBe(404);
    expect(dataResult.data).toEqual({ error: "Post not found" });
  });

  it("returns ok when unlike is duplicate-safe no-op", async () => {
    vi.mocked(postServer.unlikePost).mockResolvedValue("noop");

    const result = await handlePostUnlikeIntent({ postId: 1, db });

    expect(result).toEqual({ ok: true, duplicate: true });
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

describe("reply handlers", () => {
  it("handleReplyCreateIntent returns 400 for invalid parent id", async () => {
    vi.mocked(postServer.validateReplyBodyInput).mockReturnValue({
      body: "reply",
    });
    vi.mocked(postServer.parseReplyId).mockReturnValue(null);

    const result = await handleReplyCreateIntent({
      postId: 1,
      formData: formData({ body: "reply", parentReplyId: "x" }),
      db,
    });

    const dataResult = getDataResult(result);
    expect(dataResult.init?.status).toBe(400);
    expect(dataResult.data).toEqual({ error: "Invalid parent reply id" });
  });

  it("handleReplyUpdateIntent returns 404 when reply missing", async () => {
    vi.mocked(postServer.parseReplyId).mockReturnValue(9);
    vi.mocked(postServer.validateReplyBodyInput).mockReturnValue({
      body: "body",
    });
    vi.mocked(postServer.updateReply).mockResolvedValue(false);

    const result = await handleReplyUpdateIntent({
      formData: formData({ replyId: "9", body: "body" }),
      db,
    });

    const dataResult = getDataResult(result);
    expect(dataResult.init?.status).toBe(404);
    expect(dataResult.data).toEqual({ error: "Reply not found" });
  });

  it("handleReplyDeleteIntent returns ok on success", async () => {
    vi.mocked(postServer.parseReplyId).mockReturnValue(2);
    vi.mocked(postServer.deleteReply).mockResolvedValue(true);

    const result = await handleReplyDeleteIntent({
      formData: formData({ replyId: "2" }),
      db,
    });

    expect(result).toEqual({ ok: true });
  });

  it("handleReplyLikeIntent returns 404 when reply missing", async () => {
    vi.mocked(postServer.parseReplyId).mockReturnValue(3);
    vi.mocked(postServer.likeReply).mockResolvedValue("not_found");

    const result = await handleReplyLikeIntent({
      formData: formData({ replyId: "3" }),
      db,
    });

    const dataResult = getDataResult(result);
    expect(dataResult.init?.status).toBe(404);
  });

  it("handleReplyUnlikeIntent returns duplicate true for no-op", async () => {
    vi.mocked(postServer.parseReplyId).mockReturnValue(3);
    vi.mocked(postServer.unlikeReply).mockResolvedValue("noop");

    const result = await handleReplyUnlikeIntent({
      formData: formData({ replyId: "3" }),
      db,
    });

    expect(result).toEqual({ ok: true, duplicate: true });
  });
});
