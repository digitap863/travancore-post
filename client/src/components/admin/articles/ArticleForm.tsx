"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FiAlertCircle,
  FiArrowLeft,
  FiCheckSquare,
  FiChevronDown,
  FiEye,
  FiGlobe,
  FiLock,
  FiRotateCcw,
  FiSave,
  FiSend,
} from "react-icons/fi";
import { ArticleHistoryPanel } from "@/components/admin/articles/ArticleHistoryPanel";
import {
  ArticleWorkflowDialogs,
  type WorkflowDialogType,
} from "@/components/admin/articles/ArticleWorkflowDialogs";
import { Button } from "@/components/ui/Button";
import { CategorySelect } from "@/components/ui/CategorySelect";
import { ImageUploader } from "@/components/ui/ImageUploader";
import { LanguageBadge } from "@/components/ui/LanguageBadge";
import { RichTextEditor } from "@/components/ui/RichTextEditor";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TagSelect, type SelectedTag } from "@/components/ui/TagSelect";
import { useToastStore } from "@/components/ui/Toast";
import { buildCloudinaryUrl } from "@/lib/cloudinary";
import { formatKolkataDate, formatKolkataDateTime } from "@/lib/dateFormat";
import {
  articleService,
  getApiErrorCode,
  getApiErrorDetails,
  getApiErrorMessage,
  getApiFieldErrors,
} from "@/services/adminApi";
import { useAuthStore } from "@/stores/admin/authStore";
import type {
  Article,
  ArticleLanguage,
  ArticleStatus,
  ArticleStatusHistoryEntry,
  ArticleTranslationRef,
  MediaImage,
} from "@/types/api";

interface ArticleFormProps {
  articleId?: string;
}

interface FieldErrors {
  title?: string;
  summary?: string;
  bodyHtml?: string;
  category?: string;
  slug?: string;
  coverImage?: string;
  tags?: string;
  metaTitle?: string;
  metaDescription?: string;
  ogImage?: string;
}

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

const MISSING_FIELD_META: Record<
  string,
  { label: string; elementId: string }
> = {
  title: { label: "Enter a title", elementId: "article-title" },
  summary: { label: "Enter a summary", elementId: "article-summary" },
  body: { label: "Write the article body", elementId: "article-body-section" },
  category: { label: "Select a category", elementId: "article-category" },
  coverImage: {
    label: "Add a cover image",
    elementId: "article-cover-section",
  },
  "coverImage.alt": {
    label: "Add cover image alt text",
    elementId: "image-uploader-alt",
  },
};

function isEmptyBodyHtml(html: string): boolean {
  const text = html.replace(/<[^>]+>/g, "").trim();
  const hasMedia = /<(img|iframe)\b/i.test(html);
  return !text && !hasMedia;
}

