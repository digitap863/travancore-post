"use client";

import type { AdLayoutSummary, Category } from "@/types/api";

interface AdTargetingSectionProps {
  allLayouts: AdLayoutSummary[];
  allCategories: Category[];
  targetLayouts: string[];
  targetCategories: string[];
  onToggleLayout: (layout: string) => void;
  onToggleCategory: (categoryId: string) => void;
}

export function AdTargetingSection({
  allLayouts,
  allCategories,
  targetLayouts,
  targetCategories,
  onToggleLayout,
  onToggleCategory,
}: AdTargetingSectionProps) {
  return (
    <section className="space-y-4 rounded-lg border border-[#E5E7EB] bg-white p-5">
      <div>
        <h3 className="text-[15px] font-semibold text-[#111827]">
          4. Targeting (optional)
        </h3>
        <p className="mt-0.5 text-[12.5px] text-[#6B7280]">
          Leave empty for no restriction.
        </p>
      </div>

      {/* Layouts */}
      <div>
        <p className="mb-2 text-[13px] font-medium text-[#374151]">Layouts</p>
        <div className="flex flex-wrap gap-2">
          {allLayouts.map((l) => {
            const checked = targetLayouts.includes(l.layout);
            return (
              <label
                key={l.layout}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 text-[12.5px] font-medium ${
                  checked
                    ? "border-[#14306E] bg-[#14306E]/10 text-[#14306E]"
                    : "border-[#D1D5DB] bg-white text-[#374151]"
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleLayout(l.layout)}
                  className="h-3.5 w-3.5 accent-[#14306E]"
                />
                {l.layout}
              </label>
            );
          })}
        </div>
      </div>

      {/* Categories */}
      <div>
        <p className="mb-2 text-[13px] font-medium text-[#374151]">
          Categories
        </p>
        <div className="max-h-48 space-y-2 overflow-y-auto rounded-md border border-[#E5E7EB] p-3">
          {allCategories.map((cat) => {
            const checked = targetCategories.includes(cat.id);
            return (
              <div key={cat.id} className="space-y-1">
                <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] font-medium text-[#111827]">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleCategory(cat.id)}
                    className="h-3.5 w-3.5 accent-[#14306E]"
                  />
                  <span>{cat.name}</span>
                </label>
                {cat.subcategories?.length > 0 && (
                  <div className="pl-6 text-[11.5px] text-[#6B7280]">
                    Subcategories:{" "}
                    {cat.subcategories.map((s) => s.name).join(", ")}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
