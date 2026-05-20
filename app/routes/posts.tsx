import type { Route } from "./+types/posts";
import { PostList } from "../components/PostList";
import { listPosts } from "../lib/post.server";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Posts" }, { name: "description", content: "Post list" }];
}

export async function loader({ context }: Route.LoaderArgs) {
  const posts = await listPosts(context.cloudflare.env.DB);
  return { posts };
}

export default function PostsPage({ loaderData }: Route.ComponentProps) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold">Posts</h1>
      <PostList posts={loaderData.posts} />
    </main>
  );
}
