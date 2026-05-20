import type { Post } from "../types/post";
import { CURRENT_USER_ID } from "../types/post";

type D1Database = Env["DB"];

export function parsePostId(raw: string | undefined): number | null {
  const id = Number(raw);
  if (!Number.isInteger(id) || id < 1) {
    return null;
  }
  return id;
}

export function validateUpdateInput(
  title: FormDataEntryValue | null,
  body: FormDataEntryValue | null,
): { title: string; body: string } | { error: string } {
  if (typeof title !== "string" || title.trim().length === 0) {
    return { error: "Title is required" };
  }
  if (typeof body !== "string" || body.trim().length === 0) {
    return { error: "Body is required" };
  }
  return { title: title.trim(), body: body.trim() };
}

export async function createPost(
  db: D1Database,
  input: { title: string; body: string },
): Promise<number | null> {
  const result = await db
    .prepare(
      "INSERT INTO posts (title, body, author_id) VALUES (?, ?, ?)",
    )
    .bind(input.title, input.body, CURRENT_USER_ID)
    .run();
  const id = result.meta.last_row_id;
  return typeof id === "number" && id > 0 ? id : null;
}

export async function listPosts(db: D1Database): Promise<Post[]> {
  const result = await db
    .prepare(
      "SELECT id, title, body, likes, author_id, created_at, updated_at FROM posts ORDER BY id DESC",
    )
    .all<Post>();
  return result.results ?? [];
}

export async function getPost(db: D1Database, id: number): Promise<Post | null> {
  return (
    (await db
      .prepare(
        "SELECT id, title, body, likes, author_id, created_at, updated_at FROM posts WHERE id = ?",
      )
      .bind(id)
      .first<Post>()) ?? null
  );
}

export async function likePost(db: D1Database, id: number): Promise<boolean> {
  const result = await db
    .prepare(
      "UPDATE posts SET likes = likes + 1, updated_at = datetime('now') WHERE id = ?",
    )
    .bind(id)
    .run();
  return (result.meta.changes ?? 0) > 0;
}

export async function updatePost(
  db: D1Database,
  id: number,
  input: { title: string; body: string },
): Promise<boolean> {
  const result = await db
    .prepare(
      "UPDATE posts SET title = ?, body = ?, updated_at = datetime('now') WHERE id = ? AND author_id = ?",
    )
    .bind(input.title, input.body, id, CURRENT_USER_ID)
    .run();
  return (result.meta.changes ?? 0) > 0;
}

export async function deletePost(db: D1Database, id: number): Promise<boolean> {
  const result = await db
    .prepare("DELETE FROM posts WHERE id = ? AND author_id = ?")
    .bind(id, CURRENT_USER_ID)
    .run();
  return (result.meta.changes ?? 0) > 0;
}
