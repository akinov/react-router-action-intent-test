import { data, redirect } from "react-router";
import type { Route } from "./+types/posts";
import { CreatePostForm } from "../components/CreatePostForm";
import { PostList } from "../components/PostList";
import {
  createPost,
  listPosts,
  validateUpdateInput,
} from "../lib/post.server";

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

  if (intent !== "create") {
    return data({ error: "Unknown intent" }, { status: 400 });
  }

  const validated = validateUpdateInput(
    formData.get("title"),
    formData.get("body"),
  );
  if ("error" in validated) {
    return data({ error: validated.error }, { status: 400 });
  }

  const postId = await createPost(context.cloudflare.env.DB, validated);
  if (postId === null) {
    return data({ error: "Failed to create post" }, { status: 500 });
  }

  return redirect(`/posts/${postId}`);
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
