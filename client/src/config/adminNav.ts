import type { IconType } from "react-icons";
import { FiFolder, FiHome } from "react-icons/fi";
import type { UserRole } from "@/types/api";

export interface AdminNavItem {
  label: string;
  path: string;
  icon: IconType;
  allowedRoles: UserRole[];
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  {
    label: "Dashboard",
    path: "/admin/dashboard",
    icon: FiHome,
    allowedRoles: ["admin", "editor"],
  },
  {
    label: "Categories",
    path: "/admin/categories",
    icon: FiFolder,
    allowedRoles: ["admin"],
  },
];
