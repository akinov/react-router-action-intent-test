export type Reply = {
  id: number;
  post_id: number;
  parent_reply_id: number | null;
  body: string;
  likes: number;
  liked_by_current_user: boolean;
  author_id: number;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
};

export type ReplyTreeNode = Omit<Reply, "deleted_at"> & {
  children: ReplyTreeNode[];
};
