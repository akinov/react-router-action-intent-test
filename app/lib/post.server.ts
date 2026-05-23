import type { Post } from "../types/post";
import type { Reply, ReplyTreeNode } from "../types/reply";
import { CURRENT_USER_ID } from "../types/post";

type D1Database = Env["DB"];

export function parsePostId(raw: string | undefined): number | null {
  const id = Number(raw);
  if (!Number.isInteger(id) || id < 1) {
    return null;
  }
  return id;
}

export function parseReplyId(raw: FormDataEntryValue | null): number | null {
  if (typeof raw !== "string") {
    return null;
  }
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
      `SELECT
        p.id,
        p.title,
        p.body,
        p.likes,
        EXISTS(
          SELECT 1
          FROM post_likes pl
          WHERE pl.post_id = p.id AND pl.user_id = ?
        ) AS liked_by_current_user,
        (
          SELECT COUNT(*)
          FROM replies r
          WHERE r.post_id = p.id AND r.deleted_at IS NULL
        ) AS reply_count,
        p.author_id,
        p.deleted_at,
        p.created_at,
        p.updated_at
      FROM posts p
      WHERE p.deleted_at IS NULL
      ORDER BY p.id DESC`,
    )
    .bind(CURRENT_USER_ID)
    .all<Post>();
  return result.results ?? [];
}

export async function getPost(db: D1Database, id: number): Promise<Post | null> {
  return (
    (await db
      .prepare(
        `SELECT
          p.id,
          p.title,
          p.body,
          p.likes,
          EXISTS(
            SELECT 1
            FROM post_likes pl
            WHERE pl.post_id = p.id AND pl.user_id = ?
          ) AS liked_by_current_user,
          (
            SELECT COUNT(*)
            FROM replies r
            WHERE r.post_id = p.id AND r.deleted_at IS NULL
          ) AS reply_count,
          p.author_id,
          p.deleted_at,
          p.created_at,
          p.updated_at
        FROM posts p
        WHERE p.id = ? AND p.deleted_at IS NULL`,
      )
      .bind(CURRENT_USER_ID, id)
      .first<Post>()) ?? null
  );
}

type LikeResult = "liked" | "duplicate" | "not_found";
type UnlikeResult = "unliked" | "noop" | "not_found";

async function isVisiblePost(db: D1Database, id: number): Promise<boolean> {
  const post = await db
    .prepare("SELECT id FROM posts WHERE id = ? AND deleted_at IS NULL")
    .bind(id)
    .first<{ id: number }>();
  return Boolean(post);
}

export async function likePost(db: D1Database, id: number): Promise<LikeResult> {
  if (!(await isVisiblePost(db, id))) {
    return "not_found";
  }

  const inserted = await db
    .prepare("INSERT OR IGNORE INTO post_likes (post_id, user_id) VALUES (?, ?)")
    .bind(id, CURRENT_USER_ID)
    .run();

  if ((inserted.meta.changes ?? 0) === 0) {
    return "duplicate";
  }

  await db
    .prepare(
      "UPDATE posts SET likes = likes + 1, updated_at = datetime('now') WHERE id = ?",
    )
    .bind(id)
    .run();
  return "liked";
}

export async function unlikePost(
  db: D1Database,
  id: number,
): Promise<UnlikeResult> {
  if (!(await isVisiblePost(db, id))) {
    return "not_found";
  }

  const removed = await db
    .prepare("DELETE FROM post_likes WHERE post_id = ? AND user_id = ?")
    .bind(id, CURRENT_USER_ID)
    .run();

  if ((removed.meta.changes ?? 0) === 0) {
    return "noop";
  }

  await db
    .prepare(
      "UPDATE posts SET likes = MAX(likes - 1, 0), updated_at = datetime('now') WHERE id = ?",
    )
    .bind(id)
    .run();
  return "unliked";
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
    .prepare(
      "UPDATE posts SET deleted_at = datetime('now'), updated_at = datetime('now') WHERE id = ? AND author_id = ? AND deleted_at IS NULL",
    )
    .bind(id, CURRENT_USER_ID)
    .run();
  return (result.meta.changes ?? 0) > 0;
}

export function validateReplyBodyInput(
  body: FormDataEntryValue | null,
): { body: string } | { error: string } {
  if (typeof body !== "string" || body.trim().length === 0) {
    return { error: "Reply body is required" };
  }
  const trimmed = body.trim();
  if (trimmed.length > 2000) {
    return { error: "Reply body must be 2000 characters or less" };
  }
  return { body: trimmed };
}

async function resolveReplyParent(
  db: D1Database,
  postId: number,
  parentReplyId: number | null,
): Promise<number | null | "invalid_parent"> {
  if (parentReplyId === null) {
    return null;
  }

  const parent = await db
    .prepare(
      "SELECT id FROM replies WHERE id = ? AND post_id = ? AND deleted_at IS NULL",
    )
    .bind(parentReplyId, postId)
    .first<{ id: number }>();

  if (!parent) {
    return "invalid_parent";
  }

  return parentReplyId;
}

