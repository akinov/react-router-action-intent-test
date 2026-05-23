import { useFetcher } from "react-router";
import { POST_INTENTS } from "../lib/post-intents";

type ReplyLikeButtonProps = {
  postId: number;
  replyId: number;
  likes: number;
  likedByCurrentUser: boolean;
};

export function ReplyLikeButton({
  postId,
  replyId,
  likes,
  likedByCurrentUser,
}: ReplyLikeButtonProps) {
  const fetcher = useFetcher();
  const isSubmitting = fetcher.state !== "idle";
  const pendingIntent = fetcher.formData?.get("intent");
  const isLiking = pendingIntent === POST_INTENTS.replyLike && isSubmitting;
  const isUnliking = pendingIntent === POST_INTENTS.replyUnlike && isSubmitting;
  const optimisticLikes = isLiking
    ? likes + 1
    : isUnliking
      ? Math.max(likes - 1, 0)
      : likes;
  const optimisticLiked = isLiking ? true : isUnliking ? false : likedByCurrentUser;
  const nextIntent = likedByCurrentUser
    ? POST_INTENTS.replyUnlike
    : POST_INTENTS.replyLike;

  return (
    <fetcher.Form method="post" action={`/posts/${postId}`}>
      <input type="hidden" name="intent" value={nextIntent} />
      <input type="hidden" name="replyId" value={replyId} />
      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded bg-rose-100 px-2 py-1 text-xs font-medium text-rose-800 hover:bg-rose-200 disabled:opacity-50"
      >
        {isLiking
          ? "Liking..."
          : isUnliking
            ? "Unliking..."
            : `${optimisticLiked ? "Unlike" : "Like"} (${optimisticLikes})`}
      </button>
    </fetcher.Form>
  );
}
