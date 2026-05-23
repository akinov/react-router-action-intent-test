import { Form, useFetcher, useNavigation } from "react-router";
import { POST_INTENTS } from "../lib/post-intents";
import type { Post } from "../types/post";
import { LikeButton } from "./LikeButton";
import { ReplyThread } from "./ReplyThread";
import type { ReplyTreeNode } from "../types/reply";

type PostDetailProps = {
  post: Post;
  replyTree: ReplyTreeNode[];
  actionError?: string;
};

export function PostDetail({ post, replyTree, actionError }: PostDetailProps) {
  const navigation = useNavigation();
  const deleteFetcher = useFetcher();
  const isUpdating =
    navigation.state === "submitting" &&
    navigation.formData?.get("intent") === POST_INTENTS.update;
  const isDeleting =
    deleteFetcher.state !== "idle" &&
    deleteFetcher.formData?.get("intent") === POST_INTENTS.delete;

  return (
    <article className="space-y-6">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{post.title}</h1>
          <p className="mt-2 text-sm text-gray-500">
            Author ID: {post.author_id} · Likes: {post.likes} · Replies:{" "}
            {post.reply_count}
          </p>
        </div>
        <LikeButton
          postId={post.id}
          likes={post.likes}
          likedByCurrentUser={post.liked_by_current_user}
        />
      </header>

      {actionError ? (
        <p className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">
          {actionError}
        </p>
      ) : null}

      <Form
        method="post"
        className="space-y-4 rounded-lg border border-gray-200 bg-white p-4 text-gray-900"
      >
        <input type="hidden" name="intent" value={POST_INTENTS.update} />
        <div>
          <label
            htmlFor="title"
            className="mb-1 block text-sm font-medium text-gray-900"
          >
            Title
          </label>
          <input
            id="title"
            name="title"
            defaultValue={post.title}
            required
            className="w-full rounded border border-gray-300 bg-white px-3 py-2 text-gray-900"
          />
        </div>
        <div>
          <label
            htmlFor="body"
            className="mb-1 block text-sm font-medium text-gray-900"
          >
            Body
          </label>
          <textarea
            id="body"
            name="body"
            defaultValue={post.body}
            required
            rows={6}
            className="w-full rounded border border-gray-300 bg-white px-3 py-2 text-gray-900"
          />
        </div>
        <button
          type="submit"
          disabled={isUpdating}
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {isUpdating ? "Saving..." : "Save changes"}
        </button>
      </Form>

      <deleteFetcher.Form method="post">
        <input type="hidden" name="intent" value={POST_INTENTS.delete} />
        <button
          type="submit"
          disabled={isDeleting}
          className="rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700 disabled:opacity-50"
        >
          {isDeleting ? "Deleting..." : "Delete post"}
        </button>
      </deleteFetcher.Form>

      <ReplyThread postId={post.id} replies={replyTree} actionError={actionError} />
    </article>
  );
}
