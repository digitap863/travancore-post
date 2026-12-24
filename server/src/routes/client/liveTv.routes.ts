import { Router } from "express";
import { getPublicLiveTvHandler } from "../../controllers/client/liveTv.controller.js";

const router = Router();

router.get("/", getPublicLiveTvHandler);

export default router;
