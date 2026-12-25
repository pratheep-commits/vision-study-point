import { NavLink } from "react-router-dom";
import {
  Award,
  Bell,
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  User,
  UserCheck,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import type { Student } from "@/types/admin";
import { cn } from "@/lib/utils";

export const STUDENT_NAV_ITEMS = [
  { label: "Dashboard", path: "/student", icon: LayoutDashboard, end: true },
  { label: "My Profile", path: "/student/profile", icon: User, end: false },
  { label: "My Courses", path: "/student/courses", icon: BookOpen, end: false },
  { label: "My Timetable", path: "/student/timetable", icon: Calendar, end: false },
  {
    label: "My Attendance",
    path: "/student/attendance",
    icon: UserCheck,
    end: false,
  },
  {
    label: "Examinations & Results",
    path: "/student/examinations",
    icon: Award,
    end: false,
  },
  {
    label: "Study Materials",
    path: "/student/materials",
    icon: FileText,
    end: false,
  },
  { label: "Fees", path: "/student/fees", icon: CreditCard, end: false },
  {
    label: "Notifications",
    path: "/student/notifications",
    icon: Bell,
    end: false,
  },
];

interface StudentSidebarProps {
  student: Student;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  unreadCount: number;
  onSignOut: () => void;
}

export function StudentSidebar({
  student,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  unreadCount,
  onSignOut,
}: StudentSidebarProps) {
  const initials = student.name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("");

  const renderContent = (isMobile = false) => {
    const isCollapsed = !isMobile && collapsed;

    return (
      <div className="flex h-full flex-col justify-between bg-[#073F32] text-white">
        <div className="p-4 space-y-5 overflow-y-auto flex-1">
          <div className="flex items-center justify-between gap-2 px-1">
            {isCollapsed ? (
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 font-extrabold text-[#E8B75B]">
                <GraduationCap className="h-5 w-5" />
              </div>
            ) : (
              <BrandLogo variant="light" size="sm" />
            )}

            {isMobile ? (
              <button
                type="button"
                onClick={onCloseMobile}
                className="rounded-xl bg-white/10 p-2 text-white hover:bg-white/20 cursor-pointer"
                aria-label="Close student menu"
              >
                <X className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onToggleCollapse}
                className="hidden lg:inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#F7F1E6] hover:bg-white/20 transition-colors cursor-pointer"
                aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              >
                {isCollapsed ? (
                  <ChevronRight className="h-4 w-4" />
                ) : (
                  <ChevronLeft className="h-4 w-4" />
                )}
              </button>
            )}
          </div>

          <nav className="space-y-1" aria-label="Student Portal Navigation">
            {STUDENT_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const showBadge =
                item.label === "Notifications" && unreadCount > 0;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  title={isCollapsed ? item.label : undefined}
                  onClick={() => {
                    if (isMobile) onCloseMobile();
                  }}
                  className={({ isActive }) =>
                    cn(
                      "group relative flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-[13px] font-semibold transition-all duration-200",
                      isCollapsed && "justify-center px-2",
                      isActive
                        ? "bg-[#FF7058] text-white shadow-md shadow-[#FF7058]/25"
                        : "text-[#F7F1E6]/75 hover:bg-white/8 hover:text-white"
                    )
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {!isCollapsed && (
                    <span className="truncate flex-1">{item.label}</span>
                  )}
                  {showBadge && !isCollapsed && (
                    <span className="rounded-full bg-[#E8B75B] px-1.5 py-0.5 text-[10px] font-extrabold text-[#073F32]">
                      {unreadCount}
                    </span>
                  )}
                  {showBadge && isCollapsed && (
                    <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[#E8B75B]" />
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom Student Profile */}
        <div className="border-t border-white/12 p-3.5 space-y-2.5 bg-[#042920]/40">
          <div
            className={cn(
              "flex items-center gap-3 rounded-2xl bg-white/8 p-2.5",
              isCollapsed && "justify-center"
            )}
          >
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white font-extrabold text-xs border border-white/25"
              style={{ backgroundColor: student.avatarColor }}
            >
              {initials}
            </div>
            {!isCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-white">
                  {student.name}
                </p>
                <p className="truncate text-[11px] font-medium text-[#E8B75B]">
                  {student.id} • {student.grade}
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onSignOut}
            title="Sign Out"
            className="flex w-full items-center justify-center gap-2 rounded-xl py-2 text-xs font-semibold text-[#F7F1E6]/80 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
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
      <aside
        className={cn(
          "hidden lg:block sticky top-0 h-screen shrink-0 transition-all duration-300 z-30",
          collapsed ? "w-20" : "w-64"
        )}
      >
        {renderContent(false)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#172A24]/50 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-68 max-w-[85vw] h-full shadow-2xl">
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
