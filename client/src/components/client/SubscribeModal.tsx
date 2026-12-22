"use client";

import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { FiBell, FiCheckCircle, FiX } from "react-icons/fi";
import {
  SubscribeError,
  subscribeUser,
  type SubscribeFieldErrors,
} from "@/services/client/subscriber.service";

interface SubscribeModalProps {
  isOpen: boolean;
  onClose: () => void;
  source?: string;
}

export function SubscribeModal({
  isOpen,
  onClose,
  source = "website",
}: SubscribeModalProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<SubscribeFieldErrors>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const resetAndClose = () => {
    setError(null);
    setFieldErrors({});
    if (successMessage) {
      setName("");
      setPhone("");
      setEmail("");
      setSuccessMessage(null);
    }
    onClose();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const nextErrors: SubscribeFieldErrors = {};
    if (name.trim().length < 2) {
      nextErrors.name = ["Please enter your full name (at least 2 characters)."];
    }
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 7 || digits.length > 15) {
      nextErrors.phone = ["Please enter a valid phone number (7–15 digits)."];
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = ["Please enter a valid email address."];
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const msg = await subscribeUser({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim().toLowerCase(),
        source,
      });
      setSuccessMessage(msg);
      setName("");
      setPhone("");
      setEmail("");
    } catch (err) {
      if (err instanceof SubscribeError) {
        if (err.fieldErrors) setFieldErrors(err.fieldErrors);
        setError(err.message);
      } else {
        setError("Failed to subscribe. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="subscribe-modal-title"
    >
      <div
        onClick={resetAndClose}
        className="absolute inset-0 bg-black/55 backdrop-blur-[1px]"
      />

      <div className="relative z-10 w-full max-w-[720px] overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-2xl dark:border-[#1E293B] dark:bg-[#111827]">
        <button
          type="button"
          onClick={resetAndClose}
          aria-label="Close subscribe modal"
          className="absolute right-3.5 top-3.5 z-20 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#6B7280] transition-colors hover:bg-[#F3F4F6] hover:text-[#111827] dark:text-[#9CA3AF] dark:hover:bg-[#1E293B] dark:hover:text-white"
        >
          <FiX className="h-4 w-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-[290px_minmax(0,1fr)]">
          {/* Left: Logo & intro */}
          <div className="flex flex-col items-center justify-center border-b border-[#E5E7EB] bg-[#F5F6F8] px-6 py-7 text-center md:border-b-0 md:border-r dark:border-[#1E293B] dark:bg-[#0B1220]">
            <div className="rounded-lg bg-white px-4 py-3 shadow-sm">
              <Image
                src="/images/logo.png"
                alt="Travancore Post - News 24×7"
                width={200}
                height={126}
                className="h-auto w-[150px] md:w-[175px]"
              />
            </div>

            <h3 className="mt-5 text-[16px] font-bold text-[#04162F] dark:text-white">
              Stay Informed, 24×7
            </h3>
            <p className="mt-2 text-[13px] leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
              Subscribe to Travancore Post for breaking Kerala news, top
              headlines, and exclusive updates delivered directly to you.
            </p>
            <div className="mt-4 inline-flex items-center rounded-full bg-[#14306E]/10 px-3 py-1 text-[12px] font-semibold text-[#14306E] dark:bg-[#60A5FA]/15 dark:text-[#93C5FD]">
              Trusted by 1,000+ readers
            </div>
          </div>

          {/* Right: Form / Success */}
          <div className="p-6 md:p-7">
            {successMessage ? (
              <div className="flex h-full flex-col items-center justify-center py-6 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#DCFCE7] text-[#166534] dark:bg-[#14532D] dark:text-[#86EFAC]">
                  <FiCheckCircle className="h-6 w-6" />
                </div>
                <h2
                  id="subscribe-modal-title"
                  className="mt-4 text-[20px] font-bold text-[#111827] dark:text-white"
                >
                  You&apos;re subscribed!
                </h2>
                <p className="mt-2 text-[14px] text-[#4B5563] dark:text-[#9CA3AF]">
                  {successMessage} We&apos;ll keep you updated with the latest
                  news from Travancore Post.
                </p>
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="mt-6 h-10 w-full cursor-pointer rounded-md bg-[#14306E] text-[14px] font-semibold text-white transition-colors hover:bg-[#0f2557]"
                >
                  Done
                </button>
              </div>
            ) : (
              <>
                <div className="pr-8">
                  <h2
                    id="subscribe-modal-title"
                    className="text-[19px] font-bold text-[#111827] dark:text-white"
                  >
                    Subscribe Now
                  </h2>
                  <p className="mt-0.5 text-[12.5px] text-[#6B7280] dark:text-[#9CA3AF]">
                    Enter your details below to join.
                  </p>
                </div>

                <form
                  onSubmit={handleSubmit}
                  className="mt-5 space-y-4"
                  noValidate
                >
                  {error && (
                    <div
                      role="alert"
                      className="rounded-md border border-[#C81E2B]/25 bg-[#FEF2F2] px-3 py-2 text-[13px] text-[#B42318] dark:bg-[#450A0A]/40 dark:text-[#FCA5A5]"
                    >
                      {error}
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="sub-name"
                      className="mb-1 block text-[13px] font-medium text-[#374151] dark:text-[#E5E7EB]"
                    >
                      Full Name <span className="text-[#C81E2B]">*</span>
                    </label>
                    <input
                      id="sub-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your name"
                      className={`h-10 w-full rounded-md border bg-white px-3 text-[14px] text-[#111827] outline-none transition-colors focus:border-[#14306E] dark:bg-[#0F172A] dark:text-white dark:focus:border-[#60A5FA] ${
                        fieldErrors.name
                          ? "border-[#C81E2B]"
                          : "border-[#D1D5DB] dark:border-[#334155]"
                      }`}
                    />
                    {fieldErrors.name?.[0] && (
                      <p className="mt-1 text-[12px] text-[#C81E2B]">
                        {fieldErrors.name[0]}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="sub-phone"
                      className="mb-1 block text-[13px] font-medium text-[#374151] dark:text-[#E5E7EB]"
                    >
                      Phone Number <span className="text-[#C81E2B]">*</span>
                    </label>
                    <input
                      id="sub-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className={`h-10 w-full rounded-md border bg-white px-3 text-[14px] text-[#111827] outline-none transition-colors focus:border-[#14306E] dark:bg-[#0F172A] dark:text-white dark:focus:border-[#60A5FA] ${
                        fieldErrors.phone
                          ? "border-[#C81E2B]"
                          : "border-[#D1D5DB] dark:border-[#334155]"
                      }`}
                    />
                    {fieldErrors.phone?.[0] && (
                      <p className="mt-1 text-[12px] text-[#C81E2B]">
                        {fieldErrors.phone[0]}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="sub-email"
                      className="mb-1 block text-[13px] font-medium text-[#374151] dark:text-[#E5E7EB]"
                    >
                      Email Address <span className="text-[#C81E2B]">*</span>
                    </label>
                    <input
                      id="sub-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className={`h-10 w-full rounded-md border bg-white px-3 text-[14px] text-[#111827] outline-none transition-colors focus:border-[#14306E] dark:bg-[#0F172A] dark:text-white dark:focus:border-[#60A5FA] ${
                        fieldErrors.email
                          ? "border-[#C81E2B]"
                          : "border-[#D1D5DB] dark:border-[#334155]"
                      }`}
                    />
                    {fieldErrors.email?.[0] && (
                      <p className="mt-1 text-[12px] text-[#C81E2B]">
                        {fieldErrors.email[0]}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex h-10 w-full cursor-pointer items-center justify-center rounded-md bg-[#C81E2B] text-[14px] font-semibold text-white transition-colors hover:bg-[#A81823] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? "Subscribing…" : "Subscribe Now"}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

interface SubscribeButtonProps {
  source: string;
  label?: string;
  className?: string;
}

export function SubscribeButton({
  source,
  label = "Subscribe",
  className = "",
}: SubscribeButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex cursor-pointer items-center justify-center gap-1.5 transition-colors ${className}`}
      >
        <FiBell className="h-3.5 w-3.5 shrink-0" />
        <span>{label}</span>
      </button>
      <SubscribeModal
        isOpen={open}
        onClose={() => setOpen(false)}
        source={source}
      />
    </>
  );
}
