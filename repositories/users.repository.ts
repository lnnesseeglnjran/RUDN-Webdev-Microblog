import { pool } from "../db/pool.ts";
import type { User, UserRow } from "../types/user.ts";

function toUser(row: UserRow): User {
  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name,
    createdAt: row.created_at.toISOString(),
  };
}

export async function findAll(): Promise<User[]> {
  const result = await pool.query<UserRow>("SELECT * FROM users ORDER BY id ASC");
  return result.rows.map(toUser);
}

export async function findById(id: number): Promise<User | null> {
  const result = await pool.query<UserRow>("SELECT * FROM users WHERE id = $1", [id]);
  return result.rows.length > 0 ? toUser(result.rows[0]) : null;
}

export async function create(email: string, displayName: string): Promise<User> {
  const result = await pool.query<UserRow>(
    "INSERT INTO users (email, display_name) VALUES ($1, $2) RETURNING *",
    [email, displayName],
  );
  return toUser(result.rows[0]);
}

export async function update(
  id: number,
  fields: { email?: string; displayName?: string },
): Promise<User | null> {
  const sets: string[] = [];
  const values: (string | number)[] = [];
  let index = 1;

  if (fields.email !== undefined) {
    sets.push(`email = $${index}`);
    values.push(fields.email);
    index += 1;
  }
  if (fields.displayName !== undefined) {
    sets.push(`display_name = $${index}`);
    values.push(fields.displayName);
    index += 1;
  }

  values.push(id);
  const query = `UPDATE users SET ${sets.join(", ")} WHERE id = $${index} RETURNING *`;
  const result = await pool.query<UserRow>(query, values);
  return result.rows.length > 0 ? toUser(result.rows[0]) : null;
}

export async function remove(id: number): Promise<boolean> {
  const result = await pool.query("DELETE FROM users WHERE id = $1", [id]);
  return (result.rowCount ?? 0) > 0;
}
