import { Router } from "express";
import {
  getHomePodcastsHandler,
  getPublicPodcastHandler,
  listPublicPodcastsHandler,
} from "../../controllers/client/podcast.controller.js";

const router = Router();

router.get("/", listPublicPodcastsHandler);
router.get("/home", getHomePodcastsHandler);
router.get("/:slug", getPublicPodcastHandler);

export default router;
