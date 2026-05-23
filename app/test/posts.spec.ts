import { describe, expect, it } from "vitest";
import {
  buildVisibleReplyTree,
  parsePostId,
  parseReplyId,
  validateReplyBodyInput,
  validateUpdateInput,
} from "../lib/post.server";

describe("parsePostId", () => {
  it("returns null for invalid ids", () => {
    expect(parsePostId(undefined)).toBeNull();
    expect(parsePostId("abc")).toBeNull();
    expect(parsePostId("0")).toBeNull();
    expect(parsePostId("-1")).toBeNull();
  });

  it("returns integer id for valid input", () => {
    expect(parsePostId("1")).toBe(1);
    expect(parsePostId("42")).toBe(42);
  });
});

describe("validateUpdateInput", () => {
  it("rejects empty title or body", () => {
    expect(validateUpdateInput("", "body")).toEqual({ error: "Title is required" });
    expect(validateUpdateInput("title", "")).toEqual({ error: "Body is required" });
    expect(validateUpdateInput("   ", "body")).toEqual({
      error: "Title is required",
    });
  });

  it("returns trimmed values for valid input", () => {
    expect(validateUpdateInput("  Title  ", "  Body  ")).toEqual({
      title: "Title",
      body: "Body",
    });
  });
});

describe("parseReplyId", () => {
  it("returns null for invalid reply ids", () => {
    expect(parseReplyId(null)).toBeNull();
    expect(parseReplyId("abc")).toBeNull();
    expect(parseReplyId("0")).toBeNull();
    expect(parseReplyId("-3")).toBeNull();
  });

  it("returns integer id for valid reply ids", () => {
    expect(parseReplyId("1")).toBe(1);
    expect(parseReplyId("99")).toBe(99);
  });
});

describe("validateReplyBodyInput", () => {
  it("rejects empty body", () => {
    expect(validateReplyBodyInput("")).toEqual({
      error: "Reply body is required",
    });
  });

  it("rejects bodies longer than limit", () => {
    expect(validateReplyBodyInput("x".repeat(2001))).toEqual({
      error: "Reply body must be 2000 characters or less",
    });
  });

  it("returns trimmed body when valid", () => {
    expect(validateReplyBodyInput("  hello  ")).toEqual({ body: "hello" });
  });
});

describe("buildVisibleReplyTree", () => {
  it("promotes visible descendants when parent is deleted", () => {
    const tree = buildVisibleReplyTree([
      {
        id: 1,
        post_id: 1,
        parent_reply_id: null,
        body: "deleted parent",
        likes: 0,
        liked_by_current_user: false,
        author_id: 1,
        deleted_at: "2026-01-01T00:00:00Z",
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-01T00:00:00Z",
      },
      {
        id: 2,
        post_id: 1,
        parent_reply_id: 1,
        body: "visible child",
        likes: 0,
        liked_by_current_user: false,
        author_id: 1,
        deleted_at: null,
        created_at: "2026-01-01T00:01:00Z",
        updated_at: "2026-01-01T00:01:00Z",
      },
    ]);

    expect(tree).toHaveLength(1);
    expect(tree[0]?.id).toBe(2);
    expect(tree[0]?.parent_reply_id).toBeNull();
  });
});
