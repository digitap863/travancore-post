import { Router } from "express";
import {
  createUserHandler,
  createUserSchema,
  deleteUserHandler,
  getUserHandler,
  listUsersHandler,
  updateUserHandler,
  updateUserSchema,
} from "../controllers/adminUser.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";

const router = Router();

router.use(requireAuth, requireRole("admin"));

router.get("/", listUsersHandler);
router.post("/", validateBody(createUserSchema), createUserHandler);
router.get("/:id", getUserHandler);
router.patch("/:id", validateBody(updateUserSchema), updateUserHandler);
router.delete("/:id", deleteUserHandler);

export default router;
