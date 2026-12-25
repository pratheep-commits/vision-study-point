import {
  BarChart3,
  Bell,
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  CreditCard,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Settings,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import type { DemoUser } from "@/data/demoData";
import { cn } from "@/lib/utils";

export type AdminSectionId =
  | "Overview"
  | "Students"
  | "Staff"
  | "Courses & Batches"
  | "Sessions & Timetable"
  | "Attendance"
  | "Fee Management"
  | "Examinations"
  | "Results & Analytics"
  | "Study Materials"
  | "Notifications"
  | "Settings";

export const ADMIN_NAV_ITEMS: {
  id: AdminSectionId;
  icon: typeof LayoutDashboard;
}[] = [
  { id: "Overview", icon: LayoutDashboard },
  { id: "Students", icon: GraduationCap },
  { id: "Staff", icon: Users },
  { id: "Courses & Batches", icon: BookOpen },
  { id: "Sessions & Timetable", icon: Calendar },
  { id: "Attendance", icon: UserCheck },
  { id: "Fee Management", icon: CreditCard },
  { id: "Examinations", icon: ClipboardCheck },
  { id: "Results & Analytics", icon: BarChart3 },
  { id: "Study Materials", icon: FileText },
  { id: "Notifications", icon: Bell },
  { id: "Settings", icon: Settings },
];

interface AdminSidebarProps {
  activeSection: AdminSectionId;
  onSelectSection: (section: AdminSectionId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  user: DemoUser;
  unreadCount: number;
  onSignOut: () => void;
}

export function AdminSidebar({
  activeSection,
  onSelectSection,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  user,
  unreadCount,
  onSignOut,
}: AdminSidebarProps) {
  const renderSidebarContent = (isMobile = false) => {
    const isCollapsed = !isMobile && collapsed;

    return (
      <div className="flex h-full flex-col justify-between bg-[#073F32] text-white">
        {/* Top Brand + Collapse */}
        <div className="p-4 space-y-5 overflow-y-auto flex-1">
          <div className="flex items-center justify-between gap-2 px-1">
            {isCollapsed ? (
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 font-extrabold text-[#E8B75B] text-sm">
                VS
              </div>
            ) : (
              <BrandLogo variant="light" size="sm" />
            )}

            {isMobile ? (
              <button
                type="button"
                onClick={onCloseMobile}
                className="rounded-xl bg-white/10 p-2 text-white hover:bg-white/20 cursor-pointer"
                aria-label="Close navigation drawer"
              >
                <X className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onToggleCollapse}
                className="hidden lg:inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#F7F1E6] hover:bg-white/20 transition-colors cursor-pointer"
                aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              >
                {isCollapsed ? (
                  <ChevronRight className="h-4 w-4" />
                ) : (
                  <ChevronLeft className="h-4 w-4" />
                )}
              </button>
            )}
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1" aria-label="Admin Portal Navigation">
            {ADMIN_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              const showBadge = item.id === "Notifications" && unreadCount > 0;

              return (
                <button
                  key={item.id}
                  type="button"
                  title={isCollapsed ? item.id : undefined}
                  onClick={() => {
                    onSelectSection(item.id);
                    if (isMobile) onCloseMobile();
                  }}
                  className={cn(
                    "group relative flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-[13px] font-semibold transition-all duration-200 cursor-pointer",
                    isCollapsed && "justify-center px-2",
                    isActive
                      ? "bg-[#FF7058] text-white shadow-md shadow-[#FF7058]/25"
                      : "text-[#F7F1E6]/75 hover:bg-white/8 hover:text-white"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {!isCollapsed && (
                    <span className="truncate flex-1 text-left">{item.id}</span>
                  )}
                  {showBadge && !isCollapsed && (
                    <span className="rounded-full bg-[#E8B75B] px-1.5 py-0.5 text-[10px] font-extrabold text-[#073F32]">
                      {unreadCount}
                    </span>
                  )}
                  {showBadge && isCollapsed && (
                    <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[#E8B75B]" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Admin Profile + Sign Out */}
        <div className="border-t border-white/12 p-3.5 space-y-2.5 bg-[#042920]/40">
          <div
            className={cn(
              "flex items-center gap-3 rounded-2xl bg-white/8 p-2.5",
              isCollapsed && "justify-center"
            )}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E8B75B] text-[#073F32] font-extrabold text-xs">
              {user.initials}
            </div>
            {!isCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-white">
                  {user.name}
                </p>
                <p className="truncate text-[11px] font-medium text-[#E8B75B]">
                  Administrator
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onSignOut}
            title="Sign Out"
            className={cn(
              "flex w-full items-center justify-center gap-2 rounded-xl py-2 text-xs font-semibold text-[#F7F1E6]/80 hover:bg-white/10 hover:text-white transition-colors cursor-pointer",
              isCollapsed && "px-0"
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!isCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        className={cn(
          "hidden lg:block sticky top-0 h-screen shrink-0 transition-all duration-300 z-30",
          collapsed ? "w-20" : "w-64"
        )}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#172A24]/50 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-68 max-w-[85vw] h-full shadow-2xl">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
