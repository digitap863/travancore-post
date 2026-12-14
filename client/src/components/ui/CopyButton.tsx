"use client";

import { useState } from "react";
import { FiCheck, FiCopy } from "react-icons/fi";
import { useToastStore } from "@/components/ui/Toast";

interface CopyButtonProps {
  value: string;
  label?: string;
  copiedLabel?: string;
  toastMessage?: string;
  className?: string;
}

export function CopyButton({
  value,
  label = "Copy",
  copiedLabel = "Copied",
  toastMessage = "Copied to clipboard.",
  className = "",
}: CopyButtonProps) {
  const showToast = useToastStore((state) => state.showToast);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      showToast(toastMessage, "success");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast("Could not copy to clipboard.", "error");
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      disabled={!value}
      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#D1D5DB] bg-white px-2.5 py-1.5 text-[12px] font-medium text-[#374151] transition-colors hover:bg-[#F3F4F6] disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {copied ? (
        <>
          <FiCheck className="h-3.5 w-3.5 text-[#16A34A]" />
          <span>{copiedLabel}</span>
        </>
      ) : (
        <>
          <FiCopy className="h-3.5 w-3.5" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
