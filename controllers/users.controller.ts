import type { Request, Response, NextFunction } from "express";
import * as usersService from "../services/users.service.ts";

function parseId(value: string | string[] | undefined): number | null {
  if (typeof value !== "string") return null;
  if (!/^[1-9]\d*$/.test(value)) return null;
  return Number(value);
}

export async function getUsers(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const users = await usersService.getAllUsers();
    res.json(users);
  } catch (error) {
    next(error);
  }
}

export async function getUserById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = parseId(req.params.id);
    if (id === null) {
      res.status(400).json({ error: "Некорректный id пользователя" });
      return;
    }

    const user = await usersService.getUserById(id);
    if (!user) {
      res.status(404).json({ error: "Пользователь не найден" });
      return;
    }

    res.json(user);
  } catch (error) {
    next(error);
  }
}

export async function createUserHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, displayName } = req.body as { email: string; displayName: string };
    const user = await usersService.createUser(email, displayName);
    res.status(201).json(user);
  } catch (error) {
    next(error);
  }
}

export async function updateUserHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = parseId(req.params.id);
    if (id === null) {
      res.status(400).json({ error: "Некорректный id пользователя" });
      return;
    }

    const fields = req.body as { email?: string; displayName?: string };
    const existing = await usersService.getUserById(id);
    if (!existing) {
      res.status(404).json({ error: "Пользователь не найден" });
      return;
    }

    const updated = await usersService.updateUser(id, fields);
    if (!updated) {
      res.status(404).json({ error: "Пользователь не найден" });
      return;
    }

    res.json(updated);
  } catch (error) {
    next(error);
  }
}

export async function deleteUserHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = parseId(req.params.id);
    if (id === null) {
      res.status(400).json({ error: "Некорректный id пользователя" });
      return;
    }

    const deleted = await usersService.deleteUser(id);
    if (!deleted) {
      res.status(404).json({ error: "Пользователь не найден" });
      return;
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
