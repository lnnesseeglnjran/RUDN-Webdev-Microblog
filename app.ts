import express from "express";
import type { Request, Response, NextFunction } from "express";
import { usersRouter } from "./routes/users.routes.ts";
import { postsRouter } from "./routes/posts.routes.ts";
import { commentsRouter } from "./routes/comments.routes.ts";

interface ErrorWithCode {
  code?: string;
}

export const app = express();

app.use(express.json());
app.use("/users", usersRouter);
app.use("/posts", postsRouter);
app.use("/comments", commentsRouter);

app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: "Маршрут не найден" });
});

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  const code =
    typeof err === "object" && err !== null && "code" in err
      ? (err as ErrorWithCode).code
      : undefined;

  if (code === "23505") {
    res.status(409).json({ error: "Email уже занят" });
    return;
  }

  if (code === "23503") {
    res.status(400).json({ error: "Указанный пользователь не существует" });
    return;
  }

  console.error(err);
  res.status(500).json({ error: "Внутренняя ошибка сервера" });
});
