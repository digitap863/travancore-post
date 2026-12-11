import { Router } from "express";
import {
  createPodcastHandler,
  deletePodcastHandler,
  getAdminPodcastHandler,
  listAdminPodcastsHandler,
  publishPodcastHandler,
  unpublishPodcastHandler,
  updatePodcastHandler,
  youtubePreviewHandler,
} from "../../controllers/admin/podcast.controller.js";
import { requireAuth, requireRole } from "../../middleware/auth.js";
import { validateBody } from "../../middleware/validate.js";
import {
  createPodcastSchema,
  updatePodcastSchema,
  youtubePreviewSchema,
} from "../../schemas/podcast.schema.js";

const router = Router();

router.use(requireAuth, requireRole("admin"));

router.post(
  "/youtube-preview",
  validateBody(youtubePreviewSchema),
  youtubePreviewHandler,
);
router.post("/", validateBody(createPodcastSchema), createPodcastHandler);
router.get("/", listAdminPodcastsHandler);
router.get("/:id", getAdminPodcastHandler);
router.patch("/:id", validateBody(updatePodcastSchema), updatePodcastHandler);
router.post("/:id/publish", publishPodcastHandler);
router.post("/:id/unpublish", unpublishPodcastHandler);
router.delete("/:id", deletePodcastHandler);

export default router;
