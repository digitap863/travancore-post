import { Router } from "express";
import {
  getPublicEventHandler,
  listPublicEventsHandler,
} from "../../controllers/client/event.controller.js";

const router = Router();

router.get("/", listPublicEventsHandler);
router.get("/:slug", getPublicEventHandler);

export default router;
