import mongoose from "mongoose";
import { getAdFormatSpec, type AdFormatKey } from "../../constants/adFormats.js";
import { Ad } from "../../models/Ad.js";
import { Slot, type ISlot } from "../../models/Slot.js";
import { AppError } from "../../utils/AppError.js";
import type { UpdateSlotBody } from "../../schemas/ad.schema.js";

export interface SlotDTO {
  id: string;
  key: string;
  name: string;
  description: string;
  layout: string;
  format: AdFormatKey;
  width: number;
  height: number;
  mobile: {
    hidden: boolean;
    width?: number;
    height?: number;
  };
  isActive: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

function getSlotKeyNumber(key: string): number {
  const match = /-(\d+)$/.exec(key);
  return match ? Number(match[1]) : Number.MAX_SAFE_INTEGER;
}

function compareSlots(a: Pick<ISlot, "layout" | "key" | "order">, b: Pick<ISlot, "layout" | "key" | "order">): number {
  if (a.layout !== b.layout) return a.layout.localeCompare(b.layout);
  const numDiff = getSlotKeyNumber(a.key) - getSlotKeyNumber(b.key);
  if (numDiff !== 0) return numDiff;
  if (a.order !== b.order) return a.order - b.order;
  return a.key.localeCompare(b.key);
}

export function toSlotDTO(slot: ISlot): SlotDTO {
  const spec = getAdFormatSpec(slot.format);
  return {
    id: slot._id.toString(),
    key: slot.key,
    name: slot.name,
    description: slot.description ?? "",
    layout: slot.layout,
    format: slot.format,
    width: spec.width,
    height: spec.height,
    mobile: spec.mobile,
    isActive: slot.isActive,
    order: slot.order,
    createdAt: slot.createdAt,
    updatedAt: slot.updatedAt,
  };
}

export async function listSlots(query: {
  layout?: string;
  format?: string;
}): Promise<SlotDTO[]> {
  const filter: Record<string, unknown> = {};
  if (query.layout) {
    filter.layout = query.layout;
  }
  if (query.format) {
    filter.format = query.format;
  }

  const slots = await Slot.find(filter).sort({ layout: 1, order: 1, key: 1 });
  return slots.sort(compareSlots).map(toSlotDTO);
}

export async function updateSlot(
  id: string,
  input: UpdateSlotBody,
): Promise<SlotDTO> {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError("Invalid slot ID", 400, "INVALID_ID");
  }

  const slot = await Slot.findById(id);
  if (!slot) {
    throw new AppError("Slot not found", 404, "NOT_FOUND");
  }

  if (input.name !== undefined) slot.name = input.name;
  if (input.isActive !== undefined) slot.isActive = input.isActive;
  if (input.order !== undefined) slot.order = input.order;

  await slot.save();
  return toSlotDTO(slot);
}

export async function listLayouts() {
  const rows = await Slot.aggregate<{
    _id: string;
    slotCount: number;
    activeSlotCount: number;
  }>([
    {
      $group: {
        _id: "$layout",
        slotCount: { $sum: 1 },
        activeSlotCount: {
          $sum: { $cond: ["$isActive", 1, 0] },
        },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  return rows.map((r) => ({
    layout: r._id,
    slotCount: r.slotCount,
    activeSlotCount: r.activeSlotCount,
  }));
}

export async function getSlotMap() {
  const now = new Date();
  const [rawSlots, activeAds] = await Promise.all([
    Slot.find().sort({ layout: 1, order: 1, key: 1 }),
    Ad.find({
      status: "active",
      endDate: { $gt: now },
    }).select("title advertiserName slots startDate endDate creative.url weight"),
  ]);
  const slots = rawSlots.slice().sort(compareSlots);

  const grouped: Record<
    string,
    {
      id: string;
      key: string;
      name: string;
      description: string;
      format: AdFormatKey;
      width: number;
      height: number;
      isActive: boolean;
      liveAds: {
        id: string;
        title: string;
        advertiserName: string;
        thumbnail?: string | undefined;
        weight: number;
        endDate: Date;
      }[];
      upcomingCount: number;
      empty: boolean;
    }[]
  > = {};

  for (const slot of slots) {
    const spec = getAdFormatSpec(slot.format);
    const slotAds = activeAds.filter((ad) => ad.slots.includes(slot.key));
    const liveAds = slotAds
      .filter((ad) => ad.startDate <= now && ad.endDate > now)
      .map((ad) => ({
        id: ad._id.toString(),
        title: ad.title,
        advertiserName: ad.advertiserName,
        ...(ad.creative?.url ? { thumbnail: ad.creative.url } : {}),
        weight: ad.weight ?? 1,
        endDate: ad.endDate,
      }));
    const upcomingCount = slotAds.filter((ad) => ad.startDate > now).length;

    const list = grouped[slot.layout] ?? [];
    list.push({
      id: slot._id.toString(),
      key: slot.key,
      name: slot.name,
      description: slot.description ?? "",
      format: slot.format,
      width: spec.width,
      height: spec.height,
      isActive: slot.isActive,
      liveAds,
      upcomingCount,
      empty: liveAds.length === 0,
    });
    grouped[slot.layout] = list;
  }

  return grouped;
}
