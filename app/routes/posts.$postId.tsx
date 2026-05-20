import { Link, data, redirect } from "react-router";
import type { Route } from "./+types/posts.$postId";
import { PostDetail } from "../components/PostDetail";
import {
  deletePost,
  getPost,
  likePost,
  parsePostId,
  updatePost,
  validateUpdateInput,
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

  return { post };
}

export async function action({ request, params, context }: Route.ActionArgs) {
  const postId = parsePostId(params.postId);
  if (postId === null) {
    return data({ error: "Invalid post id" }, { status: 400 });
  }

  const formData = await request.formData();
  const intent = formData.get("intent");
  const db = context.cloudflare.env.DB;

  switch (intent) {
    case "like": {
      const updated = await likePost(db, postId);
      if (!updated) {
        return data({ error: "Post not found" }, { status: 404 });
      }
      return { ok: true };
    }
    case "update": {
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
    case "delete": {
      const deleted = await deletePost(db, postId);
      if (!deleted) {
        return data({ error: "Post not found" }, { status: 404 });
      }
      return redirect("/posts");
    }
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
      <PostDetail post={loaderData.post} actionError={actionError} />
    </main>
  );
}
