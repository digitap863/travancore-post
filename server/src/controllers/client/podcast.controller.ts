import type { NextFunction, Request, Response } from "express";
import {
  homePodcastsQuerySchema,
  listPublicPodcastsQuerySchema,
  publicPodcastDetailQuerySchema,
} from "../../schemas/podcast.schema.js";
import * as clientPodcastService from "../../services/client/podcast.service.js";

const CACHE_HEADER = "public, s-maxage=300, stale-while-revalidate=600";

export async function listPublicPodcastsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = listPublicPodcastsQuerySchema.parse(req.query);
    const result = await clientPodcastService.listPublicPodcasts(parsed);

    res.setHeader("Cache-Control", CACHE_HEADER);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

export async function getHomePodcastsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    homePodcastsQuerySchema.parse(req.query);
    const result = await clientPodcastService.getHomePodcasts();

    res.setHeader("Cache-Control", CACHE_HEADER);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

export async function getPublicPodcastHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    publicPodcastDetailQuerySchema.parse(req.query);
    const podcast = await clientPodcastService.getPublicPodcastBySlug(
      String(req.params.slug),
    );

    res.setHeader("Cache-Control", CACHE_HEADER);
    res.status(200).json({
      success: true,
      data: { podcast },
    });
  } catch (err) {
    next(err);
  }
}
