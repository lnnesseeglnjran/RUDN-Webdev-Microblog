import * as commentsRepository from "../repositories/comments.repository.ts";
import type { Comment } from "../types/comment.ts";

export async function getCommentsByPostId(postId: number): Promise<Comment[]> {
  return commentsRepository.findByPostId(postId);
}

export async function getCommentById(id: number): Promise<Comment | null> {
  return commentsRepository.findById(id);
}

export async function createComment(postId: number, body: string, authorId: number): Promise<Comment> {
  return commentsRepository.create(postId, body, authorId);
}

export async function updateComment(id: number, body: string): Promise<Comment | null> {
  return commentsRepository.update(id, body);
}

export async function deleteComment(id: number): Promise<boolean> {
  return commentsRepository.remove(id);
}
