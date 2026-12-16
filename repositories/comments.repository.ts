import { pool } from "../db/pool.ts";
import type { Comment, CommentRow } from "../types/comment.ts";

function toComment(row: CommentRow): Comment {
  return {
    id: row.id,
    postId: row.post_id,
    body: row.body,
    author: {
      id: row.author_id,
      displayName: row.author_display_name,
    },
    createdAt: row.created_at.toISOString(),
  };
}

const BASE_SELECT = `
  SELECT
    c.id,
    c.post_id,
    c.body,
    c.author_id,
    u.display_name AS author_display_name,
    c.created_at
  FROM comments c
  JOIN users u ON u.id = c.author_id
`;

export async function findByPostId(postId: number): Promise<Comment[]> {
  const result = await pool.query<CommentRow>(
    `${BASE_SELECT} WHERE c.post_id = $1 ORDER BY c.created_at ASC, c.id ASC`,
    [postId],
  );
  return result.rows.map(toComment);
}

export async function findById(id: number): Promise<Comment | null> {
  const result = await pool.query<CommentRow>(
    `${BASE_SELECT} WHERE c.id = $1`,
    [id],
  );
  return result.rows.length > 0 ? toComment(result.rows[0]) : null;
}

export async function create(postId: number, body: string, authorId: number): Promise<Comment> {
  const inserted = await pool.query<{ id: number }>(
    "INSERT INTO comments (body, post_id, author_id) VALUES ($1, $2, $3) RETURNING id",
    [body, postId, authorId],
  );
  const created = await findById(inserted.rows[0].id);
  if (!created) {
    throw new Error("Не удалось получить созданный комментарий");
  }
  return created;
}

export async function update(id: number, body: string): Promise<Comment | null> {
  const result = await pool.query<{ id: number }>(
    "UPDATE comments SET body = $1 WHERE id = $2 RETURNING id",
    [body, id],
  );
  if (result.rows.length === 0) {
    return null;
  }
  return findById(result.rows[0].id);
}

export async function remove(id: number): Promise<boolean> {
  const result = await pool.query("DELETE FROM comments WHERE id = $1", [id]);
  return (result.rowCount ?? 0) > 0;
}
