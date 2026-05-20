import { useFetcher } from "react-router";

type LikeButtonProps = {
  postId: number;
  likes: number;
};

export function LikeButton({ postId, likes }: LikeButtonProps) {
  const fetcher = useFetcher();
  const isLiking =
    fetcher.formData?.get("intent") === "like" && fetcher.state !== "idle";
  const optimisticLikes =
    fetcher.formData?.get("intent") === "like" ? likes + 1 : likes;

  return (
    <fetcher.Form method="post" action={`/posts/${postId}`}>
      <input type="hidden" name="intent" value="like" />
      <button
        type="submit"
        disabled={fetcher.state !== "idle"}
        className="rounded bg-rose-100 px-3 py-1 text-sm font-medium text-rose-800 hover:bg-rose-200 disabled:opacity-50"
      >
        {isLiking ? "Liking..." : `Like (${optimisticLikes})`}
      </button>
    </fetcher.Form>
  );
}
