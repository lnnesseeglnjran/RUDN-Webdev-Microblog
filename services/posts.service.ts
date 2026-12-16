import * as postsRepository from "../repositories/posts.repository.ts";
import type { PostFilters } from "../repositories/posts.repository.ts";
import type { Post } from "../types/post.ts";

export async function getAllPosts(filters: PostFilters): Promise<Post[]> {
  return postsRepository.findAll(filters);
}

export async function getPostById(id: number): Promise<Post | null> {
  return postsRepository.findById(id);
}

export async function createPost(title: string, body: string, authorId: number): Promise<Post> {
  return postsRepository.create(title, body, authorId);
}

export async function updatePost(
  id: number,
  fields: { title?: string; body?: string },
): Promise<Post | null> {
  return postsRepository.update(id, fields);
}

export async function deletePost(id: number): Promise<boolean> {
  return postsRepository.remove(id);
}
