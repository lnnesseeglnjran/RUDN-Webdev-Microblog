import { Router } from "express";
import {
  getPosts,
  getPostById,
  createPostHandler,
  updatePostHandler,
  deletePostHandler,
} from "../controllers/posts.controller.ts";
import { validateCreatePost, validateUpdatePost } from "../middleware/validatePost.ts";

const router = Router();

router.get("/", getPosts);
router.get("/:id", getPostById);
router.post("/", validateCreatePost, createPostHandler);
router.patch("/:id", validateUpdatePost, updatePostHandler);
router.delete("/:id", deletePostHandler);

export const postsRouter = router;
