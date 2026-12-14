"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FiChevronDown, FiLogOut, FiMenu } from "react-icons/fi";
import { ADMIN_NAV_ITEMS } from "@/config/adminNav";
import { useAuthStore } from "@/stores/admin/authStore";
import type { AuthUser } from "@/types/api";

interface TopNavbarProps {
  user: AuthUser;
  onOpenMobileMenu: () => void;
}

function getPageTitle(pathname: string): string {
  const exact = ADMIN_NAV_ITEMS.find((item) => item.path === pathname);
  if (exact) return exact.label;

  if (pathname.startsWith("/admin/ads/map")) return "Ad Map";
  if (pathname.startsWith("/admin/ads/slots")) return "Ad Slots";
  if (pathname.startsWith("/admin/ads")) return "Ads";

  const prefix = ADMIN_NAV_ITEMS.find(
    (item) => item.path !== "/admin" && pathname.startsWith(`${item.path}/`),
  );
  if (prefix) return prefix.label;

  return "Admin";
}

export function TopNavbar({ user, onOpenMobileMenu }: TopNavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);

  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setMenuOpen(false);
      setLoggingOut(false);
      router.replace("/admin/login");
    }
  };

  const pageTitle = getPageTitle(pathname);

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-[#E5E7EB] bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-[#374151] hover:bg-[#F3F4F6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14306E] lg:hidden"
        >
          <FiMenu className="h-5 w-5" />
        </button>
        <h1 className="text-[18px] font-semibold text-[#111827]">{pageTitle}</h1>
      </div>

      <div ref={menuRef} className="relative">
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          className="flex cursor-pointer items-center gap-2.5 rounded-md border border-[#E5E7EB] bg-white px-3 py-1.5 text-left transition-colors hover:bg-[#F9FAFB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14306E]"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#14306E] text-[12px] font-semibold uppercase text-white">
            {user.name.slice(0, 1)}
          </div>
          <div className="hidden sm:block">
            <p className="text-[13.5px] font-medium leading-tight text-[#111827]">
              {user.name}
            </p>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#C81E2B]">
              {user.role}
            </p>
          </div>
          <FiChevronDown className="h-4 w-4 text-[#6B7280]" />
        </button>

        {menuOpen && (
          <div
            role="menu"
            className="absolute right-0 mt-2 w-56 rounded-lg border border-[#E5E7EB] bg-white py-1.5 shadow-lg"
          >
            <div className="border-b border-[#F3F4F6] px-3.5 py-2.5">
              <p className="truncate text-[13.5px] font-medium text-[#111827]">
                {user.name}
              </p>
              <p className="truncate text-[12px] text-[#6B7280]">{user.email}</p>
              <span className="mt-1.5 inline-block rounded bg-[#14306E]/10 px-2 py-0.5 text-[11px] font-semibold uppercase text-[#14306E]">
                {user.role}
              </span>
            </div>
            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex w-full cursor-pointer items-center gap-2.5 px-3.5 py-2 text-[13.5px] font-medium text-[#C81E2B] transition-colors hover:bg-[#FEF2F2] focus-visible:bg-[#FEF2F2] focus-visible:outline-none disabled:opacity-60"
            >
              <FiLogOut className="h-4 w-4" />
              {loggingOut ? "Logging out…" : "Logout"}
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
