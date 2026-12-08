"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import {
  FiEye,
  FiEyeOff,
  FiAlertCircle,
  FiCheckCircle,
  FiArrowLeft,
} from "react-icons/fi";
import { useAuthStore } from "@/stores/admin/authStore";

const BG_IMAGE = "/images/admin/login.png";

export default function ResetPassword() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token")?.trim() || "";

  const { resetPassword, isLoading, error: authError, clearError } = useAuthStore();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const error =
    validationError ||
    authError ||
    (!token ? "Invalid or missing reset link. Please request a new one." : "");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isLoading || !token) return;
    setValidationError("");
    setSuccessMessage("");
    clearError();

    if (newPassword.length < 8) {
      setValidationError("Password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setValidationError("Passwords do not match.");
      return;
    }

    const message = await resetPassword(token, newPassword, confirmPassword);
    if (message) {
      setSuccessMessage(message);
      setNewPassword("");
      setConfirmPassword("");
    }
  };

  return (
    <div className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-[#0B1220] font-sans">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `linear-gradient(rgba(8,12,22,.78), rgba(8,12,22,.85)), url(${BG_IMAGE})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />

      <main className="relative z-10 flex flex-1 items-center justify-center px-5">
        <div className="w-full max-w-[400px] rounded-lg bg-white p-7 sm:p-9">
          <Link href="/" aria-label="Travancore Post home" className="flex justify-center">
            <Image
              src="/images/logo.png"
              alt="Travancore Post"
              width={180}
              height={60}
              priority
              className="h-auto w-[150px] sm:w-[170px]"
            />
          </Link>

          <h1 className="mt-7 text-[22px] font-semibold text-[#111827]">Reset password</h1>
          <p className="mt-1 text-[14px] text-[#6B7280]">
            Enter a new password for your admin account.
          </p>

          {successMessage && !error && (
            <div
              role="status"
              className="mt-5 flex items-start gap-2 rounded-md bg-[#ECFDF3] px-3 py-2.5 text-[13px] text-[#027A48]"
            >
              <FiCheckCircle className="mt-[2px] h-4 w-4 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2 rounded-md bg-[#FEF2F2] px-3 py-2.5 text-[13px] text-[#B42318]"
            >
              <FiAlertCircle className="mt-[2px] h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {!successMessage && token && (
            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div>
                <label htmlFor="new-password" className="mb-1.5 block text-[13px] font-medium text-[#374151]">
                  New password
                </label>
                <div className="relative">
                  <input
                    id="new-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="h-11 w-full rounded-md border border-[#D1D5DB] bg-white pl-3.5 pr-11 text-[14.5px] text-[#111827] outline-none transition-colors focus:border-[#14306E]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-[#9CA3AF] transition-colors hover:text-[#374151]"
                  >
                    {showPassword ? <FiEyeOff className="h-[17px] w-[17px]" /> : <FiEye className="h-[17px] w-[17px]" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="confirm-password" className="mb-1.5 block text-[13px] font-medium text-[#374151]">
                  Confirm password
                </label>
                <input
                  id="confirm-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="h-11 w-full rounded-md border border-[#D1D5DB] bg-white px-3.5 text-[14.5px] text-[#111827] outline-none transition-colors focus:border-[#14306E]"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#14306E] text-[14.5px] font-semibold text-white transition-colors hover:bg-[#0F2557] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isLoading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Resetting…
                  </>
                ) : (
                  "Reset password"
                )}
              </button>
            </form>
          )}

          <Link
            href="/admin/login"
            className="mt-5 flex w-full items-center justify-center gap-1.5 text-[13px] font-medium text-[#14306E] hover:underline"
          >
            <FiArrowLeft className="h-3.5 w-3.5" />
            Back to sign in
          </Link>
        </div>
      </main>

      <footer className="relative z-10 shrink-0 pb-5 text-center text-[12.5px] text-white/50">
        © {new Date().getFullYear()} Travancore Post
      </footer>
    </div>
  );
}
