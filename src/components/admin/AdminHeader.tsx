import { useMemo, useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  CalendarDays,
  CheckCheck,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  LogOut,
  Menu,
  Search,
  UserCog,
} from "lucide-react";
import type { AdminNotification } from "@/data/adminDashboardData";
import { DEMO_PORTALS, type DemoUser, type PortalRole } from "@/data/demoData";
import type { AdminSectionId } from "./AdminSidebar";
import { cn } from "@/lib/utils";

interface SearchHit {
  label: string;
  category: string;
  targetSection: AdminSectionId;
}

interface AdminHeaderProps {
  activeSection: AdminSectionId;
  onSelectSection: (section: AdminSectionId) => void;
  onOpenMobileMenu: () => void;
  user: DemoUser;
  notifications: AdminNotification[];
  onMarkAllRead: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  searchableItems: SearchHit[];
  onSwitchRole: (role: PortalRole) => void;
  onSignOut: () => void;
  formattedDate: string;
}

export function AdminHeader({
  activeSection,
  onSelectSection,
  onOpenMobileMenu,
  user,
  notifications,
  onMarkAllRead,
  searchQuery,
  onSearchChange,
  searchableItems,
  onSwitchRole,
  onSignOut,
  formattedDate,
}: AdminHeaderProps) {
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return searchableItems
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [searchQuery, searchableItems]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(target)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-20 h-18 border-b border-[#073F32]/10 bg-white/85 backdrop-blur-md px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      {/* Left: Mobile trigger + Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F7F1E6] text-[#073F32] hover:bg-[#EDE3D2] cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs sm:text-sm min-w-0"
        >
          <button
            type="button"
            onClick={() => onSelectSection("Overview")}
            className="font-semibold text-[#4B5E58] hover:text-[#073F32] transition-colors cursor-pointer hidden sm:inline"
          >
            Admin Portal
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-[#4B5E58]/60 hidden sm:inline shrink-0" />
          <span className="font-bold text-[#073F32] truncate">
            {activeSection}
          </span>
        </nav>
      </div>

      {/* Right: Search + Date + Notifications + Profile */}
      <div className="flex items-center gap-2.5 sm:gap-3.5">
        {/* Search Bar with Dropdown */}
        <div ref={searchRef} className="relative hidden md:block w-64 lg:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4B5E58]" />
          <input
            type="text"
            value={searchQuery}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => {
              onSearchChange(e.target.value);
              setSearchFocused(true);
            }}
            placeholder="Search students, staff, exams..."
            className="h-10 w-full rounded-full bg-[#F7F1E6] border border-[#073F32]/10 pl-10 pr-4 text-xs font-medium text-[#172A24] placeholder:text-[#4B5E58]/70 focus:outline-none focus:border-[#073F32] focus:bg-white transition-all"
          />

          {searchFocused && searchQuery.trim() && (
            <div className="absolute left-0 right-0 mt-2 rounded-2xl bg-white border border-[#073F32]/10 shadow-xl p-2 z-40">
              {searchResults.length > 0 ? (
                searchResults.map((hit, idx) => (
                  <button
                    key={`${hit.label}-${idx}`}
                    type="button"
                    onClick={() => {
                      onSelectSection(hit.targetSection);
                      setSearchFocused(false);
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs hover:bg-[#F7F1E6] transition-colors cursor-pointer"
                  >
                    <span className="font-semibold text-[#073F32] truncate">
                      {hit.label}
                    </span>
                    <span className="ml-2 shrink-0 rounded-full bg-[#073F32]/8 px-2 py-0.5 text-[10px] font-semibold text-[#4B5E58]">
                      {hit.category}
                    </span>
                  </button>
                ))
              ) : (
                <p className="px-3 py-2.5 text-xs text-[#4B5E58]">
                  No matching records found.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Date Pill */}
        <div className="hidden xl:flex items-center gap-2 rounded-full bg-[#F7F1E6] px-3.5 py-2 text-xs font-semibold text-[#073F32] border border-[#073F32]/8">
          <CalendarDays className="h-3.5 w-3.5 text-[#FF7058]" />
          <span>{formattedDate}</span>
        </div>

        {/* Notification Bell Dropdown */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            className="relative flex h-10 w-10 items-center justify-center rounded-full bg-[#F7F1E6] text-[#073F32] hover:bg-[#EDE3D2] transition-colors cursor-pointer"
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
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#FF7058] hover:underline cursor-pointer"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark all read
                  </button>
                )}
              </div>

              <div className="space-y-1.5 max-h-64 overflow-y-auto">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={cn(
                      "rounded-xl p-2.5 text-xs transition-colors",
                      n.unread ? "bg-[#F7F1E6]" : "bg-white hover:bg-[#F7F1E6]/50"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#073F32]">{n.title}</span>
                      <span className="text-[10px] text-[#4B5E58] shrink-0">
                        {n.time}
                      </span>
                    </div>
                    <p className="text-[#4B5E58] mt-0.5 leading-snug">
                      {n.message}
                    </p>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setNotifOpen(false);
                  onSelectSection("Notifications");
                }}
                className="w-full rounded-xl bg-[#073F32]/6 py-2 text-xs font-bold text-[#073F32] hover:bg-[#073F32]/12 transition-colors cursor-pointer"
              >
                View All Notifications
              </button>
            </div>
          )}
        </div>

        {/* Admin Profile Dropdown */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => setProfileOpen((prev) => !prev)}
            className="flex items-center gap-2 rounded-full bg-[#F7F1E6] p-1 pr-3 border border-[#073F32]/10 hover:bg-[#EDE3D2] transition-colors cursor-pointer"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#073F32] text-[#E8B75B] font-bold text-xs">
              {user.initials}
            </div>
            <span className="hidden sm:inline text-xs font-bold text-[#073F32]">
              {user.name.split(" ").slice(0, 2).join(" ")}
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-[#4B5E58]" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white border border-[#073F32]/10 shadow-xl p-2 z-40 space-y-1">
              <div className="px-3 py-2 border-b border-[#073F32]/8">
                <p className="text-xs font-extrabold text-[#073F32]">
                  {user.name}
                </p>
                <p className="text-[11px] text-[#4B5E58]">{user.email}</p>
              </div>

              <div className="px-2 py-1">
                <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#4B5E58]">
                  Switch Demo Portal
                </p>
                {(["staff", "student"] as PortalRole[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onSwitchRole(r);
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold text-[#172A24] hover:bg-[#F7F1E6] cursor-pointer"
                  >
                    <UserCog className="h-3.5 w-3.5 text-[#073F32]" />
                    {DEMO_PORTALS[r].portalLabel}
                  </button>
                ))}
              </div>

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
          )}
        </div>
      </div>
    </header>
  );
}
