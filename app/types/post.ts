export type Post = {
  id: number;
  title: string;
  body: string;
  likes: number;
  liked_by_current_user: boolean;
  reply_count: number;
  author_id: number;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
};

export const CURRENT_USER_ID = 1;
