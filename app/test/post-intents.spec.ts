import { describe, expect, it } from "vitest";
import { isPostIntent, POST_INTENTS } from "../lib/post-intents";

describe("isPostIntent", () => {
  it("returns true for valid intent strings", () => {
    expect(isPostIntent(POST_INTENTS.create)).toBe(true);
    expect(isPostIntent(POST_INTENTS.postLike)).toBe(true);
    expect(isPostIntent(POST_INTENTS.postUnlike)).toBe(true);
    expect(isPostIntent(POST_INTENTS.update)).toBe(true);
    expect(isPostIntent(POST_INTENTS.delete)).toBe(true);
    expect(isPostIntent(POST_INTENTS.replyCreate)).toBe(true);
    expect(isPostIntent(POST_INTENTS.replyUpdate)).toBe(true);
    expect(isPostIntent(POST_INTENTS.replyDelete)).toBe(true);
    expect(isPostIntent(POST_INTENTS.replyLike)).toBe(true);
    expect(isPostIntent(POST_INTENTS.replyUnlike)).toBe(true);
  });

  it("returns false for unknown, empty, or non-string values", () => {
    expect(isPostIntent(null)).toBe(false);
    expect(isPostIntent("")).toBe(false);
    expect(isPostIntent("unknown")).toBe(false);
    expect(isPostIntent("CREATE")).toBe(false);
    expect(isPostIntent(new File([], "file"))).toBe(false);
  });
});
