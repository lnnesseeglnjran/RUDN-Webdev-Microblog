import type { Request, Response, NextFunction } from "express";
import * as commentsService from "../services/comments.service.ts";
import * as postsService from "../services/posts.service.ts";

function parsePositiveInt(value: unknown): number | null {
  if (typeof value !== "string") return null;
  if (!/^[1-9]\d*$/.test(value)) return null;
  return Number(value);
}

export async function getCommentsByPost(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const postId = parsePositiveInt(req.params.postId);
    if (postId === null) {
      res.status(400).json({ error: "Некорректный postId" });
      return;
    }

    const post = await postsService.getPostById(postId);
    if (!post) {
      res.status(404).json({ error: "Пост не найден" });
      return;
    }

    const comments = await commentsService.getCommentsByPostId(postId);
    res.json(comments);
  } catch (error) {
    next(error);
  }
}

export async function createCommentHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const postId = parsePositiveInt(req.params.postId);
    if (postId === null) {
      res.status(400).json({ error: "Некорректный postId" });
      return;
    }

    const post = await postsService.getPostById(postId);
    if (!post) {
      res.status(404).json({ error: "Пост не найден" });
      return;
    }

    const { body, authorId } = req.body as { body: string; authorId: number };
    const comment = await commentsService.createComment(postId, body, authorId);
    res.status(201).json(comment);
  } catch (error) {
    next(error);
  }
}

export async function updateCommentHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = parsePositiveInt(req.params.id);
    if (id === null) {
      res.status(400).json({ error: "Некорректный id комментария" });
      return;
    }

    const existing = await commentsService.getCommentById(id);
    if (!existing) {
      res.status(404).json({ error: "Комментарий не найден" });
      return;
    }

    const { body } = req.body as { body: string };
    const updated = await commentsService.updateComment(id, body);
    if (!updated) {
      res.status(404).json({ error: "Комментарий не найден" });
      return;
    }

    res.json(updated);
  } catch (error) {
    next(error);
  }
}

export async function deleteCommentHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = parsePositiveInt(req.params.id);
    if (id === null) {
      res.status(400).json({ error: "Некорректный id комментария" });
      return;
    }

    const deleted = await commentsService.deleteComment(id);
    if (!deleted) {
      res.status(404).json({ error: "Комментарий не найден" });
      return;
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