export async function createReply(
  db: D1Database,
  input: {
    postId: number;
    parentReplyId: number | null;
    body: string;
  },
): Promise<number | null | "invalid_parent" | "post_not_found"> {
  if (!(await isVisiblePost(db, input.postId))) {
    return "post_not_found";
  }

  const resolvedParent = await resolveReplyParent(
    db,
    input.postId,
    input.parentReplyId,
  );
  if (resolvedParent === "invalid_parent") {
    return "invalid_parent";
  }

  const result = await db
    .prepare(
      "INSERT INTO replies (post_id, parent_reply_id, body, author_id) VALUES (?, ?, ?, ?)",
    )
    .bind(input.postId, resolvedParent, input.body, CURRENT_USER_ID)
    .run();

  const id = result.meta.last_row_id;
  return typeof id === "number" && id > 0 ? id : null;
}

export async function updateReply(
  db: D1Database,
  input: { replyId: number; body: string },
): Promise<boolean> {
  const result = await db
    .prepare(
      "UPDATE replies SET body = ?, updated_at = datetime('now') WHERE id = ? AND author_id = ? AND deleted_at IS NULL",
    )
    .bind(input.body, input.replyId, CURRENT_USER_ID)
    .run();
  return (result.meta.changes ?? 0) > 0;
}

export async function deleteReply(
  db: D1Database,
  replyId: number,
): Promise<boolean> {
  const result = await db
    .prepare(
      "UPDATE replies SET deleted_at = datetime('now'), updated_at = datetime('now') WHERE id = ? AND author_id = ? AND deleted_at IS NULL",
    )
    .bind(replyId, CURRENT_USER_ID)
    .run();
  return (result.meta.changes ?? 0) > 0;
}

async function isVisibleReply(db: D1Database, replyId: number): Promise<boolean> {
  const reply = await db
    .prepare(
      `SELECT r.id
      FROM replies r
      JOIN posts p ON p.id = r.post_id
      WHERE r.id = ? AND r.deleted_at IS NULL AND p.deleted_at IS NULL`,
    )
    .bind(replyId)
    .first<{ id: number }>();
  return Boolean(reply);
}

export async function likeReply(
  db: D1Database,
  replyId: number,
): Promise<LikeResult> {
  if (!(await isVisibleReply(db, replyId))) {
    return "not_found";
  }

  const inserted = await db
    .prepare("INSERT OR IGNORE INTO reply_likes (reply_id, user_id) VALUES (?, ?)")
    .bind(replyId, CURRENT_USER_ID)
    .run();

  if ((inserted.meta.changes ?? 0) === 0) {
    return "duplicate";
  }

  await db
    .prepare(
      "UPDATE replies SET likes = likes + 1, updated_at = datetime('now') WHERE id = ?",
    )
    .bind(replyId)
    .run();
  return "liked";
}

export async function unlikeReply(
  db: D1Database,
  replyId: number,
): Promise<UnlikeResult> {
  if (!(await isVisibleReply(db, replyId))) {
    return "not_found";
  }

  const removed = await db
    .prepare("DELETE FROM reply_likes WHERE reply_id = ? AND user_id = ?")
    .bind(replyId, CURRENT_USER_ID)
    .run();

  if ((removed.meta.changes ?? 0) === 0) {
    return "noop";
  }

  await db
    .prepare(
      "UPDATE replies SET likes = MAX(likes - 1, 0), updated_at = datetime('now') WHERE id = ?",
    )
    .bind(replyId)
    .run();
  return "unliked";
}

export async function listRepliesForPost(
  db: D1Database,
  postId: number,
): Promise<Reply[]> {
  const result = await db
    .prepare(
      `SELECT
        r.id,
        r.post_id,
        r.parent_reply_id,
        r.body,
        r.likes,
        EXISTS(
          SELECT 1
          FROM reply_likes rl
          WHERE rl.reply_id = r.id AND rl.user_id = ?
        ) AS liked_by_current_user,
        r.author_id,
        r.deleted_at,
        r.created_at,
        r.updated_at
      FROM replies r
      WHERE r.post_id = ?
      ORDER BY r.created_at ASC, r.id ASC`,
    )
    .bind(CURRENT_USER_ID, postId)
    .all<Reply>();
  return result.results ?? [];
}

export function buildVisibleReplyTree(replies: Reply[]): ReplyTreeNode[] {
  const byId = new Map<number, Reply>(replies.map((reply) => [reply.id, reply]));
  const visibleReplies = replies.filter((reply) => reply.deleted_at === null);

  const grouped = new Map<number | null, Reply[]>();

  for (const reply of visibleReplies) {
    let effectiveParentId = reply.parent_reply_id;

    while (effectiveParentId !== null) {
      const parent = byId.get(effectiveParentId);
      if (!parent) {
        effectiveParentId = null;
        break;
      }
      if (parent.deleted_at === null) {
        break;
      }
      effectiveParentId = parent.parent_reply_id;
    }

    const siblings = grouped.get(effectiveParentId) ?? [];
    siblings.push({ ...reply, parent_reply_id: effectiveParentId });
    grouped.set(effectiveParentId, siblings);
  }

  const buildNodes = (parentId: number | null): ReplyTreeNode[] => {
    const children = grouped.get(parentId) ?? [];
    return children.map((reply) => ({
      id: reply.id,
      post_id: reply.post_id,
      parent_reply_id: reply.parent_reply_id,
      body: reply.body,
      likes: reply.likes,
      liked_by_current_user: reply.liked_by_current_user,
      author_id: reply.author_id,
      created_at: reply.created_at,
      updated_at: reply.updated_at,
      children: buildNodes(reply.id),
    }));
  };

  return buildNodes(null);
}
