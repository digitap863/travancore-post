"use client";

import { FiAlertCircle, FiCheckCircle, FiInfo, FiX } from "react-icons/fi";
import { create } from "zustand";

export type ToastType = "success" | "error" | "info";

interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastState {
  toasts: ToastItem[];
  showToast: (message: string, type?: ToastType) => void;
  dismissToast: (id: string) => void;
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  showToast: (message, type = "info") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set((state) => ({ toasts: [...state.toasts, { id, type, message }] }));
    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id),
      }));
    }, 4000);
  },
  dismissToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
}));

const styleByType: Record<ToastType, string> = {
  success: "border-[#16A34A]/30 bg-[#F0FDF4] text-[#166534]",
  error: "border-[#C81E2B]/30 bg-[#FEF2F2] text-[#991B1B]",
  info: "border-[#14306E]/30 bg-[#EFF6FF] text-[#14306E]",
};

const iconByType: Record<ToastType, typeof FiInfo> = {
  success: FiCheckCircle,
  error: FiAlertCircle,
  info: FiInfo,
};

export function Toaster() {
  const { toasts, dismissToast } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const Icon = iconByType[toast.type];
        return (
          <div
            key={toast.id}
            role="status"
            className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-[13.5px] shadow-md ${styleByType[toast.type]}`}
          >
            <Icon className="mt-0.5 h-4 w-4 shrink-0" />
            <span className="flex-1">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="cursor-pointer rounded p-0.5 opacity-70 hover:opacity-100"
            >
              <FiX className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
