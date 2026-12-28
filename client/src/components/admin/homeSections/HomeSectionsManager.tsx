"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FiAlertCircle, FiLayout, FiRefreshCw, FiSave } from "react-icons/fi";
import { Button } from "@/components/ui/Button";
import { useToastStore } from "@/components/ui/Toast";
import {
  homeSectionService,
  type AdminHomeSection,
  type AdminHomeSectionCategory,
} from "@/services/admin/homeSection.service";
import { getApiErrorMessage } from "@/services/adminApi";

export function HomeSectionsManager() {
  const router = useRouter();
  const showToast = useToastStore((state) => state.showToast);

  const [sections, setSections] = useState<AdminHomeSection[]>([]);
  const [categories, setCategories] = useState<AdminHomeSectionCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await homeSectionService.get();
      setSections(data.sections);
      setCategories(data.categories);
      setDirty(false);
    } catch (err) {
      setError(
        getApiErrorMessage(err, "Failed to load homepage section settings."),
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const updateSection = (
    key: string,
    patch: Partial<Pick<AdminHomeSection, "title" | "categorySlug">>,
  ) => {
    setSections((prev) =>
      prev.map((sec) => (sec.key === key ? { ...sec, ...patch } : sec)),
    );
    setDirty(true);
  };

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const updated = await homeSectionService.save(
        sections.map((sec) => ({
          key: sec.key,
          ...(sec.hasTitle ? { title: sec.title.trim() } : {}),
          categorySlug: sec.categorySlug,
        })),
      );
      setSections(updated);
      setDirty(false);
      showToast("Homepage sections updated.", "success");
      router.push("/admin/dashboard");
    } catch (err) {
      showToast(
        getApiErrorMessage(err, "Failed to save homepage sections."),
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="h-20 animate-pulse rounded-lg border border-[#E5E7EB] bg-white"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center justify-center rounded-lg border border-[#C81E2B]/25 bg-white px-6 py-12 text-center"
      >
        <FiAlertCircle className="h-8 w-8 text-[#C81E2B]" />
        <p className="mt-3 text-[15px] font-medium text-[#111827]">
          Could not load homepage sections
        </p>
        <p className="mt-1 text-[13.5px] text-[#6B7280]">{error}</p>
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<FiRefreshCw className="h-3.5 w-3.5" />}
          onClick={() => void loadData()}
          className="mt-4"
        >
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E5E7EB] bg-white px-5 py-4">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#14306E]/10 text-[#14306E]">
            <FiLayout className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-[15px] font-semibold text-[#111827]">
              Homepage Sections
            </h2>
            <p className="text-[13px] text-[#6B7280]">
              Choose which category appears in each homepage section and edit
              section headings.
            </p>
          </div>
        </div>

        <Button
          onClick={() => void handleSave()}
          disabled={saving || !dirty}
          leftIcon={<FiSave className="h-4 w-4" />}
        >
          {saving ? "Saving…" : "Save Changes"}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {sections.map((section) => {
          const categoryMissing =
            section.categorySlug !== "all" &&
            !categories.some((c) => c.slug === section.categorySlug);

          return (
            <div
              key={section.key}
              className="flex flex-col gap-3.5 rounded-lg border border-[#E5E7EB] bg-white p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex rounded bg-[#F3F4F6] px-2 py-0.5 font-mono text-[11px] text-[#4B5563]">
                    {section.key}
                  </span>
                  <h3 className="mt-1.5 text-[15px] font-semibold text-[#111827]">
                    {section.label}
                  </h3>
                </div>
                <span className="shrink-0 rounded-full bg-[#14306E]/10 px-2 py-0.5 text-[11px] font-medium text-[#14306E]">
                  #{section.order}
                </span>
              </div>

              {section.hasTitle && (
                <div>
                  <label
                    htmlFor={`hs-title-${section.key}`}
                    className="mb-1 block text-[12.5px] font-medium text-[#374151]"
                  >
                    Section Title
                  </label>
                  <input
                    id={`hs-title-${section.key}`}
                    type="text"
                    maxLength={100}
                    value={section.title}
                    onChange={(e) =>
                      updateSection(section.key, { title: e.target.value })
                    }
                    placeholder="Enter section heading…"
                    className="h-10 w-full rounded-md border border-[#D1D5DB] bg-white px-3 text-[14px] text-[#111827] outline-none transition-colors focus:border-[#14306E]"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor={`hs-cat-${section.key}`}
                  className="mb-1 block text-[12.5px] font-medium text-[#374151]"
                >
                  Category
                </label>
                <select
                  id={`hs-cat-${section.key}`}
                  value={section.categorySlug}
                  onChange={(e) =>
                    updateSection(section.key, { categorySlug: e.target.value })
                  }
                  className="h-10 w-full rounded-md border border-[#D1D5DB] bg-white px-3 text-[14px] text-[#111827] outline-none transition-colors focus:border-[#14306E]"
                >
                  <option value="all">All categories (Latest)</option>
                  {categoryMissing && (
                    <option value={section.categorySlug}>
                      {section.categorySlug} (current — inactive/missing)
                    </option>
                  )}
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.slug}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          );
        })}
      </div>

      {dirty && (
        <div className="flex items-center justify-end">
          <Button
            onClick={() => void handleSave()}
            disabled={saving}
            leftIcon={<FiSave className="h-4 w-4" />}
          >
            {saving ? "Saving…" : "Save Changes"}
          </Button>
        </div>
      )}
    </div>
  );
}
