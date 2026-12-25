import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Bell,
  CalendarDays,
  CheckCheck,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  LogOut,
  Menu,
  User,
  UserCog,
} from "lucide-react";
import { useAdminData } from "@/context/AdminDataContext";
import { useDemoAuth } from "@/context/DemoAuthContext";
import type { AdminNotification, Staff } from "@/types/admin";
import { STAFF_NAV_ITEMS } from "./StaffSidebar";
import { cn } from "@/lib/utils";

interface StaffHeaderProps {
  staff: Staff;
  notifications: AdminNotification[];
  onOpenMobileMenu: () => void;
  onSignOut: () => void;
}

export function StaffHeader({
  staff,
  notifications,
  onOpenMobileMenu,
  onSignOut,
}: StaffHeaderProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { data, markAllNotificationsRead } = useAdminData();
  const { setSelectedStaffId, loginAsRole } = useDemoAuth();

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => n.unread).length;
  const activeRouteItem =
    STAFF_NAV_ITEMS.find((item) =>
      item.end
        ? location.pathname === item.path
        : location.pathname.startsWith(item.path)
    ) ?? STAFF_NAV_ITEMS[0];

  const initials = staff.name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("");

  useEffect(() => {
    const close = (e: MouseEvent) => {
      const target = e.target as Node;
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  return (
    <header className="sticky top-0 z-20 h-18 border-b border-[#073F32]/10 bg-white/85 backdrop-blur-md px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F7F1E6] text-[#073F32] cursor-pointer"
          aria-label="Open staff menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs sm:text-sm min-w-0">
          <button
            type="button"
            onClick={() => navigate("/staff")}
            className="font-semibold text-[#4B5E58] hover:text-[#073F32] cursor-pointer hidden sm:inline"
          >
            Staff Portal
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-[#4B5E58]/60 hidden sm:inline shrink-0" />
          <span className="font-bold text-[#073F32] truncate">
            {activeRouteItem.label}
          </span>
        </nav>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3.5">
        <div className="hidden md:flex items-center gap-2 rounded-full bg-[#F7F1E6] px-3.5 py-2 text-xs font-semibold text-[#073F32] border border-[#073F32]/8">
          <CalendarDays className="h-3.5 w-3.5 text-[#FF7058]" />
          <span>Friday, 25 Dec 2026</span>
        </div>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            className="relative flex h-10 w-10 items-center justify-center rounded-full bg-[#F7F1E6] text-[#073F32] hover:bg-[#EDE3D2] cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#FF7058] text-[10px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white border border-[#073F32]/10 shadow-xl p-3 z-40 space-y-2">
              <div className="flex items-center justify-between px-2 py-1">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#073F32]">
                  Staff Notifications
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#FF7058] hover:underline cursor-pointer"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark all read
                  </button>
                )}
              </div>

              <div className="space-y-1.5 max-h-60 overflow-y-auto">
                {notifications.slice(0, 4).map((n) => (
                  <div
                    key={n.id}
                    className={cn(
                      "rounded-xl p-2.5 text-xs",
                      n.unread ? "bg-[#F7F1E6]" : "bg-white"
                    )}
                  >
                    <p className="font-bold text-[#073F32]">{n.title}</p>
                    <p className="text-[#4B5E58] mt-0.5">{n.message}</p>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setNotifOpen(false);
                  navigate("/staff/notifications");
                }}
                className="w-full rounded-xl bg-[#073F32]/8 py-2 text-xs font-bold text-[#073F32] hover:bg-[#073F32]/14 cursor-pointer"
              >
                View All Notifications
              </button>
            </div>
          )}
        </div>

        {/* Profile & Demo Identity Switcher */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => setProfileOpen((prev) => !prev)}
            className="flex items-center gap-2 rounded-full bg-[#F7F1E6] p-1 pr-3 border border-[#073F32]/10 hover:bg-[#EDE3D2] cursor-pointer"
          >
            <div
              className="flex h-8 w-8 items-center justify-center rounded-full text-white font-bold text-xs"
              style={{ backgroundColor: staff.avatarColor }}
            >
              {initials}
            </div>
            <span className="hidden sm:inline text-xs font-bold text-[#073F32]">
              {staff.name.split(" ").slice(0, 2).join(" ")}
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-[#4B5E58]" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white border border-[#073F32]/10 shadow-xl p-2 z-40 space-y-1">
              <div className="px-3 py-2 border-b border-[#073F32]/8">
                <p className="text-xs font-extrabold text-[#073F32]">
                  {staff.name}
                </p>
                <p className="text-[11px] text-[#4B5E58]">
                  {staff.designation}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  navigate("/staff/profile");
                }}
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#172A24] hover:bg-[#F7F1E6] cursor-pointer"
              >
                <User className="h-3.5 w-3.5 text-[#073F32]" />
                My Profile
              </button>

              <div className="px-2 py-1 border-t border-[#073F32]/8">
                <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#4B5E58]">
                  Switch Demo Faculty
                </p>
                <div className="max-h-36 overflow-y-auto space-y-0.5">
                  {data.staff
                    .filter((s) => s.status === "Active")
                    .map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          setSelectedStaffId(s.id);
                          setProfileOpen(false);
                        }}
                        className={cn(
                          "flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-left text-xs font-semibold cursor-pointer",
                          s.id === staff.id
                            ? "bg-[#073F32]/10 text-[#073F32]"
                            : "text-[#172A24] hover:bg-[#F7F1E6]"
                        )}
                      >
                        <span className="truncate">{s.name}</span>
                        <span className="text-[10px] text-[#4B5E58] ml-1 shrink-0">
                          {s.department}
                        </span>
                      </button>
                    ))}
                </div>
              </div>

              <div className="border-t border-[#073F32]/8 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    loginAsRole("student");
                    navigate("/student");
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#172A24] hover:bg-[#F7F1E6] cursor-pointer"
                >
                  <UserCog className="h-3.5 w-3.5 text-[#073F32]" />
                  Switch to Student Portal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate("/");
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#172A24] hover:bg-[#F7F1E6] cursor-pointer"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-[#073F32]" />
                  Public Website
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onSignOut();
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#FF7058] hover:bg-[#FF7058]/8 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
