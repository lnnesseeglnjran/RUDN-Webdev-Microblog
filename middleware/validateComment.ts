import type { Request, Response, NextFunction } from "express";

export function validateCreateComment(req: Request, res: Response, next: NextFunction): void {
  const body: unknown = req.body;
  if (typeof body !== "object" || body === null) {
    res.status(400).json({ error: "Тело запроса должно быть объектом" });
    return;
  }

  const record = body as Record<string, unknown>;
  const rawBody = record.body;
  const rawAuthorId = record.authorId;

  if (typeof rawBody !== "string") {
    res.status(400).json({ error: "Поле body обязательно и должно быть строкой" });
    return;
  }

  const text = rawBody.trim();
  if (text.length < 1 || text.length > 1000) {
    res.status(400).json({ error: "body должен быть от 1 до 1000 символов" });
    return;
  }

  if (typeof rawAuthorId !== "number" || !Number.isInteger(rawAuthorId) || rawAuthorId <= 0) {
    res.status(400).json({ error: "authorId должен быть целым положительным числом" });
    return;
  }

  req.body = { body: text, authorId: rawAuthorId };
  next();
}

export function validateUpdateComment(req: Request, res: Response, next: NextFunction): void {
  const body: unknown = req.body;
  if (typeof body !== "object" || body === null) {
    res.status(400).json({ error: "Тело запроса должно быть объектом" });
    return;
  }

  const record = body as Record<string, unknown>;
  const rawBody = record.body;

  if (typeof rawBody !== "string") {
    res.status(400).json({ error: "Поле body обязательно и должно быть строкой" });
    return;
  }

  const text = rawBody.trim();
  if (text.length < 1 || text.length > 1000) {
    res.status(400).json({ error: "body должен быть от 1 до 1000 символов" });
    return;
  }

  req.body = { body: text };
  next();
}