export function ArticleForm({ articleId }: ArticleFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const translationOf = searchParams.get("translationOf") ?? undefined;

  const showToast = useToastStore((state) => state.showToast);
  const currentUser = useAuthStore((state) => state.user);

  const isEditMode = Boolean(articleId);

  const [loading, setLoading] = useState(Boolean(articleId || translationOf));
  const [loadError, setLoadError] = useState<string | null>(null);
  const [permissionMessage, setPermissionMessage] = useState<string | null>(
    null,
  );

  // Article fields
  const [status, setStatus] = useState<ArticleStatus>("draft");
  const [language, setLanguage] = useState<ArticleLanguage>("en");
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);

  const [initialBody, setInitialBody] = useState<
    Record<string, unknown> | undefined
  >(undefined);
  const [body, setBody] = useState<Record<string, unknown>>({
    type: "doc",
    content: [{ type: "paragraph" }],
  });
  const [bodyHtml, setBodyHtml] = useState("");
  const [editorKey, setEditorKey] = useState(0);

  const [coverImage, setCoverImage] = useState<MediaImage | null>(null);
  const [categoryId, setCategoryId] = useState("");
  const [subcategoryId, setSubcategoryId] = useState("");
  const [tags, setTags] = useState<SelectedTag[]>([]);

  // SEO
  const [seoOpen, setSeoOpen] = useState(false);
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [ogImage, setOgImage] = useState("");

  // Translations & workflow
  const [translations, setTranslations] = useState<ArticleTranslationRef[]>([]);
  const [reviewNote, setReviewNote] = useState<string | null>(null);
  const [scheduledAt, setScheduledAt] = useState<string | null>(null);
  const [publishedAt, setPublishedAt] = useState<string | null>(null);
  const [statusHistory, setStatusHistory] = useState<
    ArticleStatusHistoryEntry[]
  >([]);
  const [activeDialog, setActiveDialog] = useState<WorkflowDialogType>(null);
  const [workflowBusy, setWorkflowBusy] = useState(false);
  const [missingFields, setMissingFields] = useState<string[]>([]);

  // UI state
  const [activeTab, setActiveTab] = useState<"write" | "preview">("write");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);

  const isAdmin = currentUser?.role === "admin";

  const isReadOnly = useMemo(() => {
    if (permissionMessage) return true;
    if (isEditMode && currentUser?.role === "editor" && status !== "draft") {
      return true;
    }
    if (isEditMode && isAdmin && status !== "draft" && status !== "published") {
      return true;
    }
    return false;
  }, [permissionMessage, isEditMode, currentUser?.role, isAdmin, status]);

  const isSlugReadOnly = isReadOnly || status === "published";

  const populateFromArticle = useCallback((article: Article) => {
    setStatus(article.status);
    setLanguage(article.language);
    setTitle(article.title);
    setSummary(article.summary);
    setSlug(article.slug);
    setSlugTouched(true);

    const docBody = article.body ?? {
      type: "doc",
      content: [{ type: "paragraph" }],
    };
    setInitialBody(docBody);
    setBody(docBody);
    setBodyHtml(article.bodyHtml ?? "");
    setEditorKey((k) => k + 1);

    setCoverImage(article.coverImage ?? null);
    setCategoryId(article.category?._id ?? "");
    setSubcategoryId(article.subcategory?._id ?? "");
    setTags(
      (article.tags ?? []).map((t) => ({
        id: t._id,
        name: t.name,
        slug: t.slug,
      })),
    );
    setMetaTitle(article.seo?.metaTitle ?? "");
    setMetaDescription(article.seo?.metaDescription ?? "");
    setOgImage(article.seo?.ogImage ?? "");
    setReviewNote(article.reviewNote ?? null);
    setScheduledAt(article.scheduledAt ?? null);
    setPublishedAt(article.publishedAt ?? null);
    setStatusHistory(article.statusHistory ?? []);
    setMissingFields([]);
    setIsDirty(false);
  }, []);

  // Load existing article or translation source
  useEffect(() => {
    let cancelled = false;

    if (articleId) {
      setLoading(true);
      setLoadError(null);
      setPermissionMessage(null);

      Promise.all([
        articleService.getById(articleId),
        articleService.getTranslations(articleId).catch(() => []),
      ])
        .then(([article, trans]) => {
          if (cancelled) return;
          populateFromArticle(article);
          setTranslations(trans);
          if (currentUser?.role === "editor" && article.status !== "draft") {
            setPermissionMessage(
              `This article is currently "${article.status}" and is locked for editors. Only admins can edit non-draft articles.`,
            );
          }
        })
        .catch((err) => {
          if (cancelled) return;
          const code = getApiErrorCode(err);
          const msg = getApiErrorMessage(err, "Failed to load article.");
          if (code === "FORBIDDEN" || code === "ARTICLE_LOCKED") {
            setPermissionMessage(msg);
          } else {
            setLoadError(msg);
          }
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    } else if (translationOf) {
      setLoading(true);
      setLoadError(null);

      articleService
        .getById(translationOf)
        .then((source) => {
          if (cancelled) return;
          setLanguage(source.language === "en" ? "ml" : "en");
          setCategoryId(source.category?._id ?? "");
          setSubcategoryId(source.subcategory?._id ?? "");
          setTags(
            (source.tags ?? []).map((t) => ({
              id: t._id,
              name: t.name,
              slug: t.slug,
            })),
          );
          if (source.coverImage) {
            setCoverImage(source.coverImage);
          }
          setIsDirty(false);
        })
        .catch((err) => {
          if (cancelled) return;
          setLoadError(
            getApiErrorMessage(err, "Failed to load source article."),
          );
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }

    return () => {
      cancelled = true;
    };
  }, [articleId, translationOf, currentUser?.role, populateFromArticle]);

  // Warn before leaving with unsaved changes
  useEffect(() => {
    if (!isDirty || isReadOnly) return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty, isReadOnly]);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    setIsDirty(true);
    if (!isEditMode && !slugTouched && language === "en") {
      setSlug(toSlug(val));
    }
  };

  const validateForm = (): boolean => {
    const errors: FieldErrors = {};
    const trimmedTitle = title.trim();
    const trimmedSummary = summary.trim();
    const trimmedSlug = slug.trim().toLowerCase();

    if (!trimmedTitle) {
      errors.title = "Title is required.";
    } else if (trimmedTitle.length > 200) {
      errors.title = "Title must be 200 characters or fewer.";
    }

    if (!trimmedSummary) {
      errors.summary = "Summary is required.";
    } else if (trimmedSummary.length > 300) {
      errors.summary = "Summary must be 300 characters or fewer.";
    }

    if (isEmptyBodyHtml(bodyHtml)) {
      errors.bodyHtml = "Article body is required.";
    }

    if (!categoryId) {
      errors.category = "Category is required.";
    }

    if (language === "ml" && !trimmedSlug) {
      errors.slug = "Please enter an English slug for this Malayalam article.";
    } else if (trimmedSlug && !SLUG_REGEX.test(trimmedSlug)) {
      errors.slug =
        "Slug must contain only lowercase letters, numbers, and hyphens.";
    }

    if (coverImage && !coverImage.alt.trim()) {
      errors.coverImage = "Alt text is required when a cover image is set.";
    }

    if (tags.length > 10) {
      errors.tags = "Maximum 10 tags allowed.";
    }

    if (metaTitle.trim().length > 160) {
      errors.metaTitle = "Meta title must be 160 characters or fewer.";
    }
    if (metaDescription.trim().length > 320) {
      errors.metaDescription =
        "Meta description must be 320 characters or fewer.";
    }
    if (ogImage.trim()) {
      try {
        new URL(ogImage.trim());
      } catch {
        errors.ogImage = "OG image must be a valid URL.";
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const buildSeoPayload = () => {
    const trimmedTitle = metaTitle.trim();
    const trimmedDesc = metaDescription.trim();
    const trimmedOg = ogImage.trim();

    if (!trimmedTitle && !trimmedDesc && !trimmedOg) return undefined;
    return {
      ...(trimmedTitle ? { metaTitle: trimmedTitle } : {}),
      ...(trimmedDesc ? { metaDescription: trimmedDesc } : {}),
      ...(trimmedOg ? { ogImage: trimmedOg } : {}),
    };
  };

  const saveArticle = useCallback(
    async (isAutosave = false) => {
      if (saving || isReadOnly) return;
      if (!isAutosave && !validateForm()) {
        showToast("Please fix the highlighted errors.", "error");
        return;
      }
      if (isAutosave && !articleId) return;

      setSaving(true);
      try {
        const seoPayload = buildSeoPayload();
        const trimmedSlug = slug.trim().toLowerCase();

        if (!articleId) {
          const created = await articleService.create({
            language,
            title: title.trim(),
            summary: summary.trim(),
            ...(trimmedSlug ? { slug: trimmedSlug } : {}),
            body,
            bodyHtml,
            ...(coverImage
              ? { coverImage: { ...coverImage, alt: coverImage.alt.trim() } }
              : {}),
            category: categoryId,
            ...(subcategoryId ? { subcategory: subcategoryId } : {}),
            tags: tags.map((t) => t.id),
            ...(translationOf ? { translationOf } : {}),
            ...(seoPayload ? { seo: seoPayload } : {}),
          });

          setIsDirty(false);
          showToast("Draft saved.", "success");
          router.replace(`/admin/articles/${created._id}/edit`);
        } else {
          const updated = await articleService.update(articleId, {
            title: title.trim(),
            summary: summary.trim(),
            ...(!isSlugReadOnly && trimmedSlug ? { slug: trimmedSlug } : {}),
            body,
            bodyHtml,
            coverImage: coverImage
              ? { ...coverImage, alt: coverImage.alt.trim() }
              : null,
            category: categoryId,
            subcategory: subcategoryId || null,
            tags: tags.map((t) => t.id),
            seo: seoPayload ?? null,
          });

          setStatus(updated.status);
          setSlug(updated.slug);
          setIsDirty(false);
          setLastSavedAt(
            new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
          );
          if (!isAutosave) {
            showToast("Draft saved.", "success");
          }
        }
      } catch (err) {
        const details = getApiFieldErrors(err);
        if (details) {
          setFieldErrors((prev) => ({
            ...prev,
            ...(details.title?.[0] ? { title: details.title[0] } : {}),
            ...(details.summary?.[0] ? { summary: details.summary[0] } : {}),
            ...(details.bodyHtml?.[0] ? { bodyHtml: details.bodyHtml[0] } : {}),
            ...(details.category?.[0] ? { category: details.category[0] } : {}),
            ...(details.slug?.[0] ? { slug: details.slug[0] } : {}),
            ...(details.coverImage?.[0]
              ? { coverImage: details.coverImage[0] }
              : {}),
            ...(details.tags?.[0] ? { tags: details.tags[0] } : {}),
          }));
        }

        const msg = getApiErrorMessage(err, "Failed to save article.");
        if (getApiErrorCode(err) === "ARTICLE_LOCKED") {
          setPermissionMessage(msg);
        }
        if (!isAutosave) {
          showToast(msg, "error");
        }
      } finally {
        setSaving(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      saving,
      isReadOnly,
      articleId,
      language,
      title,
      summary,
      slug,
      isSlugReadOnly,
      body,
      bodyHtml,
      coverImage,
      categoryId,
      subcategoryId,
      tags,
      translationOf,
      metaTitle,
      metaDescription,
      ogImage,
    ],
  );

  // Autosave every 60s when editing an unlocked draft
  useEffect(() => {
    if (!articleId || isReadOnly || !isDirty) return;

    const timer = setInterval(() => {
      void saveArticle(true);
    }, 60_000);

    return () => clearInterval(timer);
  }, [articleId, isReadOnly, isDirty, saveArticle]);

  const refreshCurrentArticle = useCallback(
    async (id: string) => {
      const [article, trans] = await Promise.all([
        articleService.getById(id),
        articleService.getTranslations(id).catch(() => []),
      ]);
      populateFromArticle(article);
      setTranslations(trans);
    },
    [populateFromArticle],
  );

  const runWorkflowAction = async (
    action: () => Promise<Article>,
    successMessage: string,
  ) => {
    if (!articleId || workflowBusy) return;
    setWorkflowBusy(true);
    setMissingFields([]);
    try {
      const updated = await action();
      populateFromArticle(updated);
      const trans = await articleService
        .getTranslations(articleId)
        .catch(() => []);
      setTranslations(trans);
      setActiveDialog(null);
      showToast(successMessage, "success");
    } catch (err) {
      const code = getApiErrorCode(err);
      if (code === "INCOMPLETE_ARTICLE") {
        const details = getApiErrorDetails<{ missingFields?: string[] }>(err);
        const missing = details?.missingFields ?? [];
        setMissingFields(missing);
        setActiveDialog(null);
        const firstKey = missing[0];
        const targetId = firstKey
          ? MISSING_FIELD_META[firstKey]?.elementId
          : undefined;
        if (targetId) {
          setActiveTab("write");
          setTimeout(() => {
            document
              .getElementById(targetId)
              ?.scrollIntoView({ behavior: "smooth", block: "center" });
          }, 50);
        }
      } else {
        setActiveDialog(null);
      }
      showToast(getApiErrorMessage(err, "Action failed."), "error");
    } finally {
      setWorkflowBusy(false);
    }
  };

  const handleOpenWorkflowDialog = async (dialog: WorkflowDialogType) => {
    if (!articleId) {
      showToast("Please save the draft first.", "info");
      return;
    }
    if (isDirty && !isReadOnly) {
      await saveArticle(false);
    }
    setActiveDialog(dialog);
  };

  const otherLanguage: ArticleLanguage = language === "en" ? "ml" : "en";
  const otherLanguageLabel =
    otherLanguage === "ml" ? "Malayalam" : "English";
  const hasOtherTranslation = translations.some(
    (t) => t.language === otherLanguage,
  );

  if (loading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center rounded-lg border border-[#E5E7EB] bg-white">
        <div className="flex items-center gap-3 text-[14px] text-[#4B5563]">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#14306E] border-t-transparent" />
          Loading article…
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center justify-center rounded-lg border border-[#C81E2B]/25 bg-white px-6 py-12 text-center"
      >
        <FiAlertCircle className="h-8 w-8 text-[#C81E2B]" />
        <p className="mt-3 text-[15px] font-medium text-[#111827]">
          Could not load article
        </p>
        <p className="mt-1 text-[13.5px] text-[#6B7280]">{loadError}</p>
        <Link href="/admin/articles" className="mt-4">
          <Button variant="secondary" size="sm">
            Back to articles
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Top action bar */}
      <div className="flex flex-col gap-3 rounded-lg border border-[#E5E7EB] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/articles"
            className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#4B5563] hover:text-[#14306E]"
          >
            <FiArrowLeft className="h-4 w-4" />
            Articles
          </Link>
          <span className="text-[#D1D5DB]">/</span>
          <h2 className="text-[17px] font-semibold text-[#111827]">
            {isEditMode ? "Edit article" : "New article"}
          </h2>
          <StatusBadge status={status} />
          <LanguageBadge language={language} />
          {lastSavedAt && (
            <span className="text-[12px] text-[#6B7280]">
              Saved at {lastSavedAt}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!isEditMode && (
            <Button
              leftIcon={<FiSave className="h-4 w-4" />}
              isLoading={saving}
              disabled={isReadOnly || workflowBusy}
              onClick={() => void saveArticle(false)}
            >
              Save draft
            </Button>
          )}

          {isEditMode && !isAdmin && status === "draft" && (
            <>
              <Button
                variant="secondary"
                leftIcon={<FiSave className="h-4 w-4" />}
                isLoading={saving}
                disabled={workflowBusy}
                onClick={() => void saveArticle(false)}
              >
                Save draft
              </Button>
              <Button
                leftIcon={<FiSend className="h-4 w-4" />}
                disabled={saving || workflowBusy}
                onClick={() => void handleOpenWorkflowDialog("submit")}
              >
                Submit for review
              </Button>
            </>
          )}

          {isEditMode && isAdmin && status === "draft" && (
            <>
              <Button
                variant="secondary"
                leftIcon={<FiSave className="h-4 w-4" />}
                isLoading={saving}
                disabled={workflowBusy}
                onClick={() => void saveArticle(false)}
              >
                Save draft
              </Button>
              <Button
                variant="secondary"
                disabled={saving || workflowBusy}
                onClick={() => void handleOpenWorkflowDialog("submit")}
              >
                Submit for review
              </Button>
              <Button
                variant="secondary"
                disabled={saving || workflowBusy}
                onClick={() => void handleOpenWorkflowDialog("schedule")}
              >
                Schedule
              </Button>
              <Button
                disabled={saving || workflowBusy}
                onClick={() => void handleOpenWorkflowDialog("publish")}
              >
                Publish
              </Button>
            </>
          )}

          {isEditMode && isAdmin && status === "review" && (
            <>
              <Button
                variant="danger"
                disabled={workflowBusy}
                onClick={() => void handleOpenWorkflowDialog("reject")}
              >
                Send back
              </Button>
              <Button
                variant="secondary"
                disabled={workflowBusy}
                onClick={() => void handleOpenWorkflowDialog("schedule")}
              >
                Schedule
              </Button>
              <Button
                disabled={workflowBusy}
                onClick={() => void handleOpenWorkflowDialog("publish")}
              >
                Approve and publish
              </Button>
            </>
          )}

          {isEditMode && isAdmin && status === "scheduled" && (
            <>
              <Button
                variant="secondary"
                disabled={workflowBusy}
                onClick={() => void handleOpenWorkflowDialog("unschedule")}
              >
                Unschedule
              </Button>
              <Button
                disabled={workflowBusy}
                onClick={() => void handleOpenWorkflowDialog("publish")}
              >
                Publish now
              </Button>
            </>
          )}

          {isEditMode && isAdmin && status === "published" && (
            <>
              <Button
                variant="secondary"
                leftIcon={<FiSave className="h-4 w-4" />}
                isLoading={saving}
                disabled={workflowBusy}
                onClick={() => void saveArticle(false)}
              >
                Save changes
              </Button>
              <Button
                variant="danger"
                disabled={saving || workflowBusy}
                onClick={() => void handleOpenWorkflowDialog("archive")}
              >
                Archive
              </Button>
            </>
          )}

          {isEditMode && isAdmin && status === "archived" && (
            <Button
              leftIcon={<FiRotateCcw className="h-4 w-4" />}
              disabled={workflowBusy}
              onClick={() => void handleOpenWorkflowDialog("restore")}
            >
              Restore to draft
            </Button>
          )}
        </div>
      </div>

      {/* Rejection notice banner */}
      {isEditMode && status === "draft" && reviewNote && (
        <div
          role="alert"
          className="rounded-lg border border-[#C81E2B]/30 bg-[#FEF2F2] px-4 py-3 text-[13.5px] text-[#991B1B]"
        >
          <p className="font-semibold">Sent back by the admin</p>
          <p className="mt-1 text-[#7F1D1D]">{reviewNote}</p>
        </div>
      )}

      {/* Read-only / status info banner */}
      {isEditMode &&
        (permissionMessage ||
          status === "review" ||
          status === "scheduled" ||
          (status === "published" && !isAdmin) ||
          status === "archived") && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-lg border border-[#F59E0B]/40 bg-[#FFFBEB] px-4 py-3 text-[13.5px] text-[#92400E]"
          >
            <FiLock className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              {status === "review"
                ? "This article is waiting for review."
                : status === "scheduled" && scheduledAt
                  ? `Scheduled for ${formatKolkataDateTime(scheduledAt)} (Asia/Kolkata).`
                  : status === "published" && publishedAt
                    ? `Published on ${formatKolkataDate(publishedAt)}.`
                    : status === "archived"
                      ? "This article is archived."
                      : permissionMessage}
            </span>
          </div>
        )}

      {/* 422 Incomplete article checklist */}
      {missingFields.length > 0 && (
        <div
          role="alert"
          className="rounded-lg border border-[#C81E2B]/30 bg-[#FEF2F2] px-4 py-3 text-[13.5px] text-[#991B1B]"
        >
          <div className="flex items-center gap-2 font-semibold">
            <FiCheckSquare className="h-4 w-4" />
            <span>Complete these required items before submitting or publishing:</span>
          </div>
          <ul className="mt-2 list-disc space-y-1 pl-6">
            {missingFields.map((field) => {
              const meta = MISSING_FIELD_META[field];
              return (
                <li key={field}>
                  {meta ? (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab("write");
                        document
                          .getElementById(meta.elementId)
                          ?.scrollIntoView({
                            behavior: "smooth",
                            block: "center",
                          });
                      }}
                      className="cursor-pointer underline hover:text-[#7F1D1D]"
                    >
                      {meta.label}
                    </button>
                  ) : (
                    field
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Two-column layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
        {/* Left: Writing area */}
        <div className="space-y-5 rounded-lg border border-[#E5E7EB] bg-white p-5">
          {/* Write / Preview tabs & Language selector */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-4">
            <div
              role="tablist"
              className="inline-flex rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "write"}
                onClick={() => setActiveTab("write")}
                className={`cursor-pointer rounded px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                  activeTab === "write"
                    ? "bg-[#14306E] text-white"
                    : "text-[#4B5563] hover:text-[#111827]"
                }`}
              >
                Write
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "preview"}
                onClick={() => setActiveTab("preview")}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                  activeTab === "preview"
                    ? "bg-[#14306E] text-white"
                    : "text-[#4B5563] hover:text-[#111827]"
                }`}
              >
                <FiEye className="h-3.5 w-3.5" />
                Preview
              </button>
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="article-language"
                className="text-[13px] font-medium text-[#374151]"
              >
                Language:
              </label>
              <select
                id="article-language"
                value={language}
                disabled={isEditMode || Boolean(translationOf) || isReadOnly}
                onChange={(e) => {
                  setLanguage(e.target.value as ArticleLanguage);
                  setIsDirty(true);
                }}
                className="h-9 rounded-md border border-[#D1D5DB] bg-white px-2.5 text-[13.5px] font-medium text-[#111827] outline-none focus:border-[#14306E] disabled:cursor-not-allowed disabled:bg-[#F3F4F6] disabled:text-[#6B7280]"
              >
                <option value="en">English (EN)</option>
                <option value="ml">Malayalam (ML)</option>
              </select>
            </div>
          </div>

          {activeTab === "write" ? (
            <div className="space-y-5">
              {/* Title */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="article-title"
                    className="block text-[13px] font-medium text-[#374151]"
                  >
                    Title <span className="text-[#C81E2B]">*</span>
                  </label>
                  <span className="text-[12px] text-[#6B7280]">
                    {title.length}/200
                  </span>
                </div>
                <input
                  id="article-title"
                  type="text"
                  maxLength={200}
                  disabled={isReadOnly}
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder={
                    language === "ml"
                      ? "വാർത്തയുടെ തലക്കെട്ട്…"
                      : "Enter article headline…"
                  }
                  className={`h-11 w-full rounded-md border bg-white px-3.5 text-[15px] text-[#111827] outline-none transition-colors focus:border-[#14306E] disabled:cursor-not-allowed disabled:bg-[#F3F4F6] ${
                    language === "ml" ? "font-ml" : ""
                  } ${
                    fieldErrors.title ? "border-[#C81E2B]" : "border-[#D1D5DB]"
                  }`}
                />
                {fieldErrors.title && (
                  <p className="mt-1 text-[12.5px] text-[#C81E2B]">
                    {fieldErrors.title}
                  </p>
                )}
              </div>

              {/* Summary */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="article-summary"
                    className="block text-[13px] font-medium text-[#374151]"
                  >
                    Summary <span className="text-[#C81E2B]">*</span>
                  </label>
                  <span className="text-[12px] text-[#6B7280]">
                    {summary.length}/300
                  </span>
                </div>
                <textarea
                  id="article-summary"
                  rows={3}
                  maxLength={300}
                  disabled={isReadOnly}
                  value={summary}
                  onChange={(e) => {
                    setSummary(e.target.value);
                    setIsDirty(true);
                  }}
                  placeholder={
                    language === "ml"
                      ? "വാർത്തയുടെ ചുരുക്കം…"
                      : "Brief summary shown on cards and search results…"
                  }
                  className={`w-full rounded-md border bg-white px-3.5 py-2.5 text-[14px] text-[#111827] outline-none transition-colors focus:border-[#14306E] disabled:cursor-not-allowed disabled:bg-[#F3F4F6] ${
                    language === "ml" ? "font-ml" : ""
                  } ${
                    fieldErrors.summary ? "border-[#C81E2B]" : "border-[#D1D5DB]"
                  }`}
                />
                {fieldErrors.summary && (
                  <p className="mt-1 text-[12.5px] text-[#C81E2B]">
                    {fieldErrors.summary}
                  </p>
                )}
              </div>

              {/* Body */}
              <div id="article-body-section">
                <label className="mb-1.5 block text-[13px] font-medium text-[#374151]">
                  Body <span className="text-[#C81E2B]">*</span>
                </label>
                <RichTextEditor
                  key={editorKey}
                  initialContent={initialBody}
                  language={language}
                  readOnly={isReadOnly}
                  onChange={(data) => {
                    setBody(data.body);
                    setBodyHtml(data.bodyHtml);
                    setIsDirty(true);
                  }}
                  error={fieldErrors.bodyHtml}
                />
              </div>
            </div>
          ) : (
            /* Preview tab */
            <article
              className={`space-y-4 ${language === "ml" ? "font-ml" : ""}`}
            >
              {coverImage?.url && (
                <div className="overflow-hidden rounded-lg bg-[#F3F4F6]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={buildCloudinaryUrl(coverImage.url, { width: 1200 })}
                    alt={coverImage.alt || title}
                    className="max-h-80 w-full object-cover"
                  />
                </div>
              )}
              <h1 className="text-[26px] font-bold leading-snug text-[#111827]">
                {title || "Untitled article"}
              </h1>
              {summary && (
                <p className="text-[16px] leading-relaxed text-[#4B5563]">
                  {summary}
                </p>
              )}
              <hr className="border-[#E5E7EB]" />
              <div
                className="prose prose-base max-w-none text-[#111827]"
                dangerouslySetInnerHTML={{
                  __html: bodyHtml || "<p>No content yet.</p>",
                }}
              />
            </article>
          )}
        </div>

        {/* Right: Settings panel */}
        <div className="space-y-5">
          {/* Cover image */}
          <div
            id="article-cover-section"
            className="rounded-lg border border-[#E5E7EB] bg-white p-5"
          >
            <ImageUploader
              value={coverImage}
              onChange={(img) => {
                setCoverImage(img);
                setIsDirty(true);
              }}
              type="articles"
              label="Cover image"
              required={false}
            />
            {fieldErrors.coverImage && (
              <p className="mt-1.5 text-[12.5px] text-[#C81E2B]">
                {fieldErrors.coverImage}
              </p>
            )}
          </div>

          {/* Taxonomy & Slug */}
          <div className="space-y-4 rounded-lg border border-[#E5E7EB] bg-white p-5">
            <CategorySelect
              categoryId={categoryId}
              subcategoryId={subcategoryId}
              onCategoryChange={(id) => {
                setCategoryId(id);
                setIsDirty(true);
              }}
              onSubcategoryChange={(id) => {
                setSubcategoryId(id);
                setIsDirty(true);
              }}
              disabled={isReadOnly}
              error={fieldErrors.category}
            />

            <TagSelect
              value={tags}
              onChange={(nextTags) => {
                setTags(nextTags);
                setIsDirty(true);
              }}
              maxTags={10}
              disabled={isReadOnly}
              error={fieldErrors.tags}
            />

            <div>
              <label
                htmlFor="article-slug"
                className="mb-1.5 block text-[13px] font-medium text-[#374151]"
              >
                Slug {language === "ml" && <span className="text-[#C81E2B]">*</span>}
              </label>
              <input
                id="article-slug"
                type="text"
                disabled={isSlugReadOnly}
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value.toLowerCase());
                  setIsDirty(true);
                }}
                placeholder={
                  language === "ml"
                    ? "Enter English slug (e.g. kerala-budget-2026)"
                    : "auto-generated-from-title"
                }
                className="h-10 w-full rounded-md border border-[#D1D5DB] bg-white px-3 font-mono text-[13px] text-[#111827] outline-none focus:border-[#14306E] disabled:cursor-not-allowed disabled:bg-[#F3F4F6] disabled:text-[#6B7280]"
              />
              <p className="mt-1 text-[12px] text-[#6B7280]">
                {status === "published"
                  ? "Slug is locked after publishing."
                  : language === "ml"
                    ? "Use English letters, numbers, and hyphens for shareable URLs."
                    : "Auto-generated from title; editable while draft."}
              </p>
              {fieldErrors.slug && (
                <p className="mt-1 text-[12.5px] text-[#C81E2B]">
                  {fieldErrors.slug}
                </p>
              )}
            </div>
          </div>

          {/* Collapsible SEO */}
          <div className="rounded-lg border border-[#E5E7EB] bg-white">
            <button
              type="button"
              onClick={() => setSeoOpen((o) => !o)}
              aria-expanded={seoOpen}
              className="flex w-full cursor-pointer items-center justify-between px-5 py-4 text-left text-[14px] font-semibold text-[#111827]"
            >
              <span>SEO (optional)</span>
              <FiChevronDown
                className={`h-4 w-4 text-[#6B7280] transition-transform ${
                  seoOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {seoOpen && (
              <div className="space-y-4 border-t border-[#E5E7EB] p-5">
                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label
                      htmlFor="seo-meta-title"
                      className="text-[12.5px] font-medium text-[#374151]"
                    >
                      Meta Title
                    </label>
                    <span className="text-[11.5px] text-[#6B7280]">
                      {metaTitle.length}/160
                    </span>
                  </div>
                  <input
                    id="seo-meta-title"
                    type="text"
                    maxLength={160}
                    disabled={isReadOnly}
                    value={metaTitle}
                    onChange={(e) => {
                      setMetaTitle(e.target.value);
                      setIsDirty(true);
                    }}
                    placeholder="Recommended ~60 characters"
                    className="h-9 w-full rounded-md border border-[#D1D5DB] px-3 text-[13.5px] outline-none focus:border-[#14306E] disabled:bg-[#F3F4F6]"
                  />
                  {fieldErrors.metaTitle && (
                    <p className="mt-1 text-[12px] text-[#C81E2B]">
                      {fieldErrors.metaTitle}
                    </p>
                  )}
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label
                      htmlFor="seo-meta-desc"
                      className="text-[12.5px] font-medium text-[#374151]"
                    >
                      Meta Description
                    </label>
                    <span className="text-[11.5px] text-[#6B7280]">
                      {metaDescription.length}/320
                    </span>
                  </div>
                  <textarea
                    id="seo-meta-desc"
                    rows={3}
                    maxLength={320}
                    disabled={isReadOnly}
                    value={metaDescription}
                    onChange={(e) => {
                      setMetaDescription(e.target.value);
                      setIsDirty(true);
                    }}
                    placeholder="Recommended ~155 characters"
                    className="w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-[13.5px] outline-none focus:border-[#14306E] disabled:bg-[#F3F4F6]"
                  />
                  {fieldErrors.metaDescription && (
                    <p className="mt-1 text-[12px] text-[#C81E2B]">
                      {fieldErrors.metaDescription}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="seo-og-image"
                    className="mb-1 block text-[12.5px] font-medium text-[#374151]"
                  >
                    OG Image URL
                  </label>
                  <input
                    id="seo-og-image"
                    type="url"
                    disabled={isReadOnly}
                    value={ogImage}
                    onChange={(e) => {
                      setOgImage(e.target.value);
                      setIsDirty(true);
                    }}
                    placeholder="https://..."
                    className="h-9 w-full rounded-md border border-[#D1D5DB] px-3 text-[13.5px] outline-none focus:border-[#14306E] disabled:bg-[#F3F4F6]"
                  />
                  {fieldErrors.ogImage && (
                    <p className="mt-1 text-[12px] text-[#C81E2B]">
                      {fieldErrors.ogImage}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Translations (for saved articles) */}
          {isEditMode && articleId && (
            <div className="space-y-3 rounded-lg border border-[#E5E7EB] bg-white p-5">
              <div className="flex items-center gap-2 text-[14px] font-semibold text-[#111827]">
                <FiGlobe className="h-4 w-4 text-[#14306E]" />
                <span>Translations</span>
              </div>

              {translations.length > 0 ? (
                <div className="space-y-2">
                  {translations.map((t) => (
                    <Link
                      key={t.id}
                      href={`/admin/articles/${t.id}/edit`}
                      className="flex items-center justify-between rounded-md border border-[#E5E7EB] px-3 py-2 text-[13px] hover:border-[#14306E] hover:bg-[#F9FAFB]"
                    >
                      <div className="flex items-center gap-2">
                        <LanguageBadge language={t.language} />
                        <span className="truncate font-mono text-[12px] text-[#374151]">
                          {t.slug}
                        </span>
                      </div>
                      <StatusBadge status={t.status} />
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-[13px] text-[#6B7280]">
                  No other language version yet.
                </p>
              )}

              {!hasOtherTranslation && (
                <Button
                  variant="secondary"
                  size="sm"
                  className="w-full"
                  onClick={() =>
                    router.push(
                      `/admin/articles/new?translationOf=${articleId}`,
                    )
                  }
                >
                  Create {otherLanguageLabel} version
                </Button>
              )}
            </div>
          )}

          {/* History panel (for saved articles) */}
          {isEditMode && articleId && (
            <ArticleHistoryPanel history={statusHistory} />
          )}
        </div>
      </div>

      <ArticleWorkflowDialogs
        activeDialog={activeDialog}
        isLoading={workflowBusy}
        onClose={() => setActiveDialog(null)}
        onConfirmSubmit={() =>
          void runWorkflowAction(
            () => articleService.submit(articleId!),
            "Article submitted for review.",
          )
        }
        onConfirmReject={(note) =>
          void runWorkflowAction(
            () => articleService.reject(articleId!, note),
            "Article sent back to draft.",
          )
        }
        onConfirmSchedule={(iso) =>
          void runWorkflowAction(
            () => articleService.schedule(articleId!, iso),
            "Article scheduled.",
          )
        }
        onConfirmPublish={() =>
          void runWorkflowAction(
            () => articleService.publish(articleId!),
            "Article published.",
          )
        }
        onConfirmUnschedule={() =>
          void runWorkflowAction(
            () => articleService.unschedule(articleId!),
            "Schedule cancelled. Article moved to draft.",
          )
        }
        onConfirmArchive={() =>
          void runWorkflowAction(
            () => articleService.archive(articleId!),
            "Article archived.",
          )
        }
        onConfirmRestore={() =>
          void runWorkflowAction(
            () => articleService.restore(articleId!),
            "Article restored to draft.",
          )
        }
      />
    </div>
  );
}
