import { describe, expect, it } from "vitest";
import {
  parsePostId,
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
