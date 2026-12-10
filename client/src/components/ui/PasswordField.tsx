"use client";

import { useState } from "react";
import { FiEye, FiEyeOff, FiRefreshCw } from "react-icons/fi";
import { CopyButton } from "@/components/ui/CopyButton";

const PASSWORD_CHARSET =
  "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*";

export function generateStrongPassword(length = 14): string {
  const bytes = new Uint32Array(length);
  crypto.getRandomValues(bytes);
  let out = "";
  for (let i = 0; i < length; i += 1) {
    out += PASSWORD_CHARSET[bytes[i]! % PASSWORD_CHARSET.length];
  }
  return out;
}

function getPasswordStrength(pw: string): {
  label: string;
  colorClass: string;
} {
  if (pw.length === 0) {
    return { label: "Minimum 8 characters", colorClass: "text-[#6B7280]" };
  }
  if (pw.length < 8) {
    return {
      label: "Too short (minimum 8 characters)",
      colorClass: "text-[#C81E2B]",
    };
  }
  let score = 0;
  if (pw.length >= 12) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;

  if (score >= 3) {
    return { label: "Strong password", colorClass: "text-[#166534]" };
  }
  if (score >= 2) {
    return { label: "Good password", colorClass: "text-[#14306E]" };
  }
  return {
    label: "Fair — add uppercase, numbers, or symbols",
    colorClass: "text-[#92400E]",
  };
}

interface PasswordFieldProps {
  id: string;
  label?: string;
  value: string;
  error?: string;
  placeholder?: string;
  onChange: (value: string) => void;
}

export function PasswordField({
  id,
  label = "Password",
  value,
  error,
  placeholder = "Minimum 8 characters",
  onChange,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const strength = getPasswordStrength(value);

  return (
    <div>
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="text-[13px] font-medium text-[#374151]"
        >
          {label} <span className="text-[#C81E2B]">*</span>
        </label>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              onChange(generateStrongPassword(14));
              setVisible(true);
            }}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#14306E]/30 bg-[#EFF6FF] px-2.5 py-1 text-[11.5px] font-medium text-[#14306E] hover:bg-[#DBEAFE]"
          >
            <FiRefreshCw className="h-3 w-3" />
            Generate strong password
          </button>
          <CopyButton
            value={value}
            toastMessage="Password copied to clipboard."
            className="!py-1 !text-[11.5px]"
          />
        </div>
      </div>

      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete="new-password"
          className={`h-10 w-full rounded-md border bg-white pl-3 pr-10 text-[14px] text-[#111827] outline-none transition-colors focus:border-[#14306E] ${
            error ? "border-[#C81E2B]" : "border-[#D1D5DB]"
          }`}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-[#6B7280] hover:text-[#111827]"
        >
          {visible ? (
            <FiEyeOff className="h-4 w-4" />
          ) : (
            <FiEye className="h-4 w-4" />
          )}
        </button>
      </div>

      <p className={`mt-1 text-[12px] ${strength.colorClass}`}>
        {strength.label}
      </p>

      {error && (
        <p role="alert" className="mt-1 text-[12px] text-[#C81E2B]">
          {error}
        </p>
      )}
    </div>
  );
}
