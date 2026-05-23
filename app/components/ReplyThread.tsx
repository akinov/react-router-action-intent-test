import { Form, useNavigation } from "react-router";
import { POST_INTENTS } from "../lib/post-intents";
import type { ReplyTreeNode } from "../types/reply";
import { ReplyLikeButton } from "./ReplyLikeButton";

type ReplyThreadProps = {
  postId: number;
  replies: ReplyTreeNode[];
  actionError?: string;
};

type ReplyItemProps = {
  postId: number;
  reply: ReplyTreeNode;
};

function ReplyItem({ postId, reply }: ReplyItemProps) {
  const navigation = useNavigation();
  const currentIntent = navigation.formData?.get("intent");
  const currentReplyId = navigation.formData?.get("replyId");
  const currentParentReplyId = navigation.formData?.get("parentReplyId");
  const isSubmitting = navigation.state === "submitting";

  const isUpdating =
    isSubmitting &&
    currentIntent === POST_INTENTS.replyUpdate &&
    currentReplyId === String(reply.id);
  const isDeleting =
    isSubmitting &&
    currentIntent === POST_INTENTS.replyDelete &&
    currentReplyId === String(reply.id);
  const isReplying =
    isSubmitting &&
    currentIntent === POST_INTENTS.replyCreate &&
    currentParentReplyId === String(reply.id);

  return (
    <li className="space-y-3">
      <article className="rounded border border-gray-200 bg-white p-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <p className="text-sm text-gray-700">{reply.body}</p>
          <ReplyLikeButton
            postId={postId}
            replyId={reply.id}
            likes={reply.likes}
            likedByCurrentUser={reply.liked_by_current_user}
          />
        </div>
        <p className="mt-2 text-xs text-gray-500">Author ID: {reply.author_id}</p>

        <div className="mt-3 space-y-2">
          <Form method="post" action={`/posts/${postId}`} className="space-y-2">
            <input type="hidden" name="intent" value={POST_INTENTS.replyUpdate} />
            <input type="hidden" name="replyId" value={reply.id} />
            <textarea
              name="body"
              defaultValue={reply.body}
              required
              minLength={1}
              maxLength={2000}
              rows={3}
              className="w-full rounded border border-gray-300 bg-white px-2 py-1 text-sm text-gray-900"
            />
            <button
              type="submit"
              disabled={isUpdating}
              className="rounded bg-blue-600 px-3 py-1 text-xs text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {isUpdating ? "Saving..." : "Save reply"}
            </button>
          </Form>

          <Form method="post" action={`/posts/${postId}`}>
            <input type="hidden" name="intent" value={POST_INTENTS.replyDelete} />
            <input type="hidden" name="replyId" value={reply.id} />
            <button
              type="submit"
              disabled={isDeleting}
              className="rounded bg-red-600 px-3 py-1 text-xs text-white hover:bg-red-700 disabled:opacity-50"
            >
              {isDeleting ? "Deleting..." : "Delete reply"}
            </button>
          </Form>
        </div>

        <Form method="post" action={`/posts/${postId}`} className="mt-3 space-y-2">
          <input type="hidden" name="intent" value={POST_INTENTS.replyCreate} />
          <input type="hidden" name="parentReplyId" value={reply.id} />
          <textarea
            name="body"
            required
            minLength={1}
            maxLength={2000}
            rows={2}
            className="w-full rounded border border-gray-300 bg-white px-2 py-1 text-sm text-gray-900"
            placeholder="Write a nested reply"
          />
          <button
            type="submit"
            disabled={isReplying}
            className="rounded bg-green-600 px-3 py-1 text-xs text-white hover:bg-green-700 disabled:opacity-50"
          >
            {isReplying ? "Replying..." : "Reply"}
          </button>
        </Form>
      </article>

      {reply.children.length > 0 ? (
        <ul className="ml-6 space-y-3 border-l border-gray-200 pl-3">
          {reply.children.map((childReply) => (
            <ReplyItem key={childReply.id} postId={postId} reply={childReply} />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

export function ReplyThread({ postId, replies, actionError }: ReplyThreadProps) {
  const navigation = useNavigation();
  const isCreatingRootReply =
    navigation.state === "submitting" &&
    navigation.formData?.get("intent") === POST_INTENTS.replyCreate &&
    !navigation.formData?.get("parentReplyId");

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold text-gray-900">Replies</h2>

      {actionError ? (
        <p className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">
          {actionError}
        </p>
      ) : null}

      <Form method="post" action={`/posts/${postId}`} className="space-y-2">
        <input type="hidden" name="intent" value={POST_INTENTS.replyCreate} />
        <textarea
          name="body"
          required
          minLength={1}
          maxLength={2000}
          rows={3}
          className="w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
          placeholder="Write a reply"
        />
        <button
          type="submit"
          disabled={isCreatingRootReply}
          className="rounded bg-green-600 px-4 py-2 text-white hover:bg-green-700 disabled:opacity-50"
        >
          {isCreatingRootReply ? "Posting..." : "Post reply"}
        </button>
      </Form>

      {replies.length === 0 ? (
        <p className="text-sm text-gray-600">No replies yet.</p>
      ) : (
        <ul className="space-y-3">
          {replies.map((reply) => (
            <ReplyItem key={reply.id} postId={postId} reply={reply} />
          ))}
        </ul>
      )}
    </section>
  );
}
