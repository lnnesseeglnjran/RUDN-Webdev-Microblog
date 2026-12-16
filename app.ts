import express from "express";
import type { Request, Response, NextFunction } from "express";

export const app = express();

app.use(express.json());

app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: "Маршрут не найден" });
});

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Внутренняя ошибка сервера" });
});
