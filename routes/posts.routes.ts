import { Router } from "express";
import {
  getPosts,
  getPostById,
  createPostHandler,
  updatePostHandler,
  deletePostHandler,
} from "../controllers/posts.controller.ts";
import {
  getCommentsByPost,
  createCommentHandler,
} from "../controllers/comments.controller.ts";
import { validateCreatePost, validateUpdatePost } from "../middleware/validatePost.ts";
import { validateCreateComment } from "../middleware/validateComment.ts";

const router = Router();

router.get("/", getPosts);
router.get("/:postId/comments", getCommentsByPost);
router.post("/:postId/comments", validateCreateComment, createCommentHandler);
router.get("/:id", getPostById);
router.post("/", validateCreatePost, createPostHandler);
router.patch("/:id", validateUpdatePost, updatePostHandler);
router.delete("/:id", deletePostHandler);

export const postsRouter = router;
