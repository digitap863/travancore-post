import type { NextFunction, Request, Response } from "express";
import {
  listAdminArticlesQuerySchema,
  suggestArticleKeywordsQuerySchema,
  type CreateArticleBody,
  type RejectArticleBody,
  type ScheduleArticleBody,
  type UpdateArticleBody,
} from "../../schemas/article.schema.js";
import * as adminArticleService from "../../services/admin/article.service.js";
import { AppError } from "../../utils/AppError.js";

export async function createArticleHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401, "UNAUTHORIZED");
    }

    const body = req.body as CreateArticleBody;
    const article = await adminArticleService.createArticle(body, req.user);

    res.status(201).json({
      success: true,
      data: { article },
    });
  } catch (err) {
    next(err);
  }
}

export async function listAdminArticlesHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401, "UNAUTHORIZED");
    }

    const parsed = listAdminArticlesQuerySchema.parse(req.query);
    const result = await adminArticleService.listArticles(
      {
        ...(parsed.status ? { status: parsed.status } : {}),
        ...(parsed.category ? { category: parsed.category } : {}),
        ...(parsed.tag ? { tag: parsed.tag } : {}),
        ...(parsed.author ? { author: parsed.author } : {}),
        ...(parsed.search ? { search: parsed.search } : {}),
        page: parsed.page,
        limit: parsed.limit,
        sort: parsed.sort,
      },
      req.user,
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

export async function getAdminArticleHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401, "UNAUTHORIZED");
    }

    const article = await adminArticleService.getArticleById(
      String(req.params.id),
      req.user,
    );

    res.status(200).json({
      success: true,
      data: { article },
    });
  } catch (err) {
    next(err);
  }
}

export async function updateArticleHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401, "UNAUTHORIZED");
    }

    const body = req.body as UpdateArticleBody;
    const article = await adminArticleService.updateArticle(
      String(req.params.id),
      body,
      req.user,
    );

    res.status(200).json({
      success: true,
      data: { article },
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteArticleHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401, "UNAUTHORIZED");
    }

    await adminArticleService.deleteArticle(String(req.params.id), req.user);

    res.status(200).json({
      success: true,
      data: { message: "Article deleted successfully" },
    });
  } catch (err) {
    next(err);
  }
}

export async function getArticleStatsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401, "UNAUTHORIZED");
    }

    const stats = await adminArticleService.getArticleStats(req.user);
    res.status(200).json({
      success: true,
      data: { stats },
    });
  } catch (err) {
    next(err);
  }
}

export async function suggestArticleKeywordsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401, "UNAUTHORIZED");
    }

    const parsed = suggestArticleKeywordsQuerySchema.parse(req.query);
    const suggestions = await adminArticleService.suggestArticleKeywords(
      parsed.q,
    );

    res.status(200).json({
      success: true,
      data: { suggestions },
    });
  } catch (err) {
    next(err);
  }
}

export async function submitArticleHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401, "UNAUTHORIZED");
    }

    const article = await adminArticleService.submitArticle(
      String(req.params.id),
      req.user,
    );
    res.status(200).json({
      success: true,
      data: { article },
    });
  } catch (err) {
    next(err);
  }
}

export async function rejectArticleHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401, "UNAUTHORIZED");
    }

    const { note } = req.body as RejectArticleBody;
    const article = await adminArticleService.rejectArticle(
      String(req.params.id),
      note,
      req.user,
    );
    res.status(200).json({
      success: true,
      data: { article },
    });
  } catch (err) {
    next(err);
  }
}

export async function scheduleArticleHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401, "UNAUTHORIZED");
    }

    const { scheduledAt } = req.body as ScheduleArticleBody;
    const article = await adminArticleService.scheduleArticle(
      String(req.params.id),
      scheduledAt,
      req.user,
    );
    res.status(200).json({
      success: true,
      data: { article },
    });
  } catch (err) {
    next(err);
  }
}

export async function publishArticleHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401, "UNAUTHORIZED");
    }

    const article = await adminArticleService.publishArticle(
      String(req.params.id),
      req.user,
    );
    res.status(200).json({
      success: true,
      data: { article },
    });
  } catch (err) {
    next(err);
  }
}

export async function unscheduleArticleHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401, "UNAUTHORIZED");
    }

    const article = await adminArticleService.unscheduleArticle(
      String(req.params.id),
      req.user,
    );
    res.status(200).json({
      success: true,
      data: { article },
    });
  } catch (err) {
    next(err);
  }
}

export async function archiveArticleHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401, "UNAUTHORIZED");
    }

    const article = await adminArticleService.archiveArticle(
      String(req.params.id),
      req.user,
    );
    res.status(200).json({
      success: true,
      data: { article },
    });
  } catch (err) {
    next(err);
  }
}

export async function restoreArticleHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401, "UNAUTHORIZED");
    }

    const article = await adminArticleService.restoreArticle(
      String(req.params.id),
      req.user,
    );
    res.status(200).json({
      success: true,
      data: { article },
    });
  } catch (err) {
    next(err);
  }
}
