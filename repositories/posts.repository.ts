import { pool } from "../db/pool.ts";
import type { Post, PostRow } from "../types/post.ts";

export interface PostFilters {
  authorId?: number;
  q?: string;
  sort: "new" | "old" | "title";
  limit: number;
  page: number;
}

function toPost(row: PostRow): Post {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    author: {
      id: row.author_id,
      displayName: row.author_display_name,
    },
    commentsCount: Number(row.comments_count),
    createdAt: row.created_at.toISOString(),
  };
}

const BASE_SELECT = `
  SELECT
    p.id,
    p.title,
    p.body,
    p.author_id,
    u.display_name AS author_display_name,
    COALESCE(c.comments_count, 0) AS comments_count,
    p.created_at
  FROM posts p
  JOIN users u ON u.id = p.author_id
  LEFT JOIN (
    SELECT post_id, COUNT(*)::int AS comments_count
    FROM comments
    GROUP BY post_id
  ) c ON c.post_id = p.id
`;

export async function findAll(filters: PostFilters): Promise<Post[]> {
  const conditions: string[] = [];
  const values: (string | number)[] = [];
  let index = 1;

  if (filters.authorId !== undefined) {
    conditions.push(`p.author_id = $${index}`);
    values.push(filters.authorId);
    index += 1;
  }

  if (filters.q !== undefined) {
    conditions.push(`p.title ILIKE $${index}`);
    values.push(`%${filters.q}%`);
    index += 1;
  }

  let query = BASE_SELECT;

  if (conditions.length > 0) {
    query += ` WHERE ${conditions.join(" AND ")}`;
  }

  if (filters.sort === "new") {
    query += " ORDER BY p.created_at DESC, p.id DESC";
  } else if (filters.sort === "old") {
    query += " ORDER BY p.created_at ASC, p.id ASC";
  } else {
    query += " ORDER BY p.title ASC, p.id ASC";
  }

  query += ` LIMIT $${index} OFFSET $${index + 1}`;
  values.push(filters.limit, (filters.page - 1) * filters.limit);

  const result = await pool.query<PostRow>(query, values);
  return result.rows.map(toPost);
}

export async function findById(id: number): Promise<Post | null> {
  const result = await pool.query<PostRow>(
    `${BASE_SELECT} WHERE p.id = $1`,
    [id],
  );
  return result.rows.length > 0 ? toPost(result.rows[0]) : null;
}

export async function create(title: string, body: string, authorId: number): Promise<Post> {
  const inserted = await pool.query<{ id: number }>(
    "INSERT INTO posts (title, body, author_id) VALUES ($1, $2, $3) RETURNING id",
    [title, body, authorId],
  );
  const created = await findById(inserted.rows[0].id);
  if (!created) {
    throw new Error("Не удалось получить созданный пост");
  }
  return created;
}

export async function update(
  id: number,
  fields: { title?: string; body?: string },
): Promise<Post | null> {
  const sets: string[] = [];
  const values: (string | number)[] = [];
  let index = 1;

  if (fields.title !== undefined) {
    sets.push(`title = $${index}`);
    values.push(fields.title);
    index += 1;
  }

  if (fields.body !== undefined) {
    sets.push(`body = $${index}`);
    values.push(fields.body);
    index += 1;
  }

  values.push(id);
  const query = `UPDATE posts SET ${sets.join(", ")} WHERE id = $${index} RETURNING id`;
  const result = await pool.query<{ id: number }>(query, values);
  if (result.rows.length === 0) {
    return null;
  }
  return findById(result.rows[0].id);
}

export async function remove(id: number): Promise<boolean> {
  const result = await pool.query("DELETE FROM posts WHERE id = $1", [id]);
  return (result.rowCount ?? 0) > 0;
}
