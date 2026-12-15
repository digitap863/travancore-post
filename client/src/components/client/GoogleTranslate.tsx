"use client";

import Script from "next/script";
import { useEffect } from "react";

export type SiteLanguage = "ml" | "en";

declare global {
  interface Window {
    google?: {
      translate?: {
        TranslateElement?: new (
          options: {
            pageLanguage: string;
            includedLanguages: string;
            autoDisplay?: boolean;
          },
          elementId: string,
        ) => unknown;
      };
    };
    googleTranslateElementInit?: () => void;
  }
}

export function getActiveLanguage(): SiteLanguage {
  if (typeof document === "undefined") return "ml";
  const match = document.cookie.match(/(?:^|;\s*)googtrans=([^;]+)/);
  if (!match) return "ml";
  const value = decodeURIComponent(match[1]);
  return value.endsWith("/en") ? "en" : "ml";
}

function setGoogTransCookie(lang: SiteLanguage) {
  if (lang === "ml") {
    document.cookie = "googtrans=; path=/; max-age=0";
    document.cookie = `googtrans=; path=/; domain=${window.location.hostname}; max-age=0`;
    return;
  }
  const value = `/ml/${lang}`;
  document.cookie = `googtrans=${value}; path=/`;
  document.cookie = `googtrans=${value}; path=/; domain=${window.location.hostname}`;
}

function restoreOriginalDom(): boolean {
  const frames = document.querySelectorAll<HTMLIFrameElement>(
    "iframe.goog-te-banner-frame, iframe.VIpgJd-ZVi9od-ORHb-OEVmcd",
  );
  for (const frame of frames) {
    try {
      const btn = frame.contentDocument?.querySelector<HTMLElement>(
        '[id$=".restore"], button[id*="restore"]',
      );
      if (btn) {
        btn.click();
        return true;
      }
    } catch {
      // ignore cross-origin access errors
    }
  }
  return false;
}

function triggerCombo(lang: "en", attempt = 0) {
  const combo = document.querySelector<HTMLSelectElement>(".goog-te-combo");
  if (combo) {
    combo.value = lang;
    combo.dispatchEvent(new Event("change", { bubbles: true }));
    return;
  }
  if (attempt < 20) {
    setTimeout(() => triggerCombo(lang, attempt + 1), 100);
  }
}

export function switchGoogleTranslateLanguage(lang: SiteLanguage) {
  setGoogTransCookie(lang);
  document.documentElement.classList.toggle("tp-en", lang === "en");
  window.dispatchEvent(new Event("tp-lang-change"));

  if (lang === "ml") {
    if (!restoreOriginalDom()) {
      window.location.reload();
    }
    return;
  }

  triggerCombo(lang);
}

export default function GoogleTranslate() {
  useEffect(() => {
    document.documentElement.classList.toggle(
      "tp-en",
      getActiveLanguage() === "en",
    );

    window.googleTranslateElementInit = () => {
      if (!window.google?.translate?.TranslateElement) return;
      const container = document.getElementById("google_translate_element");
      if (!container || container.childElementCount > 0) return;

      new window.google.translate.TranslateElement(
        {
          pageLanguage: "ml",
          includedLanguages: "ml,en",
          autoDisplay: false,
        },
        "google_translate_element",
      );
    };

    // In case the script already loaded before mount
    if (window.google?.translate?.TranslateElement) {
      window.googleTranslateElementInit();
    }
  }, []);

  return (
    <>
      <div
        id="google_translate_element"
        className="pointer-events-none fixed -left-[9999px] top-0 h-0 w-0 overflow-hidden opacity-0"
        aria-hidden="true"
      />
      <Script
        src="https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit"
        strategy="afterInteractive"
      />
    </>
  );
}
