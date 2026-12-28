import type { IconType } from "react-icons";
import {
  FiBell,
  FiCalendar,
  FiFileText,
  FiFolder,
  FiGrid,
  FiHome,
  FiLayout,
  FiMail,
  FiMap,
  FiMic,
  FiMonitor,
  FiTv,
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
    label: "Home Sections",
    path: "/admin/home-sections",
    icon: FiLayout,
    allowedRoles: ["admin"],
  },
  {
    label: "Podcasts",
    path: "/admin/podcasts",
    icon: FiMic,
    allowedRoles: ["admin"],
  },
  {
    label: "Events",
    path: "/admin/events",
    icon: FiCalendar,
    allowedRoles: ["admin"],
  },
  {
    label: "Live TV",
    path: "/admin/live-tv",
    icon: FiTv,
    allowedRoles: ["admin"],
  },
  {
    label: "Messages",
    path: "/admin/messages",
    icon: FiMail,
    allowedRoles: ["admin"],
  },
  {
    label: "Subscribers",
    path: "/admin/subscribers",
    icon: FiBell,
    allowedRoles: ["admin"],
  },
  {
    label: "Users",
    path: "/admin/users",
    icon: FiUsers,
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
