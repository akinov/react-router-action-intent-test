import { useFetcher } from "react-router";
import { POST_INTENTS } from "../lib/post-intents";

type LikeButtonProps = {
  postId: number;
  likes: number;
  likedByCurrentUser: boolean;
};

export function LikeButton({ postId, likes, likedByCurrentUser }: LikeButtonProps) {
  const fetcher = useFetcher();
  const isSubmitting = fetcher.state !== "idle";
  const pendingIntent = fetcher.formData?.get("intent");
  const isLiking = pendingIntent === POST_INTENTS.postLike && isSubmitting;
  const isUnliking = pendingIntent === POST_INTENTS.postUnlike && isSubmitting;
  const optimisticLikes = isLiking
    ? likes + 1
    : isUnliking
      ? Math.max(likes - 1, 0)
      : likes;
  const optimisticLiked = isLiking ? true : isUnliking ? false : likedByCurrentUser;
  const nextIntent = likedByCurrentUser
    ? POST_INTENTS.postUnlike
    : POST_INTENTS.postLike;

  return (
    <fetcher.Form method="post" action={`/posts/${postId}`}>
      <input type="hidden" name="intent" value={nextIntent} />
      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded bg-rose-100 px-3 py-1 text-sm font-medium text-rose-800 hover:bg-rose-200 disabled:opacity-50"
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
