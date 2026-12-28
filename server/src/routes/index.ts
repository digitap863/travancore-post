import { Router, type Request, type Response } from "express";
import mongoose from "mongoose";
import adminAdRoutes from "./admin/ad.routes.js";
import adminArticleRoutes from "./admin/article.routes.js";
import adminCategoryRoutes from "./admin/category.routes.js";
import adminContactRoutes from "./admin/contact.routes.js";
import adminDashboardRoutes from "./admin/dashboard.routes.js";
import adminEventRoutes from "./admin/event.routes.js";
import adminHomeSectionRoutes from "./admin/homeSection.routes.js";
import adminLayoutRoutes from "./admin/layout.routes.js";
import adminLiveTvRoutes from "./admin/liveTv.routes.js";
import adminMediaRoutes from "./admin/media.routes.js";
import adminPodcastRoutes from "./admin/podcast.routes.js";
import adminSlotRoutes from "./admin/slot.routes.js";
import adminSubcategoryRoutes from "./admin/subcategory.routes.js";
import adminSubscriberRoutes from "./admin/subscriber.routes.js";
import adminTagRoutes from "./admin/tag.routes.js";
import adminUserRoutes from "./admin/user.routes.js";
import authRoutes from "./auth.routes.js";
import clientAdRoutes from "./client/ad.routes.js";
import clientArticleRoutes from "./client/article.routes.js";
import clientCategoryRoutes from "./client/category.routes.js";
import clientContactRoutes from "./client/contact.routes.js";
import clientEventRoutes from "./client/event.routes.js";
import clientHomeSectionRoutes from "./client/homeSection.routes.js";
import clientLiveTvRoutes from "./client/liveTv.routes.js";
import clientPodcastRoutes from "./client/podcast.routes.js";
import clientSearchRoutes from "./client/search.routes.js";
import clientSubscriberRoutes from "./client/subscriber.routes.js";
import clientTagRoutes from "./client/tag.routes.js";

const router = Router();

router.use("/auth", authRoutes);

// Public / client routes
router.use("/ads", clientAdRoutes);
router.use("/articles", clientArticleRoutes);
router.use("/categories", clientCategoryRoutes);
router.use("/contact", clientContactRoutes);
router.use("/events", clientEventRoutes);
router.use("/home-sections", clientHomeSectionRoutes);
router.use("/live-tv", clientLiveTvRoutes);
router.use("/podcasts", clientPodcastRoutes);
router.use("/search", clientSearchRoutes);
router.use("/subscribers", clientSubscriberRoutes);
router.use("/tags", clientTagRoutes);

// Admin routes
router.use("/admin/ads", adminAdRoutes);
router.use("/admin/articles", adminArticleRoutes);
router.use("/admin/categories", adminCategoryRoutes);
router.use("/admin/contact-messages", adminContactRoutes);
router.use("/admin/dashboard", adminDashboardRoutes);
router.use("/admin/events", adminEventRoutes);
router.use("/admin/home-sections", adminHomeSectionRoutes);
router.use("/admin/layouts", adminLayoutRoutes);
router.use("/admin/live-tv", adminLiveTvRoutes);
router.use("/admin/media", adminMediaRoutes);
router.use("/admin/podcasts", adminPodcastRoutes);
router.use("/admin/slots", adminSlotRoutes);
router.use("/admin/subcategories", adminSubcategoryRoutes);
router.use("/admin/subscribers", adminSubscriberRoutes);
router.use("/admin/tags", adminTagRoutes);
router.use("/admin/users", adminUserRoutes);

router.get("/health", (_req: Request, res: Response) => {
  const dbStates: Record<number, string> = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };

  res.status(200).json({
    success: true,
    data: {
      status: "ok",
      database: dbStates[mongoose.connection.readyState] ?? "unknown",
      timestamp: new Date().toISOString(),
    },
  });
});

export default router;
