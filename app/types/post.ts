export type Post = {
  id: number;
  title: string;
  body: string;
  likes: number;
  author_id: number;
  created_at: string;
  updated_at: string;
};

export const CURRENT_USER_ID = 1;
