"use client";

import Image from "next/image";
import { FormEvent, useState } from "react";

const countries = ["India", "United Arab Emirates", "Saudi Arabia", "Qatar", "United States", "United Kingdom"];
const regions = ["Kerala", "Tamil Nadu", "Karnataka", "Rest of India", "Gulf", "Rest of the World"];
const industries = ["Media & Advertising", "Real Estate", "Education", "Healthcare", "Retail", "Technology", "Other"];

const fieldClass =
  "w-full h-[34px] bg-white dark:bg-[#0B1220] border border-[#9FE3F5] dark:border-[#334155] rounded-[3px] px-3 text-[12px] text-[#222] dark:text-white placeholder:text-[#777] dark:placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#0BB4F0] font-sans";

const labelClass = "block text-[12px] leading-[16px] font-bold text-[#161A45] dark:text-[#E5E7EB] mb-1";

type Status = "idle" | "sending" | "sent" | "error";

export default function GetConnectedForm() {
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed");
      form.reset();
      setStatus("sent");
    } catch {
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
            <div className="relative w-full aspect-[4/3] lg:aspect-auto lg:h-[580px] rounded-[6px] overflow-hidden bg-neutral-700">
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
              <div>
                <label htmlFor="name" className={labelClass}>Name*</label>
                <input id="name" name="name" required placeholder="Enter Your Name" className={fieldClass} />
              </div>

              <div>
                <label htmlFor="email" className={labelClass}>E-mail *</label>
                <input id="email" name="email" type="email" required placeholder="Enter Your E-mail" className={fieldClass} />
              </div>

              <div>
                <label htmlFor="mobile" className={labelClass}>Mobile *</label>
                <input id="mobile" name="mobile" type="tel" required placeholder="Enter Your Mobile Number" className={fieldClass} />
              </div>

              <div>
                <label htmlFor="country" className={labelClass}>Country *</label>
                <select id="country" name="country" required defaultValue="" className={fieldClass}>
                  <option value="" disabled>Select Your Country</option>
                  {countries.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label htmlFor="region" className={labelClass}>Region *</label>
                <select id="region" name="region" required defaultValue="" className={fieldClass}>
                  <option value="" disabled>Select Your Region</option>
                  {regions.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>

              <div>
                <label htmlFor="company" className={labelClass}>Company *</label>
                <input id="company" name="company" required placeholder="Enter Your Company" className={fieldClass} />
              </div>

              <div>
                <label htmlFor="industry" className={labelClass}>Industry*</label>
                <select id="industry" name="industry" required defaultValue="" className={fieldClass}>
                  <option value="" disabled>Select Your Industry</option>
                  {industries.map((i) => <option key={i} value={i}>{i}</option>)}
                </select>
              </div>

              <div>
                <label htmlFor="message" className={labelClass}>Message *</label>
                <input id="message" name="message" required placeholder="Enter Your Message" className={fieldClass} />
              </div>

              <label className="flex items-start gap-2 text-[11px] leading-[15px] text-[#161A45] dark:text-[#E5E7EB] mt-1 cursor-pointer">
                <input type="checkbox" name="agree" required className="mt-[2px] w-[12px] h-[12px]" />
                <span>
                  I Agree to T&amp;C of Travancore Post
                  <br />
                  sign me up for emails from Travancore Post Group.
                </span>
              </label>

              <button
                type="submit"
                disabled={status === "sending"}
                className="h-[40px] cursor-pointer rounded-[5px] bg-gradient-to-r from-[#E41E2B] to-[#1B1B47] text-white text-[12px] font-bold uppercase tracking-wide disabled:opacity-60 hover:brightness-110 transition"
              >
                {status === "sending" ? "Sending…" : "Submit"}
              </button>

              {status === "sent" && (
                <p role="status" className="text-[11px] text-[#1A7F6B]">Thank you! We will get back to you soon.</p>
              )}
              {status === "error" && (
                <p role="alert" className="text-[11px] text-[#E41E2B]">Something went wrong. Please try again.</p>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}