import { Router } from "express";
import { getPublicHomeSectionsHandler } from "../../controllers/client/homeSection.controller.js";

const router = Router();

router.get("/", getPublicHomeSectionsHandler);

export default router;
