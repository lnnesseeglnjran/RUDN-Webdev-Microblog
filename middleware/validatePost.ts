import type { Request, Response, NextFunction } from "express";

export function validateCreatePost(req: Request, res: Response, next: NextFunction): void {
  const body: unknown = req.body;
  if (typeof body !== "object" || body === null) {
    res.status(400).json({ error: "Тело запроса должно быть объектом" });
    return;
  }

  const record = body as Record<string, unknown>;
  const rawTitle = record.title;
  const rawBody = record.body;
  const rawAuthorId = record.authorId;

  if (typeof rawTitle !== "string" || typeof rawBody !== "string") {
    res.status(400).json({ error: "Поля title и body обязательны и должны быть строками" });
    return;
  }

  const title = rawTitle.trim();
  const textBody = rawBody.trim();

  if (title.length < 1 || title.length > 100) {
    res.status(400).json({ error: "title должен быть от 1 до 100 символов" });
    return;
  }

  if (textBody.length < 1 || textBody.length > 5000) {
    res.status(400).json({ error: "body должен быть от 1 до 5000 символов" });
    return;
  }

  if (typeof rawAuthorId !== "number" || !Number.isInteger(rawAuthorId) || rawAuthorId <= 0) {
    res.status(400).json({ error: "authorId должен быть целым положительным числом" });
    return;
  }

  req.body = { title, body: textBody, authorId: rawAuthorId };
  next();
}

export function validateUpdatePost(req: Request, res: Response, next: NextFunction): void {
  const body: unknown = req.body;
  if (typeof body !== "object" || body === null) {
    res.status(400).json({ error: "Тело запроса должно быть объектом" });
    return;
  }

  const record = body as Record<string, unknown>;
  const hasTitle = Object.prototype.hasOwnProperty.call(record, "title");
  const hasBody = Object.prototype.hasOwnProperty.call(record, "body");

  if (!hasTitle && !hasBody) {
    res.status(400).json({ error: "Нужно передать хотя бы одно поле: title или body" });
    return;
  }

  const result: { title?: string; body?: string } = {};

  if (hasTitle) {
    const rawTitle = record.title;
    if (typeof rawTitle !== "string") {
      res.status(400).json({ error: "Поле title должно быть строкой" });
      return;
    }
    const title = rawTitle.trim();
    if (title.length < 1 || title.length > 100) {
      res.status(400).json({ error: "title должен быть от 1 до 100 символов" });
      return;
    }
    result.title = title;
  }

  if (hasBody) {
    const rawBody = record.body;
    if (typeof rawBody !== "string") {
      res.status(400).json({ error: "Поле body должно быть строкой" });
      return;
    }
    const textBody = rawBody.trim();
    if (textBody.length < 1 || textBody.length > 5000) {
      res.status(400).json({ error: "body должен быть от 1 до 5000 символов" });
      return;
    }
    result.body = textBody;
  }

  req.body = result;
  next();
}
