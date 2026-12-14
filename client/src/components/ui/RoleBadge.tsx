import type { UserRole } from "@/types/auth";

export function RoleBadge({ role }: { role: UserRole }) {
  const isAdmin = role === "admin";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ${
        isAdmin
          ? "bg-[#14306E]/10 text-[#14306E]"
          : "bg-[#F3E8FF] text-[#6B21A8]"
      }`}
    >
      {isAdmin ? "Admin" : "Editor"}
    </span>
  );
}
