import type { IconType } from "react-icons";
import {
  FiFileText,
  FiFolder,
  FiGrid,
  FiHome,
  FiMap,
  FiMic,
  FiMonitor,
  FiUsers,
} from "react-icons/fi";
import type { UserRole } from "@/types/api";

export interface AdminNavItem {
  label: string;
  path: string;
  icon: IconType;
  allowedRoles: UserRole[];
  group?: string;
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  {
    label: "Dashboard",
    path: "/admin/dashboard",
    icon: FiHome,
    allowedRoles: ["admin", "editor"],
  },
  {
    label: "Articles",
    path: "/admin/articles",
    icon: FiFileText,
    allowedRoles: ["admin", "editor"],
  },
  {
    label: "Categories",
    path: "/admin/categories",
    icon: FiFolder,
    allowedRoles: ["admin"],
  },
  {
    label: "Podcasts",
    path: "/admin/podcasts",
    icon: FiMic,
    allowedRoles: ["admin"],
  },
  {
    label: "Ad Map",
    path: "/admin/ads/map",
    icon: FiMap,
    allowedRoles: ["admin"],
    group: "Advertising",
  },
  {
    label: "Ads",
    path: "/admin/ads",
    icon: FiMonitor,
    allowedRoles: ["admin"],
    group: "Advertising",
  },
  {
    label: "Slots",
    path: "/admin/ads/slots",
    icon: FiGrid,
    allowedRoles: ["admin"],
    group: "Advertising",
  },
];
