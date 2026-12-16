import * as usersRepository from "../repositories/users.repository.ts";
import type { User } from "../types/user.ts";

export async function getAllUsers(): Promise<User[]> {
  return usersRepository.findAll();
}

export async function getUserById(id: number): Promise<User | null> {
  return usersRepository.findById(id);
}

export async function createUser(email: string, displayName: string): Promise<User> {
  return usersRepository.create(email, displayName);
}

export async function updateUser(
  id: number,
  fields: { email?: string; displayName?: string },
): Promise<User | null> {
  return usersRepository.update(id, fields);
}

export async function deleteUser(id: number): Promise<boolean> {
  return usersRepository.remove(id);
}
