"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Toaster } from "@/components/ui/Toast";
import { useAuthStore } from "@/stores/admin/authStore";
import { Sidebar } from "./Sidebar";
import { TopNavbar } from "./TopNavbar";

const PUBLIC_ADMIN_PATHS = [
  "/admin/login",
  "/admin/forgot-password",
  "/admin/reset-password",
];

function isPublicAdminPath(pathname: string): boolean {
  return PUBLIC_ADMIN_PATHS.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, fetchUser } = useAuthStore();

  const isPublic = isPublicAdminPath(pathname);
  const [checkingAuth, setCheckingAuth] = useState(!isPublic);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (isPublic) {
      setCheckingAuth(false);
      return;
    }

    let cancelled = false;
    setCheckingAuth(true);

    fetchUser().then((currentUser) => {
      if (cancelled) return;
      if (!currentUser) {
        router.replace("/admin/login");
        return;
      }
      setCheckingAuth(false);
    });

    return () => {
      cancelled = true;
    };
  }, [isPublic, pathname, fetchUser, router]);

  if (isPublic) {
    return (
      <>
        {children}
        <Toaster />
      </>
    );
  }

  if (checkingAuth || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F9FAFB]">
        <div className="flex items-center gap-3 text-[14px] font-medium text-[#4B5563]">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#14306E] border-t-transparent" />
          Verifying session…
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F9FAFB] text-[#111827]">
      <Sidebar
        userRole={user.role}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopNavbar user={user} onOpenMobileMenu={() => setMobileOpen(true)} />
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
      <Toaster />
    </div>
  );
}
