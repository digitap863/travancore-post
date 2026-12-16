"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FiAlertCircle,
  FiAlertTriangle,
  FiArrowLeft,
  FiExternalLink,
  FiSave,
} from "react-icons/fi";
import { AdPreview } from "@/components/admin/ads/AdPreview";
import { AdTargetingSection } from "@/components/admin/ads/AdTargetingSection";
import { DateRangePicker } from "@/components/admin/ads/DateRangePicker";
import { SlotPicker } from "@/components/admin/ads/SlotPicker";
import { Button } from "@/components/ui/Button";
import { ImageUploader } from "@/components/ui/ImageUploader";
import { useToastStore } from "@/components/ui/Toast";
import {
  kolkataInputToIso,
  toKolkataDateTimeInput,
} from "@/lib/dateFormat";
import {
  adService,
  categoryService,
  getApiErrorMessage,
  getApiFieldErrors,
  slotService,
} from "@/services/adminApi";
import type {
  Ad,
  AdLayoutSummary,
  AdSlot,
  Category,
  MediaImage,
} from "@/types/api";

interface AdFormProps {
  adId?: string;
}

interface FieldErrors {
  advertiserName?: string;
  title?: string;
  targetUrl?: string;
  slots?: string;
  creative?: string;
  mobileCreative?: string;
  dates?: string;
}

