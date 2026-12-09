"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  FiAlertCircle,
  FiEdit2,
  FiFileText,
  FiPlus,
  FiRefreshCw,
  FiTrash2,
} from "react-icons/fi";
import { ArticleFilters } from "@/components/admin/articles/ArticleFilters";
import { ArticleStatusTabs } from "@/components/admin/articles/ArticleStatusTabs";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { LanguageBadge } from "@/components/ui/LanguageBadge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Table, type TableColumn } from "@/components/ui/Table";
import { useToastStore } from "@/components/ui/Toast";
import { buildCloudinaryUrl } from "@/lib/cloudinary";
import { formatKolkataDate, formatKolkataDateTime } from "@/lib/dateFormat";
import {
  adminUserService,
  categoryService,
  getApiErrorMessage,
} from "@/services/adminApi";
import { useArticleStore } from "@/stores/admin/articleStore";
import { useAuthStore } from "@/stores/admin/authStore";
import type {
  AdminUser,
  Article,
  ArticleLanguage,
  ArticleStatus,
  Category,
} from "@/types/api";

export function ArticlesManager() {
  const showToast = useToastStore((state) => state.showToast);
  const currentUser = useAuthStore((state) => state.user);
  const isAdmin = currentUser?.role === "admin";

  const articles = useArticleStore((state) => state.articles);
  const stats = useArticleStore((state) => state.stats);
  const pagination = useArticleStore((state) => state.pagination);
  const loading = useArticleStore((state) => state.loading);
  const error = useArticleStore((state) => state.error);
  const fetchArticles = useArticleStore((state) => state.fetchArticles);
  const fetchStats = useArticleStore((state) => state.fetchStats);
  const deleteArticleFromStore = useArticleStore((state) => state.deleteArticle);

  const [categories, setCategories] = useState<Category[]>([]);
  const [authors, setAuthors] = useState<AdminUser[]>([]);

  // Filters
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | ArticleStatus>("");
  const [languageFilter, setLanguageFilter] = useState<"" | ArticleLanguage>("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [authorFilter, setAuthorFilter] = useState("");
  const [page, setPage] = useState(1);

  const [deletingArticle, setDeletingArticle] = useState<Article | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    categoryService
      .list()
      .then((items) => setCategories(items.sort((a, b) => a.order - b.order)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!isAdmin) return;
    adminUserService
      .list(100)
      .then(setAuthors)
      .catch(() => {});
  }, [isAdmin]);

  const buildQuery = useCallback(
    () => ({
      page,
      limit: 20,
      sort: "-updatedAt",
      ...(statusFilter ? { status: statusFilter } : {}),
      ...(languageFilter ? { language: languageFilter } : {}),
      ...(categoryFilter ? { category: categoryFilter } : {}),
      ...(isAdmin && authorFilter ? { author: authorFilter } : {}),
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
    }),
    [
      page,
      statusFilter,
      languageFilter,
      categoryFilter,
      authorFilter,
      debouncedSearch,
      isAdmin,
    ],
  );

  const loadArticles = useCallback(() => {
    void fetchArticles(buildQuery());
  }, [fetchArticles, buildQuery]);

  useEffect(() => {
    loadArticles();
    void fetchStats();
  }, [loadArticles, fetchStats]);

  const handleDeleteConfirm = async () => {
    if (!deletingArticle || deleting) return;
    setDeleting(true);
    try {
      await deleteArticleFromStore(deletingArticle._id, buildQuery());
      showToast("Article deleted successfully.", "success");
      setDeletingArticle(null);
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to delete article."), "error");
      setDeletingArticle(null);
    } finally {
      setDeleting(false);
    }
  };

  const columns: TableColumn<Article>[] = [
    {
      key: "cover",
      header: "Cover",
      render: (row) =>
        row.coverImage?.url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={buildCloudinaryUrl(row.coverImage.url, { width: 160 })}
            alt={row.coverImage.alt || row.title}
            className="h-11 w-16 rounded object-cover"
          />
        ) : (
          <div className="flex h-11 w-16 items-center justify-center rounded bg-[#F3F4F6] text-[#9CA3AF]">
            <FiFileText className="h-4 w-4" />
          </div>
        ),
    },
    {
      key: "title",
      header: "Title",
      render: (row) => (
        <div className="max-w-xs">
          <Link
            href={`/admin/articles/${row._id}/edit`}
            className={`line-clamp-2 font-medium text-[#111827] hover:text-[#14306E] ${
              row.language === "ml" ? "font-ml" : ""
            }`}
          >
            {row.title}
          </Link>
          <p className="mt-0.5 truncate font-mono text-[11.5px] text-[#6B7280]">
            {row.slug}
          </p>
        </div>
      ),
    },
    {
      key: "language",
      header: "Lang",
      render: (row) => <LanguageBadge language={row.language} />,
    },
    {
      key: "category",
      header: "Category",
      render: (row) => (
        <div className="text-[13.5px] text-[#374151]">
          <div>{row.category?.name?.en ?? "—"}</div>
          {row.subcategory?.name?.en && (
            <div className="text-[12px] text-[#6B7280]">
              {row.subcategory.name.en}
            </div>
          )}
        </div>
      ),
    },
    {
      key: "author",
      header: "Author",
      render: (row) => (
        <span className="text-[13.5px] text-[#374151]">
          {row.author?.name ?? "—"}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <div className="space-y-1">
          <StatusBadge status={row.status} />
          {row.status === "scheduled" && row.scheduledAt && (
            <p className="whitespace-nowrap text-[11.5px] text-[#1E40AF]">
              {formatKolkataDateTime(row.scheduledAt)}
            </p>
          )}
          {row.status === "published" && row.publishedAt && (
            <p className="whitespace-nowrap text-[11.5px] text-[#166534]">
              {formatKolkataDate(row.publishedAt)}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "updatedAt",
      header: "Updated",
      render: (row) => (
        <span className="whitespace-nowrap text-[12.5px] text-[#6B7280]">
          {new Date(row.updatedAt).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      render: (row) => (
        <div className="flex items-center justify-end gap-1">
          <Link
            href={`/admin/articles/${row._id}/edit`}
            aria-label={`Edit ${row.title}`}
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#4B5563] transition-colors hover:bg-[#14306E]/10 hover:text-[#14306E]"
          >
            <FiEdit2 className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => setDeletingArticle(row)}
            aria-label={`Delete ${row.title}`}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#4B5563] transition-colors hover:bg-[#FEF2F2] hover:text-[#C81E2B]"
          >
            <FiTrash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  const hasActiveFilters = Boolean(
    debouncedSearch ||
      statusFilter ||
      languageFilter ||
      categoryFilter ||
      authorFilter,
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-[20px] font-semibold text-[#111827]">Articles</h2>
          <p className="mt-0.5 text-[13.5px] text-[#6B7280]">
            {isAdmin
              ? "Manage all newsroom articles across English and Malayalam."
              : "Create and manage your own draft articles."}
          </p>
        </div>
        <Link href="/admin/articles/new">
          <Button leftIcon={<FiPlus className="h-4 w-4" />}>New article</Button>
        </Link>
      </div>

      <ArticleStatusTabs
        stats={stats}
        statusFilter={statusFilter}
        isAdmin={isAdmin}
        onSelectStatus={(nextStatus) => {
          setStatusFilter(nextStatus);
          setPage(1);
        }}
      />

      <ArticleFilters
        search={search}
        statusFilter={statusFilter}
        languageFilter={languageFilter}
        categoryFilter={categoryFilter}
        authorFilter={authorFilter}
        categories={categories}
        authors={authors}
        isAdmin={isAdmin}
        onSearchChange={setSearch}
        onStatusChange={(next) => {
          setStatusFilter(next);
          setPage(1);
        }}
        onLanguageChange={(next) => {
          setLanguageFilter(next);
          setPage(1);
        }}
        onCategoryChange={(next) => {
          setCategoryFilter(next);
          setPage(1);
        }}
        onAuthorChange={(next) => {
          setAuthorFilter(next);
          setPage(1);
        }}
      />

      {error ? (
        <div
          role="alert"
          className="flex flex-col items-center justify-center rounded-lg border border-[#C81E2B]/25 bg-white px-6 py-12 text-center"
        >
          <FiAlertCircle className="h-8 w-8 text-[#C81E2B]" />
          <p className="mt-3 text-[15px] font-medium text-[#111827]">
            Could not load articles
          </p>
          <p className="mt-1 text-[13.5px] text-[#6B7280]">{error}</p>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<FiRefreshCw className="h-3.5 w-3.5" />}
            onClick={loadArticles}
            className="mt-4"
          >
            Retry
          </Button>
        </div>
      ) : !loading && articles.length === 0 && !hasActiveFilters ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#D1D5DB] bg-white px-6 py-14 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#14306E]/10 text-[#14306E]">
            <FiFileText className="h-5 w-5" />
          </div>
          <p className="mt-3 text-[15px] font-medium text-[#111827]">
            No articles yet
          </p>
          <p className="mt-1 text-[13.5px] text-[#6B7280]">
            Start writing your first English or Malayalam news story.
          </p>
          <Link href="/admin/articles/new" className="mt-4">
            <Button leftIcon={<FiPlus className="h-4 w-4" />}>
              New article
            </Button>
          </Link>
        </div>
      ) : (
        <>
          <Table
            columns={columns}
            data={articles}
            rowKey={(row) => row._id}
            isLoading={loading}
            emptyMessage="No articles match your filters."
          />

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between rounded-lg border border-[#E5E7EB] bg-white px-4 py-3 text-[13px] text-[#4B5563]">
              <span>
                Page {pagination.page} of {pagination.totalPages} ({pagination.total}{" "}
                articles)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={page <= 1 || loading}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={page >= pagination.totalPages || loading}
                  onClick={() =>
                    setPage((p) => Math.min(pagination.totalPages, p + 1))
                  }
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        isOpen={Boolean(deletingArticle)}
        onClose={() => setDeletingArticle(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete article"
        message={
          deletingArticle
            ? `Are you sure you want to delete "${deletingArticle.title}"? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete"
        isLoading={deleting}
      />
    </div>
  );
}
