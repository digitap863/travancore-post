"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FiAlertCircle, FiEye } from "react-icons/fi";
import { ArticleActionBar } from "@/components/admin/articles/ArticleActionBar";
import {
  ArticleBanners,
  MISSING_FIELD_META,
} from "@/components/admin/articles/ArticleBanners";
import { ArticleHistoryPanel } from "@/components/admin/articles/ArticleHistoryPanel";
import {
  ArticleKeywordsSection,
  MAX_ARTICLE_KEYWORDS, 
  MAX_KEYWORD_LENGTH,
  MIN_KEYWORD_LENGTH,
} from "@/components/admin/articles/ArticleKeywordsSection";
import { ArticleSeoSection } from "@/components/admin/articles/ArticleSeoSection";
import {
  ArticleWorkflowDialogs,
  type WorkflowDialogType,
} from "@/components/admin/articles/ArticleWorkflowDialogs";
import { ArticleHeroMedia } from "@/components/client/detail/ArticleHeroMedia";
import { Button } from "@/components/ui/Button";
import { CategorySelect } from "@/components/ui/CategorySelect";
import { ImageUploader } from "@/components/ui/ImageUploader";
import { RichTextEditor } from "@/components/ui/RichTextEditor";
import { TagSelect, type SelectedTag } from "@/components/ui/TagSelect";
import { useToastStore } from "@/components/ui/Toast";
import { YoutubeField } from "@/components/ui/YoutubeField";
import { buildCloudinaryUrl } from "@/lib/cloudinary";
import { extractYoutubeVideoId } from "@/lib/youtube";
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
  ArticleStatus,
  ArticleStatusHistoryEntry,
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
  youtubeUrl?: string;
  tags?: string;
  keywords?: string;
  metaTitle?: string;
  metaDescription?: string;
  ogImage?: string;
}

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function generateSlugFromTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function buildCategoryAltText(
  categoryName: string,
  subcategoryName: string,
): string {
  const cat = categoryName.trim();
  const sub = subcategoryName.trim();
  if (cat && sub) return `${cat} - ${sub}`;
  return cat;
}

