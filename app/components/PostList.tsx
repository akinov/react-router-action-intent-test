import { Link } from "react-router";
import type { Post } from "../types/post";
import { LikeButton } from "./LikeButton";

type PostListProps = {
  posts: Post[];
};

export function PostList({ posts }: PostListProps) {
  if (posts.length === 0) {
    return <p className="text-gray-700">No posts yet. Create one above.</p>;
  }

  return (
    <ul className="space-y-4">
      {posts.map((post) => (
        <li
          key={post.id}
          className="rounded-lg border border-gray-200 bg-white p-4 text-gray-900 shadow-sm"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">
                <Link
                  to={`/posts/${post.id}`}
                  className="text-blue-700 hover:underline"
                >
                  {post.title}
                </Link>
              </h2>
              <p className="mt-2 text-gray-700 line-clamp-2">{post.body}</p>
              <p className="mt-2 text-xs text-gray-500">
                Author ID: {post.author_id} · Replies: {post.reply_count}
              </p>
            </div>
            <LikeButton
              postId={post.id}
              likes={post.likes}
              likedByCurrentUser={post.liked_by_current_user}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
