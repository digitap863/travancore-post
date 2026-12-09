"use client";

import { useAuthStore } from "@/stores/admin/authStore";

export default function AdminDashboardPage() {
  const user = useAuthStore((state) => state.user);

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-[#E5E7EB] bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-[20px] font-semibold text-[#111827]">
              Welcome back{user ? `, ${user.name}` : ""}
            </h2>
            <p className="mt-1 text-[14px] text-[#6B7280]">
              You are signed in to the Travancore Post newsroom admin panel as{" "}
              <span className="font-semibold uppercase text-[#14306E]">
                {user?.role ?? "staff"}
              </span>
              .
            </p>
          </div>
          <span className="inline-flex w-fit items-center rounded-full bg-[#C81E2B]/10 px-3 py-1 text-[12px] font-semibold text-[#C81E2B]">
            Newsroom Ready
          </span>
        </div>
      </div>
    </div>
  );
}
