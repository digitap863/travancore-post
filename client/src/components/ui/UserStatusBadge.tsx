export function UserStatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ${
        isActive
          ? "bg-[#DCFCE7] text-[#166534]"
          : "bg-[#F3F4F6] text-[#4B5563]"
      }`}
    >
      {isActive ? "Active" : "Inactive"}
    </span>
  );
}
