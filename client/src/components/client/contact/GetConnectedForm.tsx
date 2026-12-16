"use client";

import Image from "next/image";
import { FormEvent, useEffect, useRef, useState } from "react";
import {
  ContactSubmissionError,
  DEFAULT_CONTACT_INDUSTRIES,
  fetchContactOptions,
  submitContactMessage,
  type ContactFieldErrors,
} from "@/services/client/contact.service";

const countries = [
  "India",
  "United Arab Emirates",
  "Saudi Arabia",
  "Qatar",
  "United States",
  "United Kingdom",
];
const regions = [
  "Kerala",
  "Tamil Nadu",
  "Karnataka",
  "Rest of India",
  "Gulf",
  "Rest of the World",
];

const fieldClass =
  "w-full h-[34px] bg-white dark:bg-[#0B1220] border border-[#9FE3F5] dark:border-[#334155] rounded-[3px] px-3 text-[12px] text-[#222] dark:text-white placeholder:text-[#777] dark:placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#0BB4F0] font-sans";

const labelClass =
  "block text-[12px] leading-[16px] font-bold text-[#161A45] dark:text-[#E5E7EB] mb-1";

const fieldErrorClass = "mt-1 text-[11px] leading-[14px] text-[#E41E2B]";

type Status = "idle" | "sending" | "sent" | "error";

interface GetConnectedFormProps {
  source?: string;
}