export function AdForm({ adId }: AdFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedSlot = searchParams.get("slot") ?? undefined;
  const duplicateId = searchParams.get("duplicate") ?? undefined;

  const showToast = useToastStore((state) => state.showToast);
  const isEditMode = Boolean(adId);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [allSlots, setAllSlots] = useState<AdSlot[]>([]);
  const [allLayouts, setAllLayouts] = useState<AdLayoutSummary[]>([]);
  const [allCategories, setAllCategories] = useState<Category[]>([]);

  // Form fields
  const [advertiserName, setAdvertiserName] = useState("");
  const [title, setTitle] = useState("");
  const [targetUrl, setTargetUrl] = useState("https://");
  const [selectedSlots, setSelectedSlots] = useState<string[]>(
    preselectedSlot ? [preselectedSlot] : [],
  );
  const [creative, setCreative] = useState<MediaImage | null>(null);
  const [mobileCreative, setMobileCreative] = useState<MediaImage | null>(null);

  const [targetLayouts, setTargetLayouts] = useState<string[]>([]);
  const [targetCategories, setTargetCategories] = useState<string[]>([]);

  const [startDateInput, setStartDateInput] = useState(() =>
    toKolkataDateTimeInput(new Date()),
  );
  const [endDateInput, setEndDateInput] = useState(() =>
    toKolkataDateTimeInput(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)),
  );
  const [weight, setWeight] = useState(1);

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [savingMode, setSavingMode] = useState<"draft" | "active" | null>(null);
  const [isDirty, setIsDirty] = useState(false);

  const applyAdToForm = useCallback((ad: Ad, isDuplicate: boolean) => {
    setAdvertiserName(ad.advertiserName);
    setTitle(isDuplicate ? `${ad.title} (Copy)` : ad.title);
    setTargetUrl(ad.targetUrl);
    setSelectedSlots(ad.slots);
    setCreative(ad.creative);
    setMobileCreative(ad.mobileCreative ?? null);
    setTargetLayouts(ad.targeting.layouts ?? []);
    setTargetCategories(
      (ad.targeting.categories ?? []).map((c) =>
        typeof c === "string" ? c : c._id,
      ),
    );
    setWeight(ad.weight ?? 1);

    if (isDuplicate) {
      setStartDateInput("");
      setEndDateInput("");
    } else {
      setStartDateInput(toKolkataDateTimeInput(new Date(ad.startDate)));
      setEndDateInput(toKolkataDateTimeInput(new Date(ad.endDate)));
    }
    setIsDirty(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError(null);

    Promise.all([
      slotService.list(),
      slotService.listLayouts(),
      categoryService.list(),
      adId
        ? adService.getById(adId)
        : duplicateId
          ? adService.getById(duplicateId)
          : Promise.resolve(null),
    ])
      .then(([slotsRes, layoutsRes, catsRes, adRes]) => {
        if (cancelled) return;
        setAllSlots(slotsRes);
        setAllLayouts(layoutsRes);
        setAllCategories(catsRes.sort((a, b) => a.order - b.order));
        if (adRes) {
          applyAdToForm(adRes, Boolean(duplicateId));
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(getApiErrorMessage(err, "Failed to load ad form data."));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [adId, duplicateId, applyAdToForm]);

  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  const selectedSlotObjects = useMemo(
    () => allSlots.filter((s) => selectedSlots.includes(s.key)),
    [allSlots, selectedSlots],
  );

  const primarySlot = selectedSlotObjects[0] ?? null;
  const hasMobileSize = Boolean(
    primarySlot?.mobile.width && primarySlot?.mobile.height,
  );

  const isValidHttpsUrl = (url: string): boolean => {
    try {
      const parsed = new URL(url.trim());
      return parsed.protocol === "https:";
    } catch {
      return false;
    }
  };

  const validate = (): boolean => {
    const errors: FieldErrors = {};

    if (!advertiserName.trim()) {
      errors.advertiserName = "Advertiser name is required.";
    }
    if (!title.trim()) {
      errors.title = "Internal title is required.";
    }
    if (!isValidHttpsUrl(targetUrl)) {
      errors.targetUrl = "Target URL must be a valid https:// URL.";
    }
    if (selectedSlots.length === 0) {
      errors.slots = "Select at least one slot.";
    }
    if (!creative?.url) {
      errors.creative = "Main creative image is required.";
    } else if (!creative.alt.trim()) {
      errors.creative = "Alt text is required on the main creative.";
    }
    if (mobileCreative?.url && !mobileCreative.alt.trim()) {
      errors.mobileCreative = "Alt text is required on the mobile creative.";
    }
    if (!startDateInput || !endDateInput) {
      errors.dates = "Start and end dates are required.";
    } else {
      const startMs = Date.parse(kolkataInputToIso(startDateInput));
      const endMs = Date.parse(kolkataInputToIso(endDateInput));
      if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs <= startMs) {
        errors.dates = "End date must be after start date.";
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async (targetStatus: "draft" | "active") => {
    if (savingMode) return;
    if (!validate()) {
      showToast("Please fix the highlighted errors.", "error");
      return;
    }

    setSavingMode(targetStatus);
    try {
      const startIso = kolkataInputToIso(startDateInput);
      const endIso = kolkataInputToIso(endDateInput);

      const payload = {
        advertiserName: advertiserName.trim(),
        title: title.trim(),
        creative: { ...creative!, alt: creative!.alt.trim() },
        ...(hasMobileSize && mobileCreative?.url
          ? {
              mobileCreative: {
                ...mobileCreative,
                alt: mobileCreative.alt.trim(),
              },
            }
          : {}),
        targetUrl: targetUrl.trim(),
        slots: selectedSlots,
        targeting: {
          layouts: targetLayouts,
          categories: targetCategories,
        },
        startDate: startIso,
        endDate: endIso,
        status: targetStatus,
        weight,
      };

      if (isEditMode && adId) {
        await adService.update(adId, {
          ...payload,
          mobileCreative:
            hasMobileSize && mobileCreative?.url
              ? { ...mobileCreative, alt: mobileCreative.alt.trim() }
              : null,
        });
        setIsDirty(false);
        showToast(
          targetStatus === "active"
            ? "Ad saved and activated."
            : "Draft saved.",
          "success",
        );
        if (targetStatus === "active") {
          router.push("/admin/ads");
        }
      } else {
        const created = await adService.create(payload);
        setIsDirty(false);
        showToast(
          targetStatus === "active"
            ? "Ad created and activated."
            : "Draft saved.",
          "success",
        );
        if (targetStatus === "active") {
          router.push("/admin/ads");
        } else {
          router.replace(`/admin/ads/${created.id}/edit`);
        }
      }
    } catch (err) {
      const details = getApiFieldErrors(err);
      if (details) {
        setFieldErrors((prev) => ({
          ...prev,
          ...(details.advertiserName?.[0]
            ? { advertiserName: details.advertiserName[0] }
            : {}),
          ...(details.title?.[0] ? { title: details.title[0] } : {}),
          ...(details.targetUrl?.[0]
            ? { targetUrl: details.targetUrl[0] }
            : {}),
          ...(details.slots?.[0] ? { slots: details.slots[0] } : {}),
          ...(details.creative?.[0] ? { creative: details.creative[0] } : {}),
          ...(details.mobileCreative?.[0]
            ? { mobileCreative: details.mobileCreative[0] }
            : {}),
          ...(details.endDate?.[0] ? { dates: details.endDate[0] } : {}),
        }));
      }
      showToast(getApiErrorMessage(err, "Failed to save ad."), "error");
    } finally {
      setSavingMode(null);
    }
  };

  const toggleItem = <T extends string>(
    list: T[],
    item: T,
    setter: (next: T[]) => void,
  ) => {
    setIsDirty(true);
    setter(
      list.includes(item) ? list.filter((i) => i !== item) : [...list, item],
    );
  };

  const endDateIsPast =
    Boolean(endDateInput) &&
    Date.parse(kolkataInputToIso(endDateInput)) <= Date.now();

  if (loading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center rounded-lg border border-[#E5E7EB] bg-white">
        <div className="flex items-center gap-3 text-[14px] text-[#4B5563]">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#14306E] border-t-transparent" />
          Loading ad form…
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
          Could not load ad
        </p>
        <p className="mt-1 text-[13.5px] text-[#6B7280]">{loadError}</p>
        <Link href="/admin/ads" className="mt-4">
          <Button variant="secondary" size="sm">
            Back to ads
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Action bar */}
      <div className="flex flex-col gap-3 rounded-lg border border-[#E5E7EB] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/ads"
            className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#4B5563] hover:text-[#14306E]"
          >
            <FiArrowLeft className="h-4 w-4" />
            Ads
          </Link>
          <span className="text-[#D1D5DB]">/</span>
          <h2 className="text-[17px] font-semibold text-[#111827]">
            {isEditMode ? "Edit ad" : duplicateId ? "Duplicate ad" : "New ad"}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/admin/ads">
            <Button variant="ghost" disabled={Boolean(savingMode)}>
              Cancel
            </Button>
          </Link>
          <Button
            variant="secondary"
            leftIcon={<FiSave className="h-4 w-4" />}
            isLoading={savingMode === "draft"}
            disabled={Boolean(savingMode)}
            onClick={() => void handleSave("draft")}
          >
            Save draft
          </Button>
          <Button
            isLoading={savingMode === "active"}
            disabled={Boolean(savingMode)}
            onClick={() => void handleSave("active")}
          >
            Save and activate
          </Button>
        </div>
      </div>

      {/* Warning if activating with missing creative or past end date */}
      {(!creative?.url || endDateIsPast) && (
        <div className="flex items-start gap-2.5 rounded-lg border border-[#F59E0B]/40 bg-[#FFFBEB] px-4 py-3 text-[13px] text-[#92400E]">
          <FiAlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            {!creative?.url && endDateIsPast
              ? "This ad has no creative and its end date is in the past — it will not serve until both are updated."
              : !creative?.url
                ? "Upload a creative image before activating this ad."
                : "The selected end date is in the past; activating this ad will not serve it to readers."}
          </span>
        </div>
      )}

      {/* Two-column layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(320px,2fr)]">
        {/* Left: Form sections */}
        <div className="space-y-5">
          {/* Section 1: Details */}
          <section className="space-y-4 rounded-lg border border-[#E5E7EB] bg-white p-5">
            <h3 className="text-[15px] font-semibold text-[#111827]">
              1. Campaign Details
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="ad-advertiser"
                  className="mb-1 block text-[13px] font-medium text-[#374151]"
                >
                  Advertiser Name <span className="text-[#C81E2B]">*</span>
                </label>
                <input
                  id="ad-advertiser"
                  type="text"
                  value={advertiserName}
                  onChange={(e) => {
                    setAdvertiserName(e.target.value);
                    setIsDirty(true);
                  }}
                  placeholder="e.g. Kerala Silks"
                  className="h-10 w-full rounded-md border border-[#D1D5DB] px-3 text-[14px] outline-none focus:border-[#14306E]"
                />
                {fieldErrors.advertiserName && (
                  <p className="mt-1 text-[12px] text-[#C81E2B]">
                    {fieldErrors.advertiserName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="ad-title"
                  className="mb-1 block text-[13px] font-medium text-[#374151]"
                >
                  Internal Title <span className="text-[#C81E2B]">*</span>
                </label>
                <input
                  id="ad-title"
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setIsDirty(true);
                  }}
                  placeholder="e.g. Onam Sidebar 2026"
                  className="h-10 w-full rounded-md border border-[#D1D5DB] px-3 text-[14px] outline-none focus:border-[#14306E]"
                />
                {fieldErrors.title && (
                  <p className="mt-1 text-[12px] text-[#C81E2B]">
                    {fieldErrors.title}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="ad-target-url"
                className="mb-1 block text-[13px] font-medium text-[#374151]"
              >
                Target URL (https://) <span className="text-[#C81E2B]">*</span>
              </label>
              <div className="flex gap-2">
                <input
                  id="ad-target-url"
                  type="url"
                  value={targetUrl}
                  onChange={(e) => {
                    setTargetUrl(e.target.value);
                    setIsDirty(true);
                  }}
                  placeholder="https://example.com"
                  className="h-10 flex-1 rounded-md border border-[#D1D5DB] px-3 text-[14px] outline-none focus:border-[#14306E]"
                />
                <Button
                  variant="secondary"
                  leftIcon={<FiExternalLink className="h-3.5 w-3.5" />}
                  disabled={!isValidHttpsUrl(targetUrl)}
                  onClick={() =>
                    window.open(targetUrl.trim(), "_blank", "noopener,noreferrer")
                  }
                >
                  Test link
                </Button>
              </div>
              {fieldErrors.targetUrl && (
                <p className="mt-1 text-[12px] text-[#C81E2B]">
                  {fieldErrors.targetUrl}
                </p>
              )}
            </div>
          </section>

          {/* Section 2: Slots */}
          <section className="space-y-3 rounded-lg border border-[#E5E7EB] bg-white p-5">
            <div>
              <h3 className="text-[15px] font-semibold text-[#111827]">
                2. Placement Slots <span className="text-[#C81E2B]">*</span>
              </h3>
              <p className="mt-0.5 text-[12.5px] text-[#6B7280]">
                Choose slots first — all selected slots must share one format.
              </p>
            </div>

            <SlotPicker
              slots={allSlots}
              selectedKeys={selectedSlots}
              onChange={(keys) => {
                setSelectedSlots(keys);
                setIsDirty(true);
              }}
              error={fieldErrors.slots}
            />

            {selectedSlots.length > 0 && (
              <div className="rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-3">
                <p className="text-[12px] font-semibold uppercase tracking-wide text-[#4B5563]">
                  Selected Slots ({selectedSlots.length})
                </p>
                <ul className="mt-2 space-y-1.5 text-[12.5px]">
                  {selectedSlots.map((key) => {
                    const slot = allSlots.find((s) => s.key === key);
                    return (
                      <li key={key} className="text-[#111827]">
                        <span className="font-medium">
                          {slot?.name ?? key}
                        </span>{" "}
                        <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] text-[#6B7280] border border-[#E5E7EB]">
                          {key}
                        </code>
                        {slot?.description && (
                          <span className="block text-[11.5px] text-[#6B7280]">
                            {slot.description}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </section>

          {/* Section 3: Creative */}
          <section className="space-y-4 rounded-lg border border-[#E5E7EB] bg-white p-5">
            <h3 className="text-[15px] font-semibold text-[#111827]">
              3. Creative
            </h3>

            {!primarySlot ? (
              <p className="rounded-md bg-[#F9FAFB] px-4 py-6 text-center text-[13.5px] text-[#6B7280]">
                Select at least one slot above to see the required creative size.
              </p>
            ) : (
              <>
                <ImageUploader
                  value={creative}
                  onChange={(img) => {
                    setCreative(img);
                    setIsDirty(true);
                  }}
                  type="ads"
                  label={`Main Creative (${primarySlot.width}×${primarySlot.height} px or 2x)`}
                  required
                  keepOriginalSize
                  expectedSize={{
                    width: primarySlot.width,
                    height: primarySlot.height,
                  }}
                  altInputId="ad-creative-alt"
                />
                {fieldErrors.creative && (
                  <p className="text-[12.5px] text-[#C81E2B]">
                    {fieldErrors.creative}
                  </p>
                )}

                {hasMobileSize &&
                  primarySlot.mobile.width &&
                  primarySlot.mobile.height && (
                    <div className="border-t border-[#E5E7EB] pt-4">
                      <ImageUploader
                        value={mobileCreative}
                        onChange={(img) => {
                          setMobileCreative(img);
                          setIsDirty(true);
                        }}
                        type="ads"
                        label={`Mobile Creative (optional, ${primarySlot.mobile.width}×${primarySlot.mobile.height} px or 2x)`}
                        required={false}
                        keepOriginalSize
                        expectedSize={{
                          width: primarySlot.mobile.width,
                          height: primarySlot.mobile.height,
                        }}
                        altInputId="ad-mobile-creative-alt"
                      />
                      {fieldErrors.mobileCreative && (
                        <p className="mt-1 text-[12.5px] text-[#C81E2B]">
                          {fieldErrors.mobileCreative}
                        </p>
                      )}
                    </div>
                  )}
              </>
            )}
          </section>

          <AdTargetingSection
            allLayouts={allLayouts}
            allCategories={allCategories}
            targetLayouts={targetLayouts}
            targetCategories={targetCategories}
            onToggleLayout={(layout) =>
              toggleItem(targetLayouts, layout, setTargetLayouts)
            }
            onToggleCategory={(categoryId) =>
              toggleItem(targetCategories, categoryId, setTargetCategories)
            }
          />

          {/* Section 5: Schedule & Priority */}
          <section className="space-y-4 rounded-lg border border-[#E5E7EB] bg-white p-5">
            <h3 className="text-[15px] font-semibold text-[#111827]">
              5. Schedule &amp; Priority
            </h3>

            <DateRangePicker
              startDateInput={startDateInput}
              endDateInput={endDateInput}
              onStartChange={(val) => {
                setStartDateInput(val);
                setIsDirty(true);
              }}
              onEndChange={(val) => {
                setEndDateInput(val);
                setIsDirty(true);
              }}
              error={fieldErrors.dates}
            />

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label
                  htmlFor="ad-weight"
                  className="text-[13px] font-medium text-[#374151]"
                >
                  Weight (1 to 10)
                </label>
                <span className="rounded bg-[#14306E]/10 px-2 py-0.5 text-[12px] font-semibold text-[#14306E]">
                  {weight}
                </span>
              </div>
              <input
                id="ad-weight"
                type="range"
                min={1}
                max={10}
                value={weight}
                onChange={(e) => {
                  setWeight(Number(e.target.value));
                  setIsDirty(true);
                }}
                className="w-full accent-[#14306E]"
              />
              <p className="mt-1 text-[12px] text-[#6B7280]">
                Higher weight means the ad appears more often when several ads
                share a slot.
              </p>
            </div>
          </section>
        </div>

        {/* Right: Live preview */}
        <div className="lg:sticky lg:top-20 lg:self-start">
          <AdPreview
            selectedSlots={selectedSlotObjects}
            creative={creative}
            mobileCreative={mobileCreative}
            targetLayouts={targetLayouts}
            targetCategories={targetCategories}
            allCategories={allCategories}
            startDateInput={startDateInput}
            endDateInput={endDateInput}
          />
        </div>
      </div>
    </div>
  );
}
