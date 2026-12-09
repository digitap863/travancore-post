import { Router } from "express";
import {
  getPublicTagHandler,
  listPublicTagsHandler,
} from "../controllers/tag.controller.js";

const router = Router();

router.get("/", listPublicTagsHandler);
router.get("/:slug", getPublicTagHandler);

export default router;
