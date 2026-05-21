import { data } from "react-router";
import type { Route } from "./+types/posts";
import { CreatePostForm } from "../components/CreatePostForm";
import { PostList } from "../components/PostList";
import { handleCreateIntent } from "../lib/post-action-handlers.server";
import { isPostIntent, POST_INTENTS } from "../lib/post-intents";
import { listPosts } from "../lib/post.server";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Posts" }, { name: "description", content: "Post list" }];
}

export async function loader({ context }: Route.LoaderArgs) {
  const posts = await listPosts(context.cloudflare.env.DB);
  return { posts };
}

export async function action({ request, context }: Route.ActionArgs) {
  const formData = await request.formData();
  const intent = formData.get("intent");

  if (!isPostIntent(intent) || intent !== POST_INTENTS.create) {
    return data({ error: "Unknown intent" }, { status: 400 });
  }

  return handleCreateIntent({
    formData,
    db: context.cloudflare.env.DB,
  });
}

export default function PostsPage({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const actionError =
    actionData && "error" in actionData ? actionData.error : undefined;

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold text-gray-900">Posts</h1>
      <CreatePostForm actionError={actionError} />
      <PostList posts={loaderData.posts} />
    </main>
  );
}