export default function GetConnectedForm({
  source = "contact",
}: GetConnectedFormProps) {
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});
  const [industries, setIndustries] = useState<string[]>(() => [
    ...DEFAULT_CONTACT_INDUSTRIES,
  ]);
  const formStartedAtRef = useRef<number>(0);

  useEffect(() => {
    formStartedAtRef.current = Date.now();
    let cancelled = false;

    fetchContactOptions()
      .then((res) => {
        if (!cancelled && res.industries.length > 0) {
          setIndustries(res.industries);
        }
      })
      .catch(() => {
        // Keep default fallback industry list when options endpoint is unreachable
      });

    return () => {
      cancelled = true;
    };
  }, []);

  function clearFieldError(field: keyof ContactFieldErrors) {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    if (status === "error" || status === "sent") {
      setStatus("idle");
      setErrorMessage("");
    }
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;

    const form = e.currentTarget;
    const formData = new FormData(form);

    const payload = {
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      mobile: String(formData.get("mobile") ?? ""),
      country: String(formData.get("country") ?? ""),
      region: String(formData.get("region") ?? ""),
      company: String(formData.get("company") ?? ""),
      industry: String(formData.get("industry") ?? ""),
      message: String(formData.get("message") ?? ""),
      consent: formData.get("consent") === "on",
      source,
      website: String(formData.get("website") ?? ""),
      formStartedAt: formStartedAtRef.current || Date.now(),
    };

    setStatus("sending");
    setErrorMessage("");
    setFieldErrors({});

    try {
      await submitContactMessage(payload);
      form.reset();
      formStartedAtRef.current = Date.now();
      setStatus("sent");
    } catch (err) {
      if (err instanceof ContactSubmissionError) {
        if (err.fieldErrors) {
          setFieldErrors(err.fieldErrors);
        }
        setErrorMessage(
          err.fieldErrors
            ? "Please check the highlighted fields and try again."
            : err.message,
        );
      } else {
        setErrorMessage("Something went wrong. Please try again.");
      }
      setStatus("error");
    }
  }

  return (
    <section className="w-full bg-[#F4F5F7] dark:bg-[#0B1220]">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 pt-6 pb-12">
        <h2 className="text-center text-[28px] sm:text-[38px] leading-[48px] font-extrabold text-[#111] dark:text-white">
          Get Connected
        </h2>

        {/* Pale panel: starts a little to the right of the image, like the design */}
        <div className="relative mt-4">
          <div className="hidden lg:block absolute top-0 right-0 bottom-0 left-[18%] bg-gradient-to-b from-[#DDEEF6] to-[#F7FBFD] dark:from-[#0F172A] dark:to-[#111827] dark:border dark:border-[#1E293B]" />
          <div className="lg:hidden absolute inset-0 bg-gradient-to-b from-[#DDEEF6] to-[#F7FBFD] dark:from-[#0F172A] dark:to-[#111827] dark:border dark:border-[#1E293B]" />

          <div className="relative grid grid-cols-1 lg:grid-cols-[540px_minmax(0,1fr)] gap-6 lg:gap-10 px-4 sm:px-6 lg:px-0 lg:pr-10 py-6 lg:py-[36px] items-center">
            {/* Image with blue to red overlay */}
            <div className="relative w-full aspect-[4/3] sm:aspect-[16/9] lg:aspect-auto lg:h-[580px] rounded-[6px] overflow-hidden bg-neutral-700">
              <Image
                src="/images/temp/news1.png"
                alt="People using their phones"
                fill
                sizes="(max-width: 1024px) 100vw, 540px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-br from-[#1B2A6B]/75 via-[#3A3D86]/55 to-[#E41E2B]/85" />
            </div>

            {/* Form */}
            <form onSubmit={onSubmit} className="flex flex-col gap-[11px]">
              {/* Honeypot field for bot protection */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
              >
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>

              <div>
                <label htmlFor="name" className={labelClass}>
                  Name*
                </label>
                <input
                  id="name"
                  name="name"
                  required
                  minLength={2}
                  maxLength={100}
                  placeholder="Enter Your Name"
                  onChange={() => clearFieldError("name")}
                  className={fieldClass}
                />
                {fieldErrors.name?.[0] && (
                  <p className={fieldErrorClass}>{fieldErrors.name[0]}</p>
                )}
              </div>

              <div>
                <label htmlFor="email" className={labelClass}>
                  E-mail *
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  maxLength={254}
                  placeholder="Enter Your E-mail"
                  onChange={() => clearFieldError("email")}
                  className={fieldClass}
                />
                {fieldErrors.email?.[0] && (
                  <p className={fieldErrorClass}>{fieldErrors.email[0]}</p>
                )}
              </div>

              <div>
                <label htmlFor="mobile" className={labelClass}>
                  Mobile *
                </label>
                <input
                  id="mobile"
                  name="mobile"
                  type="tel"
                  required
                  maxLength={30}
                  placeholder="Enter Your Mobile Number"
                  onChange={() => clearFieldError("mobile")}
                  className={fieldClass}
                />
                {fieldErrors.mobile?.[0] && (
                  <p className={fieldErrorClass}>{fieldErrors.mobile[0]}</p>
                )}
              </div>

              <div>
                <label htmlFor="country" className={labelClass}>
                  Country *
                </label>
                <select
                  id="country"
                  name="country"
                  required
                  defaultValue=""
                  onChange={() => clearFieldError("country")}
                  className={fieldClass}
                >
                  <option value="" disabled>
                    Select Your Country
                  </option>
                  {countries.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                {fieldErrors.country?.[0] && (
                  <p className={fieldErrorClass}>{fieldErrors.country[0]}</p>
                )}
              </div>

              <div>
                <label htmlFor="region" className={labelClass}>
                  Region *
                </label>
                <select
                  id="region"
                  name="region"
                  required
                  defaultValue=""
                  onChange={() => clearFieldError("region")}
                  className={fieldClass}
                >
                  <option value="" disabled>
                    Select Your Region
                  </option>
                  {regions.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                {fieldErrors.region?.[0] && (
                  <p className={fieldErrorClass}>{fieldErrors.region[0]}</p>
                )}
              </div>

              <div>
                <label htmlFor="company" className={labelClass}>
                  Company *
                </label>
                <input
                  id="company"
                  name="company"
                  required
                  maxLength={150}
                  placeholder="Enter Your Company"
                  onChange={() => clearFieldError("company")}
                  className={fieldClass}
                />
                {fieldErrors.company?.[0] && (
                  <p className={fieldErrorClass}>{fieldErrors.company[0]}</p>
                )}
              </div>

              <div>
                <label htmlFor="industry" className={labelClass}>
                  Industry*
                </label>
                <select
                  id="industry"
                  name="industry"
                  required
                  defaultValue=""
                  onChange={() => clearFieldError("industry")}
                  className={fieldClass}
                >
                  <option value="" disabled>
                    Select Your Industry
                  </option>
                  {industries.map((i) => (
                    <option key={i} value={i}>
                      {i}
                    </option>
                  ))}
                </select>
                {fieldErrors.industry?.[0] && (
                  <p className={fieldErrorClass}>{fieldErrors.industry[0]}</p>
                )}
              </div>

              <div>
                <label htmlFor="message" className={labelClass}>
                  Message *
                </label>
                <input
                  id="message"
                  name="message"
                  required
                  minLength={10}
                  maxLength={2000}
                  placeholder="Enter Your Message"
                  onChange={() => clearFieldError("message")}
                  className={fieldClass}
                />
                {fieldErrors.message?.[0] && (
                  <p className={fieldErrorClass}>{fieldErrors.message[0]}</p>
                )}
              </div>

              <div>
                <label className="flex items-start gap-2 text-[11px] leading-[15px] text-[#161A45] dark:text-[#E5E7EB] mt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    name="consent"
                    required
                    onChange={() => clearFieldError("consent")}
                    className="mt-[2px] w-[12px] h-[12px]"
                  />
                  <span>
                    I Agree to T&amp;C of Travancore Post
                    <br />
                    sign me up for emails from Travancore Post Group.
                  </span>
                </label>
                {fieldErrors.consent?.[0] && (
                  <p className={fieldErrorClass}>{fieldErrors.consent[0]}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={status === "sending"}
                className="h-[40px] cursor-pointer rounded-[5px] bg-gradient-to-r from-[#E41E2B] to-[#1B1B47] text-white text-[12px] font-bold uppercase tracking-wide disabled:opacity-60 hover:brightness-110 transition"
              >
                {status === "sending" ? "Sending…" : "Submit"}
              </button>

              {status === "sent" && (
                <p role="status" className="text-[11px] text-[#1A7F6B]">
                  Thank you! We will get back to you soon.
                </p>
              )}
              {status === "error" && (
                <p role="alert" className="text-[11px] text-[#E41E2B]">
                  {errorMessage || "Something went wrong. Please try again."}
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}