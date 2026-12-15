"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { FiChevronLeft, FiChevronRight, FiX } from "react-icons/fi";
import { ADMIN_NAV_ITEMS } from "@/config/adminNav";
import { useContactStore } from "@/stores/admin/contactStore";
import type { UserRole } from "@/types/api";

interface SidebarProps {
  userRole: UserRole;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  userRole,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const pathname = usePathname();
  const newMessageCount = useContactStore((state) => state.newCount);
  const fetchContactStats = useContactStore((state) => state.fetchStats);
  const visibleItems = ADMIN_NAV_ITEMS.filter((item) =>
    item.allowedRoles.includes(userRole),
  );

  useEffect(() => {
    if (userRole !== "admin") return;
    void fetchContactStats();
    const timer = setInterval(() => {
      void fetchContactStats();
    }, 60_000);
    return () => clearInterval(timer);
  }, [userRole, fetchContactStats]);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseMobile();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const isRouteActive = (path: string) => {
    if (path === "/admin/ads") {
      return (
        pathname === "/admin/ads" ||
        pathname === "/admin/ads/new" ||
        (pathname.startsWith("/admin/ads/") &&
          !pathname.startsWith("/admin/ads/map") &&
          !pathname.startsWith("/admin/ads/slots"))
      );
    }
    return path === "/admin"
      ? pathname === "/admin"
      : pathname === path || pathname.startsWith(`${path}/`);
  };

  const renderNavLinks = (isCollapsed: boolean, onNavigate?: () => void) => {
    const groups: { title?: string; items: typeof visibleItems }[] = [];
    for (const item of visibleItems) {
      const last = groups[groups.length - 1];
      if (last && last.title === item.group) {
        last.items.push(item);
      } else {
        groups.push({ title: item.group, items: [item] });
      }
    }

    return (
      <nav aria-label="Admin navigation" className="flex-1 space-y-4 px-3 py-4">
        {groups.map((grp, gIdx) => (
          <div key={grp.title ?? `group-${gIdx}`} className="space-y-1">
            {grp.title && !isCollapsed && (
              <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                {grp.title}
              </p>
            )}
            {grp.title && isCollapsed && (
              <div className="mx-2 my-2 border-t border-[#E5E7EB]" />
            )}
            {grp.items.map((item) => {
              const Icon = item.icon;
              const active = isRouteActive(item.path);

              return (
                <Link
                  key={item.path}
                  href={item.path}
                  onClick={onNavigate}
                  title={isCollapsed ? item.label : undefined}
                  aria-current={active ? "page" : undefined}
                  className={`group relative flex items-center gap-3 rounded-md px-3 py-2.5 text-[14px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14306E] ${
                    active
                      ? "bg-[#14306E] text-white shadow-sm"
                      : "text-[#374151] hover:bg-[#F3F4F6] hover:text-[#111827]"
                  } ${isCollapsed ? "justify-center px-2" : ""}`}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r bg-[#C81E2B]"
                    />
                  )}
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 ${
                      active
                        ? "text-white"
                        : "text-[#6B7280] group-hover:text-[#14306E]"
                    }`}
                  />
                  {!isCollapsed && (
                    <span className="flex-1 truncate">{item.label}</span>
                  )}
                  {item.path === "/admin/messages" && newMessageCount > 0 && (
                    <span
                      aria-label={`${newMessageCount} new messages`}
                      className={
                        isCollapsed
                          ? "absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C81E2B] px-1 text-[10px] font-bold text-white"
                          : "ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C81E2B] px-1.5 text-[11px] font-semibold text-white"
                      }
                    >
                      {newMessageCount > 99 ? "99+" : newMessageCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
    );
  };

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden shrink-0 flex-col border-r border-[#E5E7EB] bg-white transition-[width] duration-200 lg:flex ${
          collapsed ? "w-[76px]" : "w-64"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#E5E7EB] px-4">
          <Link
            href="/admin/dashboard"
            aria-label="Travancore Post Dashboard"
            className={`flex items-center overflow-hidden ${
              collapsed ? "mx-auto" : ""
            }`}
          >
            {collapsed ? (
              <span className="flex h-9 w-9 items-center justify-center rounded-md bg-[#14306E] text-[13px] font-bold tracking-tight text-white">
                T<span className="text-[#EF4444]">P</span>
              </span>
            ) : (
              <Image
                src="/images/logo.png"
                alt="Travancore Post"
                width={150}
                height={60}
                priority
                className="h-11 w-auto object-contain"
              />
            )}
          </Link>
        </div>

        {renderNavLinks(collapsed)}

        <div className="border-t border-[#E5E7EB] p-3">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-md py-2 text-[13px] font-medium text-[#6B7280] transition-colors hover:bg-[#F3F4F6] hover:text-[#111827] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14306E]"
          >
            {collapsed ? (
              <FiChevronRight className="h-4 w-4" />
            ) : (
              <>
                <FiChevronLeft className="h-4 w-4" />
                <span>Collapse</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Mobile slide-in drawer */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <div
            aria-hidden="true"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-[#0B1220]/60 backdrop-blur-[1px]"
          />
          <aside className="relative z-10 flex w-64 max-w-[80vw] flex-col bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-[#E5E7EB] px-4">
              <Link
                href="/admin/dashboard"
                onClick={onCloseMobile}
                className="flex items-center"
              >
                <Image
                  src="/images/logo.png"
                  alt="Travancore Post"
                  width={150}
                  height={60}
                  className="h-11 w-auto object-contain"
                />
              </Link>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14306E]"
              >
                <FiX className="h-5 w-5" />
              </button>
            </div>
            {renderNavLinks(false, onCloseMobile)}
          </aside>
        </div>
      )}
    </>
  );
}
