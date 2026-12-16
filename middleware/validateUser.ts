import type { Request, Response, NextFunction } from "express";

function isValidEmail(value: string): boolean {
  if (/\s/.test(value)) return false;
  const parts = value.split("@");
  if (parts.length !== 2) return false;
  return parts[0].length > 0 && parts[1].length > 0;
}

export function validateCreateUser(req: Request, res: Response, next: NextFunction): void {
  const body: unknown = req.body;
  if (typeof body !== "object" || body === null) {
    res.status(400).json({ error: "Тело запроса должно быть объектом" });
    return;
  }

  const record = body as Record<string, unknown>;
  const rawEmail = record.email;
  const rawDisplayName = record.displayName;

  if (typeof rawEmail !== "string" || typeof rawDisplayName !== "string") {
    res.status(400).json({ error: "Поля email и displayName обязательны и должны быть строками" });
    return;
  }

  const email = rawEmail.trim();
  const displayName = rawDisplayName.trim();

  if (!isValidEmail(email)) {
    res.status(400).json({ error: "Некорректный email" });
    return;
  }

  if (displayName.length < 1 || displayName.length > 50) {
    res.status(400).json({ error: "displayName должен быть от 1 до 50 символов" });
    return;
  }

  req.body = { email, displayName };
  next();
}

export function validateUpdateUser(req: Request, res: Response, next: NextFunction): void {
  const body: unknown = req.body;
  if (typeof body !== "object" || body === null) {
    res.status(400).json({ error: "Тело запроса должно быть объектом" });
    return;
  }

  const record = body as Record<string, unknown>;
  const hasEmail = Object.prototype.hasOwnProperty.call(record, "email");
  const hasDisplayName = Object.prototype.hasOwnProperty.call(record, "displayName");

  if (!hasEmail && !hasDisplayName) {
    res.status(400).json({ error: "Нужно передать хотя бы одно поле: email или displayName" });
    return;
  }

  const result: { email?: string; displayName?: string } = {};

  if (hasEmail) {
    const rawEmail = record.email;
    if (typeof rawEmail !== "string") {
      res.status(400).json({ error: "Поле email должно быть строкой" });
      return;
    }
    const email = rawEmail.trim();
    if (!isValidEmail(email)) {
      res.status(400).json({ error: "Некорректный email" });
      return;
    }
    result.email = email;
  }

  if (hasDisplayName) {
    const rawDisplayName = record.displayName;
    if (typeof rawDisplayName !== "string") {
      res.status(400).json({ error: "Поле displayName должно быть строкой" });
      return;
    }
    const displayName = rawDisplayName.trim();
    if (displayName.length < 1 || displayName.length > 50) {
      res.status(400).json({ error: "displayName должен быть от 1 до 50 символов" });
      return;
    }
    result.displayName = displayName;
  }

  req.body = result;
  next();
}
