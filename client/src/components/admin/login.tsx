"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiEye, FiEyeOff, FiAlertCircle } from "react-icons/fi";
import Image from "next/image";
import { useAuthStore } from "@/stores/admin/authStore";

const BG_IMAGE = "/images/admin/login.png";




export default function Login() {
  const router = useRouter();
  const { login, isLoading, error: authError, clearError } = useAuthStore();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [validationError, setValidationError] = useState("");

  const error = validationError || authError || "";

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isLoading) return;
    setValidationError("");
    clearError();

    const trimmed = email.trim();
    if (!trimmed || !password) {
      setValidationError("Please enter your email and password.");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(trimmed)) {
      setValidationError("Please enter a valid email address.");
      return;
    }

    const success = await login(trimmed, password);
    if (success) {
      router.push("/dasboard");
    }
  };

  return (
    // h-[100dvh] + overflow-hidden: always fits the screen, no scrolling
    <div className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-[#0B1220] font-sans">
      {/* Background: dark newspaper image */}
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

          <h1 className="mt-7 text-[22px] font-semibold text-[#111827]">Admin login</h1>
          <p className="mt-1 text-[14px] text-[#6B7280]">Sign in to manage the newsroom.</p>

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2 rounded-md bg-[#FEF2F2] px-3 py-2.5 text-[13px] text-[#B42318]"
            >
              <FiAlertCircle className="mt-[2px] h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-[13px] font-medium text-[#374151]">
                Email
              </label>
              <input
                id="email"
                type="email"
                inputMode="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 w-full rounded-md border border-[#D1D5DB] bg-white px-3.5 text-[14.5px] text-[#111827] outline-none transition-colors focus:border-[#14306E]"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-[13px] font-medium text-[#374151]">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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

            <div className="flex items-center justify-between pt-0.5">
              <label className="flex cursor-pointer select-none items-center gap-2 text-[13px] text-[#4B5563]">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-4 w-4 cursor-pointer rounded border-[#D1D5DB] accent-[#14306E]"
                />
                Remember me
              </label>
              <Link href="/admin/forgot-password" className="text-[13px] font-medium text-[#14306E] hover:underline">
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#14306E] text-[14.5px] font-semibold text-white transition-colors hover:bg-[#0F2557] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isLoading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Signing in…
                </>
              ) : (
                "Sign in"
              )}
            </button>
          </form>
        </div>
      </main>

      <footer className="relative z-10 shrink-0 pb-5 text-center text-[12.5px] text-white/50">
        © {new Date().getFullYear()} Travancore Post
      </footer>
    </div>
  );
}