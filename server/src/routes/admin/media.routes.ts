import { Router } from "express";
import { signMediaUploadHandler } from "../../controllers/admin/media.controller.js";
import { requireAuth, requireRole } from "../../middleware/auth.js";
import { validateBody } from "../../middleware/validate.js";
import { signUploadSchema } from "../../schemas/media.schema.js";

const router = Router();

router.use(requireAuth, requireRole("admin", "editor"));

router.post("/sign", validateBody(signUploadSchema), signMediaUploadHandler);

export default router;
