import { Link, data } from "react-router";
import type { Route } from "./+types/posts.$postId";
import { PostDetail } from "../components/PostDetail";
import {
  handleDeleteIntent,
  handleLikeIntent,
  handlePostUnlikeIntent,
  handleReplyCreateIntent,
  handleReplyDeleteIntent,
  handleReplyLikeIntent,
  handleReplyUnlikeIntent,
  handleReplyUpdateIntent,
  handleUpdateIntent,
} from "../lib/post-action-handlers.server";
import { isPostIntent, POST_INTENTS } from "../lib/post-intents";
import {
  buildVisibleReplyTree,
  getPost,
  listRepliesForPost,
  parsePostId,
} from "../lib/post.server";

export function meta({ loaderData }: Route.MetaArgs) {
  return [
    { title: loaderData?.post.title ?? "Post" },
    { name: "description", content: "Post detail" },
  ];
}

export async function loader({ params, context }: Route.LoaderArgs) {
  const postId = parsePostId(params.postId);
  if (postId === null) {
    throw data("Invalid post id", { status: 400 });
  }

  const post = await getPost(context.cloudflare.env.DB, postId);
  if (!post) {
    throw data("Post not found", { status: 404 });
  }

  const replies = await listRepliesForPost(context.cloudflare.env.DB, postId);
  const replyTree = buildVisibleReplyTree(replies);

  return { post, replyTree };
}

export async function action({ request, params, context }: Route.ActionArgs) {
  const postId = parsePostId(params.postId);
  if (postId === null) {
    return data({ error: "Invalid post id" }, { status: 400 });
  }

  const formData = await request.formData();
  const intent = formData.get("intent");
  if (!isPostIntent(intent)) {
    return data({ error: "Unknown intent" }, { status: 400 });
  }

  const db = context.cloudflare.env.DB;

  switch (intent) {
    case POST_INTENTS.postLike:
      return handleLikeIntent({ postId, db });
    case POST_INTENTS.postUnlike:
      return handlePostUnlikeIntent({ postId, db });
    case POST_INTENTS.update:
      return handleUpdateIntent({ postId, formData, db });
    case POST_INTENTS.delete:
      return handleDeleteIntent({ postId, db });
    case POST_INTENTS.replyCreate:
      return handleReplyCreateIntent({ postId, formData, db });
    case POST_INTENTS.replyUpdate:
      return handleReplyUpdateIntent({ formData, db });
    case POST_INTENTS.replyDelete:
      return handleReplyDeleteIntent({ formData, db });
    case POST_INTENTS.replyLike:
      return handleReplyLikeIntent({ formData, db });
    case POST_INTENTS.replyUnlike:
      return handleReplyUnlikeIntent({ formData, db });
    default:
      return data({ error: "Unknown intent" }, { status: 400 });
  }
}

export default function PostDetailPage({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const actionError =
    actionData && "error" in actionData ? actionData.error : undefined;

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <p className="mb-4">
        <Link to="/posts" className="text-blue-700 hover:underline">
          ← Back to posts
        </Link>
      </p>
      <PostDetail
        post={loaderData.post}
        replyTree={loaderData.replyTree}
        actionError={actionError}
      />
    </main>
  );
}
