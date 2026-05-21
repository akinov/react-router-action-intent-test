import { data, redirect } from "react-router";
import {
  createPost,
  deletePost,
  likePost,
  updatePost,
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
  const updated = await likePost(db, postId);
  if (!updated) {
    return data({ error: "Post not found" }, { status: 404 });
  }
  return { ok: true };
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
