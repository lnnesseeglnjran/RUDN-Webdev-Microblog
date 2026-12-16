import type { Request, Response, NextFunction } from "express";
import * as postsService from "../services/posts.service.ts";
import type { PostFilters } from "../repositories/posts.repository.ts";

function parsePositiveInt(value: unknown): number | null {
  if (typeof value !== "string") return null;
  if (!/^[1-9]\d*$/.test(value)) return null;
  return Number(value);
}

function parseLimit(value: unknown): number | null {
  if (typeof value !== "string") return null;
  if (!/^[1-9]\d*$/.test(value)) return null;
  const num = Number(value);
  if (num < 1 || num > 50) return null;
  return num;
}

export async function getPosts(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const filters: PostFilters = { sort: "new", limit: 10, page: 1 };

    const rawAuthorId = req.query.authorId;
    if (rawAuthorId !== undefined) {
      const authorId = parsePositiveInt(rawAuthorId);
      if (authorId === null) {
        res.status(400).json({ error: "Параметр authorId должен быть целым положительным числом" });
        return;
      }
      filters.authorId = authorId;
    }

    const rawQ = req.query.q;
    if (rawQ !== undefined) {
      if (typeof rawQ !== "string") {
        res.status(400).json({ error: "Параметр q должен быть строкой" });
        return;
      }
      const trimmed = rawQ.trim();
      if (trimmed.length > 0) {
        filters.q = trimmed;
      }
    }

    const rawSort = req.query.sort;
    if (rawSort !== undefined) {
      if (
        typeof rawSort !== "string" ||
        (rawSort !== "new" && rawSort !== "old" && rawSort !== "title")
      ) {
        res.status(400).json({ error: "Параметр sort должен быть new, old или title" });
        return;
      }
      filters.sort = rawSort;
    }

    const rawLimit = req.query.limit;
    if (rawLimit !== undefined) {
      const limit = parseLimit(rawLimit);
      if (limit === null) {
        res.status(400).json({ error: "Параметр limit должен быть целым числом от 1 до 50" });
        return;
      }
      filters.limit = limit;
    }

    const rawPage = req.query.page;
    if (rawPage !== undefined) {
      const page = parsePositiveInt(rawPage);
      if (page === null) {
        res.status(400).json({ error: "Параметр page должен быть целым положительным числом" });
        return;
      }
      filters.page = page;
    }

    const posts = await postsService.getAllPosts(filters);
    res.json(posts);
  } catch (error) {
    next(error);
  }
}

export async function getPostById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = parsePositiveInt(req.params.id);
    if (id === null) {
      res.status(400).json({ error: "Некорректный id поста" });
      return;
    }

    const post = await postsService.getPostById(id);
    if (!post) {
      res.status(404).json({ error: "Пост не найден" });
      return;
    }

    res.json(post);
  } catch (error) {
    next(error);
  }
}

export async function createPostHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { title, body, authorId } = req.body as { title: string; body: string; authorId: number };
    const post = await postsService.createPost(title, body, authorId);
    res.status(201).json(post);
  } catch (error) {
    next(error);
  }
}

export async function updatePostHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = parsePositiveInt(req.params.id);
    if (id === null) {
      res.status(400).json({ error: "Некорректный id поста" });
      return;
    }

    const existing = await postsService.getPostById(id);
    if (!existing) {
      res.status(404).json({ error: "Пост не найден" });
      return;
    }

    const fields = req.body as { title?: string; body?: string };
    const updated = await postsService.updatePost(id, fields);
    if (!updated) {
      res.status(404).json({ error: "Пост не найден" });
      return;
    }

    res.json(updated);
  } catch (error) {
    next(error);
  }
}

export async function deletePostHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = parsePositiveInt(req.params.id);
    if (id === null) {
      res.status(400).json({ error: "Некорректный id поста" });
      return;
    }

    const deleted = await postsService.deletePost(id);
    if (!deleted) {
      res.status(404).json({ error: "Пост не найден" });
      return;
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
