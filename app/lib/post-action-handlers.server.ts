import { data, redirect } from "react-router";
import {
  createPost,
  createReply,
  deletePost,
  deleteReply,
  likePost,
  likeReply,
  parseReplyId,
  unlikePost,
  unlikeReply,
  updateReply,
  updatePost,
  validateReplyBodyInput,
  validateUpdateInput,
} from "./post.server";

type D1Database = Env["DB"];

export async function handleCreateIntent({
  formData,
  db,
}: {
  formData: FormData;
  db: D1Database;
}) {
  const validated = validateUpdateInput(
    formData.get("title"),
    formData.get("body"),
  );
  if ("error" in validated) {
    return data({ error: validated.error }, { status: 400 });
  }

  const postId = await createPost(db, validated);
  if (postId === null) {
    return data({ error: "Failed to create post" }, { status: 500 });
  }

  return redirect(`/posts/${postId}`);
}

export async function handleLikeIntent({
  postId,
  db,
}: {
  postId: number;
  db: D1Database;
}) {
  const result = await likePost(db, postId);
  if (result === "not_found") {
    return data({ error: "Post not found" }, { status: 404 });
  }
  return { ok: true, duplicate: result === "duplicate" };
}

export async function handlePostUnlikeIntent({
  postId,
  db,
}: {
  postId: number;
  db: D1Database;
}) {
  const result = await unlikePost(db, postId);
  if (result === "not_found") {
    return data({ error: "Post not found" }, { status: 404 });
  }
  return { ok: true, duplicate: result === "noop" };
}

export async function handleUpdateIntent({
  postId,
  formData,
  db,
}: {
  postId: number;
  formData: FormData;
  db: D1Database;
}) {
  const validated = validateUpdateInput(
    formData.get("title"),
    formData.get("body"),
  );
  if ("error" in validated) {
    return data({ error: validated.error }, { status: 400 });
  }

  const updated = await updatePost(db, postId, validated);
  if (!updated) {
    return data({ error: "Post not found" }, { status: 404 });
  }
  return { ok: true };
}

export async function handleDeleteIntent({
  postId,
  db,
}: {
  postId: number;
  db: D1Database;
}) {
  const deleted = await deletePost(db, postId);
  if (!deleted) {
    return data({ error: "Post not found" }, { status: 404 });
  }
  return redirect("/posts");
}

export async function handleReplyCreateIntent({
  postId,
  formData,
  db,
}: {
  postId: number;
  formData: FormData;
  db: D1Database;
}) {
  const validated = validateReplyBodyInput(formData.get("body"));
  if ("error" in validated) {
    return data({ error: validated.error }, { status: 400 });
  }

  const rawParentReplyId = formData.get("parentReplyId");
  let parentReplyId: number | null = null;
  if (rawParentReplyId !== null && String(rawParentReplyId).length > 0) {
    parentReplyId = parseReplyId(rawParentReplyId);
    if (parentReplyId === null) {
      return data({ error: "Invalid parent reply id" }, { status: 400 });
    }
  }

  const created = await createReply(db, {
    postId,
    parentReplyId,
    body: validated.body,
  });

  if (created === "post_not_found") {
    return data({ error: "Post not found" }, { status: 404 });
  }
  if (created === "invalid_parent") {
    return data({ error: "Parent reply not found" }, { status: 404 });
  }
  if (created === null) {
    return data({ error: "Failed to create reply" }, { status: 500 });
  }

  return { ok: true, replyId: created };
}

function parseRequiredReplyId(formData: FormData): number | null {
  return parseReplyId(formData.get("replyId"));
}

export async function handleReplyUpdateIntent({
  formData,
  db,
}: {
  formData: FormData;
  db: D1Database;
}) {
  const replyId = parseRequiredReplyId(formData);
  if (replyId === null) {
    return data({ error: "Invalid reply id" }, { status: 400 });
  }

  const validated = validateReplyBodyInput(formData.get("body"));
  if ("error" in validated) {
    return data({ error: validated.error }, { status: 400 });
  }

  const updated = await updateReply(db, { replyId, body: validated.body });
  if (!updated) {
    return data({ error: "Reply not found" }, { status: 404 });
  }

  return { ok: true };
}

export async function handleReplyDeleteIntent({
  formData,
  db,
}: {
  formData: FormData;
  db: D1Database;
}) {
  const replyId = parseRequiredReplyId(formData);
  if (replyId === null) {
    return data({ error: "Invalid reply id" }, { status: 400 });
  }

  const deleted = await deleteReply(db, replyId);
  if (!deleted) {
    return data({ error: "Reply not found" }, { status: 404 });
  }

  return { ok: true };
}

export async function handleReplyLikeIntent({
  formData,
  db,
}: {
  formData: FormData;
  db: D1Database;
}) {
  const replyId = parseRequiredReplyId(formData);
  if (replyId === null) {
    return data({ error: "Invalid reply id" }, { status: 400 });
  }

  const result = await likeReply(db, replyId);
  if (result === "not_found") {
    return data({ error: "Reply not found" }, { status: 404 });
  }

  return { ok: true, duplicate: result === "duplicate" };
}

export async function handleReplyUnlikeIntent({
  formData,
  db,
}: {
  formData: FormData;
  db: D1Database;
}) {
  const replyId = parseRequiredReplyId(formData);
  if (replyId === null) {
    return data({ error: "Invalid reply id" }, { status: 400 });
  }

  const result = await unlikeReply(db, replyId);
  if (result === "not_found") {
    return data({ error: "Reply not found" }, { status: 404 });
  }

  return { ok: true, duplicate: result === "noop" };
}
