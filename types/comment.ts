import type { Author } from "./post.ts";

export interface Comment {
  id: number;
  postId: number;
  body: string;
  author: Author;
  createdAt: string;
}

export interface CommentRow {
  id: number;
  post_id: number;
  body: string;
  author_id: number;
  author_display_name: string;
  created_at: Date;
}