export function ArticleForm({ articleId }: ArticleFormProps) {
  const router = useRouter();

  const showToast = useToastStore((state) => state.showToast);
  const currentUser = useAuthStore((state) => state.user);

  const isEditMode = Boolean(articleId);

  const [loading, setLoading] = useState(Boolean(articleId));
  const [loadError, setLoadError] = useState<string | null>(null);
  const [permissionMessage, setPermissionMessage] = useState<string | null>(
    null,
  );

  // Article fields
  const [status, setStatus] = useState<ArticleStatus>("published");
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
  const [altTouched, setAltTouched] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [youtubeVideoId, setYoutubeVideoId] = useState<string | undefined>(
    undefined,
  );
  const [categoryId, setCategoryId] = useState("");
  const [subcategoryId, setSubcategoryId] = useState("");
  const [categoryName, setCategoryName] = useState("");
  const [subcategoryName, setSubcategoryName] = useState("");
  const [tags, setTags] = useState<SelectedTag[]>([]);
  const [keywords, setKeywords] = useState<string[]>([]);

  // SEO
  const [seoOpen, setSeoOpen] = useState(false);
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [ogImage, setOgImage] = useState("");

  // Workflow
  const [scheduledAt, setScheduledAt] = useState<string | null>(null);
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
    if (isEditMode && status === "archived") {
      return true;
    }
    return false;
  }, [permissionMessage, isEditMode, status]);

  const isSlugReadOnly = isReadOnly || (isEditMode && status === "published");

  const populateFromArticle = useCallback((article: Article) => {
    setStatus(article.status);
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
    setAltTouched(Boolean(article.coverImage?.alt?.trim()));
    setYoutubeUrl(article.youtubeUrl ?? "");
    setYoutubeVideoId(article.youtubeVideoId);
    setCategoryId(article.category?._id ?? "");
    setSubcategoryId(article.subcategory?._id ?? "");
    setCategoryName(article.category?.name ?? "");
    setSubcategoryName(article.subcategory?.name ?? "");
    setTags(
      (article.tags ?? []).map((t) => ({
        id: t._id,
        name: t.name,
        slug: t.slug,
      })),
    );
    setKeywords(article.keywords ?? []);
    setMetaTitle(article.seo?.metaTitle ?? "");
    setMetaDescription(article.seo?.metaDescription ?? "");
    setOgImage(article.seo?.ogImage ?? "");
    setScheduledAt(article.scheduledAt ?? null);
    setStatusHistory(article.statusHistory ?? []);
    setMissingFields([]);
    setIsDirty(false);
  }, []);

  // Load existing article
  useEffect(() => {
    let cancelled = false;

    if (articleId) {
      setLoading(true);
      setLoadError(null);
      setPermissionMessage(null);

      articleService
        .getById(articleId)
        .then((article) => {
          if (cancelled) return;
          populateFromArticle(article);
          if (currentUser?.role === "editor" && article.status === "archived") {
            setPermissionMessage(
              "Archived articles cannot be edited by editors.",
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
    }

    return () => {
      cancelled = true;
    };
  }, [articleId, currentUser?.role, populateFromArticle]);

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
    if (!isEditMode && !slugTouched) {
      setSlug(generateSlugFromTitle(val));
      setFieldErrors((prev) => ({ ...prev, slug: undefined }));
    }
    setIsDirty(true);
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

    if (trimmedSummary.length > 300) {
      errors.summary = "Summary must be 300 characters or fewer.";
    }

    if (!categoryId) {
      errors.category = "Category is required.";
    }

    if (trimmedSlug && !SLUG_REGEX.test(trimmedSlug)) {
      errors.slug =
        "Slug must contain only lowercase letters, numbers, and hyphens.";
    }

    if (coverImage && !coverImage.alt.trim()) {
      errors.coverImage = "Alt text is required when a cover image is set.";
    }

    if (youtubeUrl.trim() && !extractYoutubeVideoId(youtubeUrl)) {
      errors.youtubeUrl =
        "Enter a valid YouTube link (watch?v=, youtu.be/, /shorts/, /embed/, or /live/).";
    }

    if (tags.length > 10) {
      errors.tags = "Maximum 10 tags allowed.";
    }

    if (keywords.length > MAX_ARTICLE_KEYWORDS) {
      errors.keywords = `Maximum ${MAX_ARTICLE_KEYWORDS} keywords allowed.`;
    } else {
      const invalidKw = keywords.find((kw) => {
        const len = kw.trim().length;
        return len < MIN_KEYWORD_LENGTH || len > MAX_KEYWORD_LENGTH;
      });
      if (invalidKw !== undefined) {
        errors.keywords = `Keyword "${invalidKw}" must be between ${MIN_KEYWORD_LENGTH} and ${MAX_KEYWORD_LENGTH} characters.`;
      }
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

  const handleIncompleteArticleError = useCallback((err: unknown): boolean => {
    if (getApiErrorCode(err) !== "INCOMPLETE_ARTICLE") {
      return false;
    }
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
    return true;
  }, []);

  const createArticleWithStatus = useCallback(
    async (
      targetStatus: "published" | "scheduled",
      scheduleIso?: string,
    ): Promise<boolean> => {
      if (!validateForm()) {
        showToast("Please fix the highlighted errors.", "error");
        return false;
      }

      setSaving(true);
      setMissingFields([]);
      try {
        const seoPayload = buildSeoPayload();
        const trimmedSlug = slug.trim().toLowerCase();
        const trimmedYoutubeUrl = youtubeUrl.trim();

        const created = await articleService.create({
          title: title.trim(),
          summary: summary.trim(),
          ...(trimmedSlug ? { slug: trimmedSlug } : {}),
          body,
          bodyHtml,
          ...(coverImage
            ? { coverImage: { ...coverImage, alt: coverImage.alt.trim() } }
            : {}),
          ...(trimmedYoutubeUrl ? { youtubeUrl: trimmedYoutubeUrl } : {}),
          category: categoryId,
          ...(subcategoryId ? { subcategory: subcategoryId } : {}),
          tags: tags.map((t) => t.id),
          keywords,
          ...(seoPayload ? { seo: seoPayload } : {}),
          status: targetStatus,
          ...(targetStatus === "scheduled" && scheduleIso
            ? { scheduledAt: scheduleIso }
            : {}),
        });

        setKeywords(created.keywords ?? []);
        setIsDirty(false);
        setActiveDialog(null);
        showToast(
          targetStatus === "scheduled"
            ? "Article scheduled."
            : "Article published.",
          "success",
        );
        router.push("/admin/articles");
        return true;
      } catch (err) {
        handleIncompleteArticleError(err);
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
            ...(details.youtubeUrl?.[0]
              ? { youtubeUrl: details.youtubeUrl[0] }
              : {}),
            ...(details.tags?.[0] ? { tags: details.tags[0] } : {}),
            ...(details.keywords?.[0] ? { keywords: details.keywords[0] } : {}),
          }));
        }
        showToast(getApiErrorMessage(err, "Failed to save article."), "error");
        return false;
      } finally {
        setSaving(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      title,
      summary,
      slug,
      body,
      bodyHtml,
      coverImage,
      youtubeUrl,
      categoryId,
      subcategoryId,
      tags,
      keywords,
      metaTitle,
      metaDescription,
      ogImage,
      handleIncompleteArticleError,
    ],
  );

  const saveArticle = useCallback(async () => {
    if (saving || isReadOnly) return;

    if (!articleId) {
      await createArticleWithStatus("published");
      return;
    }

    if (!validateForm()) {
      showToast("Please fix the highlighted errors.", "error");
      return;
    }

    setSaving(true);
    setMissingFields([]);
    try {
      const seoPayload = buildSeoPayload();
      const trimmedSlug = slug.trim().toLowerCase();
      const trimmedYoutubeUrl = youtubeUrl.trim();

      const updated = await articleService.update(articleId, {
        title: title.trim(),
        summary: summary.trim(),
        ...(!isSlugReadOnly && trimmedSlug ? { slug: trimmedSlug } : {}),
        body,
        bodyHtml,
        coverImage: coverImage
          ? { ...coverImage, alt: coverImage.alt.trim() }
          : null,
        youtubeUrl: trimmedYoutubeUrl || null,
        category: categoryId,
        subcategory: subcategoryId || null,
        tags: tags.map((t) => t.id),
        keywords,
        seo: seoPayload ?? null,
      });

      setStatus(updated.status);
      setSlug(updated.slug);
      setYoutubeUrl(updated.youtubeUrl ?? "");
      setYoutubeVideoId(updated.youtubeVideoId);
      setKeywords(updated.keywords ?? []);
      setIsDirty(false);
      setLastSavedAt(
        new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      );
      showToast("Changes saved.", "success");
      router.push("/admin/articles");
    } catch (err) {
      handleIncompleteArticleError(err);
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
          ...(details.youtubeUrl?.[0]
            ? { youtubeUrl: details.youtubeUrl[0] }
            : {}),
          ...(details.tags?.[0] ? { tags: details.tags[0] } : {}),
          ...(details.keywords?.[0] ? { keywords: details.keywords[0] } : {}),
        }));
      }

      const msg = getApiErrorMessage(err, "Failed to save article.");
      if (getApiErrorCode(err) === "ARTICLE_LOCKED") {
        setPermissionMessage(msg);
      }
      showToast(msg, "error");
    } finally {
      setSaving(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    saving,
    isReadOnly,
    articleId,
    createArticleWithStatus,
    handleIncompleteArticleError,
    title,
    summary,
    slug,
    isSlugReadOnly,
    body,
    bodyHtml,
    coverImage,
    youtubeUrl,
    categoryId,
    subcategoryId,
    tags,
    keywords,
    metaTitle,
    metaDescription,
    ogImage,
  ]);

  const refreshCurrentArticle = useCallback(
    async (id: string) => {
      const article = await articleService.getById(id);
      populateFromArticle(article);
    },
    [populateFromArticle],
  );

  const runWorkflowAction = async (
    action: () => Promise<Article>,
    successMessage: string,
    redirectToList = false,
  ) => {
    if (!articleId || workflowBusy) return;
    setWorkflowBusy(true);
    setMissingFields([]);
    try {
      const updated = await action();
      populateFromArticle(updated);
      setActiveDialog(null);
      showToast(successMessage, "success");
      if (redirectToList) {
        router.push("/admin/articles");
      }
    } catch (err) {
      if (!handleIncompleteArticleError(err)) {
        setActiveDialog(null);
      }
      showToast(getApiErrorMessage(err, "Action failed."), "error");
    } finally {
      setWorkflowBusy(false);
    }
  };

  const handleOpenWorkflowDialog = (dialog: WorkflowDialogType) => {
    if (!articleId) {
      if (dialog === "schedule") {
        if (!validateForm()) {
          showToast("Please fix the highlighted errors.", "error");
          return;
        }
        setActiveDialog("schedule");
      }
      return;
    }
    setActiveDialog(dialog);
  };

  const handleCategoryNamesChange = useCallback(
    (names: { categoryName: string; subcategoryName: string }) => {
      setCategoryName(names.categoryName);
      setSubcategoryName(names.subcategoryName);

      const generatedAlt = buildCategoryAltText(
        names.categoryName,
        names.subcategoryName,
      );
      if (!altTouched && generatedAlt) {
        setCoverImage((prev) => {
          if (!prev || prev.alt === generatedAlt) return prev;
          return { ...prev, alt: generatedAlt };
        });
        setFieldErrors((prev) => ({ ...prev, coverImage: undefined }));
      }
    },
    [altTouched],
  );

  const localKeywordCandidates = useMemo(
    () => [
      ...tags.map((t) => t.name),
      ...(categoryName ? [categoryName] : []),
      ...(subcategoryName ? [subcategoryName] : []),
    ],
    [tags, categoryName, subcategoryName],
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
      <ArticleActionBar
        isEditMode={isEditMode}
        isAdmin={isAdmin}
        isReadOnly={isReadOnly}
        status={status}
        lastSavedAt={lastSavedAt}
        saving={saving}
        workflowBusy={workflowBusy}
        onSave={() => void saveArticle()}
        onOpenDialog={(dialog) => handleOpenWorkflowDialog(dialog)}
      />

      <ArticleBanners
        isEditMode={isEditMode}
        status={status}
        permissionMessage={permissionMessage}
        scheduledAt={scheduledAt}
        missingFields={missingFields}
        onSwitchToWriteTab={() => setActiveTab("write")}
      />

      {/* Two-column layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
        {/* Left: Writing area */}
        <div className="space-y-5 rounded-lg border border-[#E5E7EB] bg-white p-5">
          {/* Write / Preview tabs */}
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
                className={`cursor-pointer rounded px-3.5 py-1.5 text-[13px] font-medium transition-colors ${activeTab === "write"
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
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded px-3.5 py-1.5 text-[13px] font-medium transition-colors ${activeTab === "preview"
                  ? "bg-[#14306E] text-white"
                  : "text-[#4B5563] hover:text-[#111827]"
                  }`}
              >
                <FiEye className="h-3.5 w-3.5" />
                Preview
              </button>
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
                  placeholder="വാർത്തയുടെ തലക്കെട്ട്…"
                  className={`font-ml h-11 w-full rounded-md border bg-white px-3.5 text-[15px] text-[#111827] outline-none transition-colors focus:border-[#14306E] disabled:cursor-not-allowed disabled:bg-[#F3F4F6] ${fieldErrors.title ? "border-[#C81E2B]" : "border-[#D1D5DB]"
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
                    Summary{" "}
                    <span className="font-normal text-[#6B7280]">(optional)</span>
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
                  placeholder="വാർത്തയുടെ ചുരുക്കം…"
                  className={`font-ml w-full rounded-md border bg-white px-3.5 py-2.5 text-[14px] text-[#111827] outline-none transition-colors focus:border-[#14306E] disabled:cursor-not-allowed disabled:bg-[#F3F4F6] ${fieldErrors.summary ? "border-[#C81E2B]" : "border-[#D1D5DB]"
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
                  Body{" "}
                  <span className="font-normal text-[#6B7280]">(optional)</span>
                </label>
                <RichTextEditor
                  key={editorKey}
                  initialContent={initialBody}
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
            <article className="font-malayalam space-y-4">
              <ArticleHeroMedia
                title={title || "Untitled article"}
                heroImage={
                  coverImage?.url
                    ? buildCloudinaryUrl(coverImage.url, { width: 1200 })
                    : ""
                }
                heroImageAlt={coverImage?.alt || title || "Article cover image"}
                youtubeUrl={youtubeUrl.trim() || null}
                youtubeVideoId={
                  extractYoutubeVideoId(youtubeUrl) ?? youtubeVideoId ?? null
                }
                priority={false}
                forceLight
              />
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
                className="article-content article-content--light font-malayalam"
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
                if (!img) {
                  setAltTouched(false);
                  setCoverImage(null);
                  setIsDirty(true);
                  return;
                }

                const isNewUpload =
                  !coverImage || img.publicId !== coverImage.publicId;
                if (isNewUpload) {
                  const autoAlt = buildCategoryAltText(
                    categoryName,
                    subcategoryName,
                  );
                  const manualAlt = img.alt.trim();
                  setAltTouched(Boolean(manualAlt));
                  setCoverImage({ ...img, alt: manualAlt || autoAlt });
                  if (manualAlt || autoAlt) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      coverImage: undefined,
                    }));
                  }
                } else {
                  setAltTouched(true);
                  setCoverImage(img);
                  if (img.alt.trim()) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      coverImage: undefined,
                    }));
                  }
                }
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

          {/* Optional YouTube Video Link */}
          <div
            id="article-youtube-section"
            className="rounded-lg border border-[#E5E7EB] bg-white p-5"
          >
            <YoutubeField
              id="article-youtube-url"
              label="YouTube Video Link (optional)"
              required={false}
              disabled={isReadOnly}
              entityLabel="article"
              value={youtubeUrl}
              videoId={extractYoutubeVideoId(youtubeUrl) ?? youtubeVideoId}
              canUseTitle={false}
              onChange={(val) => {
                setYoutubeUrl(val);
                setYoutubeVideoId(extractYoutubeVideoId(val) ?? undefined);
                setFieldErrors((prev) => ({ ...prev, youtubeUrl: undefined }));
                setIsDirty(true);
              }}
              onPreviewFetched={(preview) => {
                setYoutubeVideoId(preview.videoId);
              }}
              error={fieldErrors.youtubeUrl}
            />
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
              onNamesChange={handleCategoryNamesChange}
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
                Slug{" "}
                <span className="font-normal text-[#6B7280]">(optional)</span>
              </label>
              <input
                id="article-slug"
                type="text"
                disabled={isSlugReadOnly}
                value={slug}
                onChange={(e) => {
                  const next = e.target.value.toLowerCase();
                  setSlugTouched(Boolean(next.trim()));
                  setSlug(next);
                  setFieldErrors((prev) => ({ ...prev, slug: undefined }));
                  setIsDirty(true);
                }}
                placeholder="Auto-generated from title (or e.g. kerala-budget-2026)"
                className="h-10 w-full rounded-md border border-[#D1D5DB] bg-white px-3 font-mono text-[13px] text-[#111827] outline-none focus:border-[#14306E] disabled:cursor-not-allowed disabled:bg-[#F3F4F6] disabled:text-[#6B7280]"
              />
              <p className="mt-1 text-[12px] text-[#6B7280]">
                {isEditMode && status === "published"
                  ? "Slug is locked after publishing."
                  : "Leave blank to auto-generate a unique URL slug (works for Malayalam titles too)."}
              </p>
              {fieldErrors.slug && (
                <p className="mt-1 text-[12.5px] text-[#C81E2B]">
                  {fieldErrors.slug}
                </p>
              )}
            </div>
          </div>

          <ArticleKeywordsSection
            value={keywords}
            onChange={(nextKeywords) => {
              setKeywords(nextKeywords);
              setFieldErrors((prev) => ({ ...prev, keywords: undefined }));
              setIsDirty(true);
            }}
            disabled={isReadOnly}
            error={fieldErrors.keywords}
            localCandidates={localKeywordCandidates}
          />

          <ArticleSeoSection
            seoOpen={seoOpen}
            isReadOnly={isReadOnly}
            metaTitle={metaTitle}
            metaDescription={metaDescription}
            ogImage={ogImage}
            fieldErrors={fieldErrors as Record<string, string>}
            onToggleOpen={() => setSeoOpen((o) => !o)}
            onMetaTitleChange={(value) => {
              setMetaTitle(value);
              setIsDirty(true);
            }}
            onMetaDescriptionChange={(value) => {
              setMetaDescription(value);
              setIsDirty(true);
            }}
            onOgImageChange={(value) => {
              setOgImage(value);
              setIsDirty(true);
            }}
          />

          {/* History panel (for saved articles) */}
          {isEditMode && articleId && (
            <ArticleHistoryPanel history={statusHistory} />
          )}
        </div>
      </div>

      <ArticleWorkflowDialogs
        activeDialog={activeDialog}
        isLoading={workflowBusy || saving}
        onClose={() => setActiveDialog(null)}
        onConfirmSchedule={(iso) => {
          if (!articleId) {
            void createArticleWithStatus("scheduled", iso);
            return;
          }
          void runWorkflowAction(
            () => articleService.schedule(articleId, iso),
            "Article scheduled.",
            true,
          );
        }}
        onConfirmPublish={() =>
          void runWorkflowAction(
            () => articleService.publish(articleId!),
            "Article published.",
            true,
          )
        }
        onConfirmArchive={() =>
          void runWorkflowAction(
            () => articleService.archive(articleId!),
            "Article archived.",
            true,
          )
        }
        onConfirmRestore={() =>
          void runWorkflowAction(
            () => articleService.restore(articleId!),
            "Article restored and published.",
            true,
          )
        }
      />
    </div>
  );
}
