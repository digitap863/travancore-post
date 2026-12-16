"use client";

import { usePathname } from "next/navigation";
import Footer from "@/components/client/Footer";
import GoogleTranslate from "@/components/client/GoogleTranslate";
import Navbar from "@/components/client/Navbar";

function shouldHidePublicChrome(pathname: string | null): boolean {
  if (!pathname) return false;
  return (
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname === "/login" ||
    pathname.startsWith("/login/") ||
    pathname === "/forgot-password" ||
    pathname.startsWith("/forgot-password/") ||
    pathname === "/reset-password" ||
    pathname.startsWith("/reset-password/")
  );
}

export function PublicNavbar() {
  const pathname = usePathname();
  if (shouldHidePublicChrome(pathname)) return null;
  return (
    <div translate="no" className="notranslate">
      <GoogleTranslate />
      <Navbar />
    </div>
  );
}

export function PublicFooter() {
  const pathname = usePathname();
  if (shouldHidePublicChrome(pathname)) return null;
  return (
    <div translate="no" className="notranslate">
      <Footer />
    </div>
  );
}
