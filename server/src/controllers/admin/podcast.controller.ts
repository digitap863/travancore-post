import type { NextFunction, Request, Response } from "express";
import {
  listAdminPodcastsQuerySchema,
  type CreatePodcastBody,
  type UpdatePodcastBody,
  type YoutubePreviewBody,
} from "../../schemas/podcast.schema.js";
import * as adminPodcastService from "../../services/admin/podcast.service.js";
import { AppError } from "../../utils/AppError.js";
import { fetchYoutubeOembed } from "../../utils/youtube.js";

export async function youtubePreviewHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { url } = req.body as YoutubePreviewBody;
    const preview = await fetchYoutubeOembed(url);

    res.status(200).json({
      success: true,
      data: preview,
    });
  } catch (err) {
    next(err);
  }
}

export async function createPodcastHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401, "UNAUTHORIZED");
    }

    const body = req.body as CreatePodcastBody;
    const created = await adminPodcastService.createPodcast(body, req.user.id);
    const podcast = await adminPodcastService.getAdminPodcastById(
      created._id.toString(),
    );

    res.status(201).json({
      success: true,
      data: { podcast },
    });
  } catch (err) {
    next(err);
  }
}

export async function listAdminPodcastsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = listAdminPodcastsQuerySchema.parse(req.query);
    const result = await adminPodcastService.listAdminPodcasts({
      ...(parsed.status ? { status: parsed.status } : {}),
      ...(parsed.search ? { search: parsed.search } : {}),
      page: parsed.page,
      limit: parsed.limit,
    });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

export async function getAdminPodcastHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const podcast = await adminPodcastService.getAdminPodcastById(
      String(req.params.id),
    );
    res.status(200).json({
      success: true,
      data: { podcast },
    });
  } catch (err) {
    next(err);
  }
}

export async function updatePodcastHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = req.body as UpdatePodcastBody;
    const podcast = await adminPodcastService.updatePodcast(
      String(req.params.id),
      body,
    );

    res.status(200).json({
      success: true,
      data: { podcast },
    });
  } catch (err) {
    next(err);
  }
}

export async function publishPodcastHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const podcast = await adminPodcastService.publishPodcast(
      String(req.params.id),
    );
    res.status(200).json({
      success: true,
      data: { podcast },
    });
  } catch (err) {
    next(err);
  }
}

export async function unpublishPodcastHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const podcast = await adminPodcastService.unpublishPodcast(
      String(req.params.id),
    );
    res.status(200).json({
      success: true,
      data: { podcast },
    });
  } catch (err) {
    next(err);
  }
}

export async function deletePodcastHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await adminPodcastService.deletePodcast(String(req.params.id));
    res.status(200).json({
      success: true,
      data: { message: "Podcast deleted successfully" },
    });
  } catch (err) {
    next(err);
  }
}
