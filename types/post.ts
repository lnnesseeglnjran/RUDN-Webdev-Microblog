export interface Author {
  id: number;
  displayName: string;
}

export interface Post {
  id: number;
  title: string;
  body: string;
  author: Author;
  commentsCount: number;
  createdAt: string;
}

export interface PostRow {
  id: number;
  title: string;
  body: string;
  author_id: number;
  author_display_name: string;
  comments_count: string | number;
  created_at: Date;
}
