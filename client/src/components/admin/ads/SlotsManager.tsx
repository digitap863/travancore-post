"use client";

import { useEffect, useMemo, useState } from "react";
import {
  FiAlertCircle,
  FiArrowDown,
  FiArrowUp,
  FiEdit2,
  FiInfo,
  FiRefreshCw,
} from "react-icons/fi";
import { SlotRenameModal } from "@/components/admin/ads/SlotRenameModal";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FormatBadge } from "@/components/ui/FormatBadge";
import { Table, type TableColumn } from "@/components/ui/Table";
import { useToastStore } from "@/components/ui/Toast";
import { Toggle } from "@/components/ui/Toggle";
import { getApiErrorMessage } from "@/services/adminApi";
import { useAdStore } from "@/stores/admin/adStore";
import type { AdSlot } from "@/types/api";

export function SlotsManager() {
  const showToast = useToastStore((state) => state.showToast);

  const slots = useAdStore((state) => state.slots);
  const mapByLayout = useAdStore((state) => state.slotMap);
  const loading = useAdStore((state) => state.loadingSlots);
  const error = useAdStore((state) => state.slotsError);
  const fetchSlots = useAdStore((state) => state.fetchSlots);
  const updateSlot = useAdStore((state) => state.updateSlot);

  const [layoutFilter, setLayoutFilter] = useState("");
  const [busy, setBusy] = useState(false);

  const [editingSlot, setEditingSlot] = useState<AdSlot | null>(null);
  const [editName, setEditName] = useState("");

  const [deactivatingSlot, setDeactivatingSlot] = useState<{
    slot: AdSlot;
    liveCount: number;
  } | null>(null);

  const loadData = () => {
    void fetchSlots();
  };

  useEffect(() => {
    void fetchSlots();
  }, [fetchSlots]);

  const liveCountByKey = useMemo(() => {
    const map = new Map<string, number>();
    for (const items of Object.values(mapByLayout)) {
      for (const item of items) {
        map.set(item.key, item.liveAds.length);
      }
    }
    return map;
  }, [mapByLayout]);

  const layouts = useMemo(
    () => Array.from(new Set(slots.map((s) => s.layout))).sort(),
    [slots],
  );

  const filteredSlots = useMemo(() => {
    const getNum = (key: string) => {
      const m = /-(\d+)$/.exec(key);
      return m ? Number(m[1]) : Number.MAX_SAFE_INTEGER;
    };
    return slots
      .filter((s) => !layoutFilter || s.layout === layoutFilter)
      .sort((a, b) => {
        if (a.layout !== b.layout) return a.layout.localeCompare(b.layout);
        const nDiff = getNum(a.key) - getNum(b.key);
        if (nDiff !== 0) return nDiff;
        return a.order - b.order;
      });
  }, [slots, layoutFilter]);

  const slotsByLayout = useMemo(() => {
    const map = new Map<string, AdSlot[]>();
    for (const s of slots) {
      const list = map.get(s.layout) ?? [];
      list.push(s);
      map.set(s.layout, list);
    }
    for (const [k, list] of map.entries()) {
      map.set(
        k,
        list.sort((a, b) => a.order - b.order),
      );
    }
    return map;
  }, [slots]);

  const handleToggleActive = async (slot: AdSlot) => {
    if (busy) return;
    const liveCount = liveCountByKey.get(slot.key) ?? 0;

    if (slot.isActive && liveCount > 0) {
      setDeactivatingSlot({ slot, liveCount });
      return;
    }

    setBusy(true);
    try {
      await updateSlot(slot.id, { isActive: !slot.isActive });
      showToast(
        `Slot "${slot.name}" ${slot.isActive ? "deactivated" : "activated"}.`,
        "success",
      );
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to update slot."), "error");
    } finally {
      setBusy(false);
    }
  };

  const confirmDeactivate = async () => {
    if (!deactivatingSlot || busy) return;
    setBusy(true);
    try {
      await updateSlot(deactivatingSlot.slot.id, { isActive: false });
      showToast(`Slot "${deactivatingSlot.slot.name}" deactivated.`, "success");
      setDeactivatingSlot(null);
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to deactivate slot."), "error");
    } finally {
      setBusy(false);
    }
  };

  const handleMove = async (slot: AdSlot, direction: "up" | "down") => {
    if (busy) return;
    const siblings = slotsByLayout.get(slot.layout) ?? [];
    const idx = siblings.findIndex((s) => s.id === slot.id);
    const targetIdx = direction === "up" ? idx - 1 : idx + 1;
    if (idx === -1 || targetIdx < 0 || targetIdx >= siblings.length) return;

    const target = siblings[targetIdx];
    if (!target) return;

    setBusy(true);
    try {
      await Promise.all([
        updateSlot(slot.id, { order: targetIdx }),
        updateSlot(target.id, { order: idx }),
      ]);
      showToast("Slot order updated.", "success");
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to reorder slot."), "error");
    } finally {
      setBusy(false);
    }
  };

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSlot || !editName.trim() || busy) return;

    setBusy(true);
    try {
      await updateSlot(editingSlot.id, { name: editName.trim() });
      showToast("Slot name updated.", "success");
      setEditingSlot(null);
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to update slot."), "error");
    } finally {
      setBusy(false);
    }
  };

  const columns: TableColumn<AdSlot>[] = [
    {
      key: "name",
      header: "Name & Description",
      render: (row) => (
        <div className="max-w-xs">
          <div className="font-medium text-[#111827]">{row.name}</div>
          {row.description && (
            <p className="mt-0.5 text-[12px] leading-snug text-[#6B7280]">
              {row.description}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "key",
      header: "Key",
      render: (row) => (
        <code className="rounded bg-[#F3F4F6] px-2 py-0.5 font-mono text-[12px] text-[#374151]">
          {row.key}
        </code>
      ),
    },
    {
      key: "layout",
      header: "Layout",
      render: (row) => (
        <span className="rounded bg-[#F3F4F6] px-2 py-0.5 text-[12px] font-medium uppercase text-[#374151]">
          {row.layout}
        </span>
      ),
    },
    {
      key: "format",
      header: "Format & Size",
      render: (row) => (
        <FormatBadge format={row.format} width={row.width} height={row.height} />
      ),
    },
    {
      key: "liveAds",
      header: "Live Ads",
      render: (row) => {
        const count = liveCountByKey.get(row.key) ?? 0;
        return (
          <span
            className={`inline-flex rounded-full px-2 py-0.5 text-[12px] font-semibold ${
              count > 0
                ? "bg-[#DCFCE7] text-[#166534]"
                : "bg-[#F3F4F6] text-[#6B7280]"
            }`}
          >
            {count}
          </span>
        );
      },
    },
    {
      key: "order",
      header: "Order",
      render: (row) => {
        const siblings = slotsByLayout.get(row.layout) ?? [];
        const idx = siblings.findIndex((s) => s.id === row.id);
        return (
          <div className="flex items-center gap-1">
            <span className="w-5 text-[12.5px] font-medium text-[#374151]">
              {row.order}
            </span>
            <button
              type="button"
              onClick={() => void handleMove(row, "up")}
              disabled={busy || idx <= 0}
              aria-label={`Move ${row.name} up`}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded border border-[#E5E7EB] text-[#4B5563] hover:bg-[#F3F4F6] disabled:opacity-40"
            >
              <FiArrowUp className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => void handleMove(row, "down")}
              disabled={busy || idx === siblings.length - 1}
              aria-label={`Move ${row.name} down`}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded border border-[#E5E7EB] text-[#4B5563] hover:bg-[#F3F4F6] disabled:opacity-40"
            >
              <FiArrowDown className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      },
    },
    {
      key: "active",
      header: "Active",
      render: (row) => (
        <Toggle
          checked={row.isActive}
          disabled={busy}
          onChange={() => void handleToggleActive(row)}
        />
      ),
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      render: (row) => (
        <button
          type="button"
          onClick={() => {
            setEditingSlot(row);
            setEditName(row.name);
          }}
          aria-label={`Rename ${row.name}`}
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#4B5563] hover:bg-[#14306E]/10 hover:text-[#14306E]"
        >
          <FiEdit2 className="h-4 w-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-[20px] font-semibold text-[#111827]">Ad Slots</h2>
          <p className="mt-0.5 text-[13.5px] text-[#6B7280]">
            Manage slot labels, order, and active state.
          </p>
        </div>

        <select
          aria-label="Filter slots by layout"
          value={layoutFilter}
          onChange={(e) => setLayoutFilter(e.target.value)}
          className="h-10 rounded-md border border-[#D1D5DB] bg-white px-3 text-[13.5px] outline-none focus:border-[#14306E]"
        >
          <option value="">All layouts</option>
          {layouts.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-start gap-2.5 rounded-lg border border-[#14306E]/20 bg-[#EFF6FF] px-4 py-3 text-[13px] text-[#14306E]">
        <FiInfo className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          Slots (keys, layouts, and formats) are defined by developers via the
          seed script. Admins can rename slots, reorder them within a layout, or
          toggle them on/off.
        </span>
      </div>

      {error ? (
        <div
          role="alert"
          className="flex flex-col items-center justify-center rounded-lg border border-[#C81E2B]/25 bg-white px-6 py-12 text-center"
        >
          <FiAlertCircle className="h-8 w-8 text-[#C81E2B]" />
          <p className="mt-3 text-[15px] font-medium text-[#111827]">
            Could not load slots
          </p>
          <p className="mt-1 text-[13.5px] text-[#6B7280]">{error}</p>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<FiRefreshCw className="h-3.5 w-3.5" />}
            onClick={loadData}
            className="mt-4"
          >
            Retry
          </Button>
        </div>
      ) : (
        <Table
          columns={columns}
          data={filteredSlots}
          rowKey={(row) => row.id}
          isLoading={loading}
          emptyMessage="No slots found."
        />
      )}

      {/* Rename modal */}
      <SlotRenameModal
        editingSlot={editingSlot}
        editName={editName}
        busy={busy}
        onNameChange={setEditName}
        onClose={() => setEditingSlot(null)}
        onSubmit={handleSaveName}
      />

      {/* Deactivate warning */}
      <ConfirmDialog
        isOpen={Boolean(deactivatingSlot)}
        onClose={() => setDeactivatingSlot(null)}
        onConfirm={() => void confirmDeactivate()}
        title="Deactivate active slot"
        message={
          deactivatingSlot
            ? `${deactivatingSlot.liveCount} live ad${deactivatingSlot.liveCount === 1 ? "" : "s"} use this slot ("${deactivatingSlot.slot.name}"). Deactivating it will stop serving ads in this placement.`
            : ""
        }
        confirmLabel="Deactivate"
        isLoading={busy}
      />
    </div>
  );
}
