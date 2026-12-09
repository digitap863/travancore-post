import { Suspense, type ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F9FAFB]">
          <div className="flex items-center gap-3 text-[14px] font-medium text-[#4B5563]">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#14306E] border-t-transparent" />
            Loading…
          </div>
        </div>
      }
    >
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
