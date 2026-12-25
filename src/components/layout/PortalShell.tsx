import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Bell,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useDemoAuth } from "@/context/DemoAuthContext";
import { DEMO_PORTALS, type PortalRole } from "@/data/demoData";
import { cn } from "@/lib/utils";

const ROLE_NAV_ITEMS: Record<PortalRole, { label: string; icon: typeof LayoutDashboard }[]> = {
  admin: [
    { label: "Dashboard", icon: LayoutDashboard },
    { label: "Students", icon: GraduationCap },
    { label: "Staff", icon: Users },
    { label: "Courses & Batches", icon: BookOpen },
    { label: "Timetable", icon: Calendar },
    { label: "Fee Management", icon: CreditCard },
    { label: "Examinations", icon: ClipboardCheck },
  ],
  staff: [
    { label: "Dashboard", icon: LayoutDashboard },
    { label: "My Batches", icon: Users },
    { label: "My Sessions", icon: Calendar },
    { label: "Study Materials", icon: FileText },
    { label: "Examinations", icon: ClipboardCheck },
  ],
  student: [
    { label: "Dashboard", icon: LayoutDashboard },
    { label: "My Sessions", icon: Calendar },
    { label: "Study Materials", icon: BookOpen },
    { label: "Mock Tests", icon: ClipboardCheck },
    { label: "Results", icon: Sparkles },
    { label: "Fee Portal", icon: CreditCard },
  ],
};

interface PortalShellProps {
  role: PortalRole;
}

/**
 * Phase 1 basic role-based demo navigation shell.
 * Full interactive dashboards are intentionally deferred to Phase 2.
 */
export function PortalShell({ role }: PortalShellProps) {
  const navigate = useNavigate();
  const { currentUser, loginAsRole, logout } = useDemoAuth();
  const [activeNav, setActiveNav] = useState("Dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const user = currentUser?.role === role ? currentUser : DEMO_PORTALS[role];
  const navItems = ROLE_NAV_ITEMS[role];

  const handleRoleSwitch = (nextRole: PortalRole) => {
    loginAsRole(nextRole);
    setActiveNav("Dashboard");
    navigate(DEMO_PORTALS[nextRole].route);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-[#F7F1E6] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-72 flex-col bg-[#073F32] text-white p-5 justify-between shrink-0">
        <div className="space-y-8">
          <div className="px-2 pt-1">
            <BrandLogo variant="light" size="sm" />
          </div>

          <nav className="space-y-1.5" aria-label={`${user.portalLabel} Navigation`}>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.label;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setActiveNav(item.label)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition-all cursor-pointer",
                    isActive
                      ? "bg-[#FF7058] text-white shadow-md shadow-[#FF7058]/25"
                      : "text-[#F7F1E6]/75 hover:bg-white/8 hover:text-white"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 border-t border-white/12 pt-4">
          <div className="flex items-center gap-3 rounded-2xl bg-white/8 p-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E8B75B] text-[#073F32] font-bold text-sm">
              {user.initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{user.name}</p>
              <p className="truncate text-xs text-[#F7F1E6]/70">{user.portalLabel}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold text-[#F7F1E6]/80 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Sign Out to Login
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#172A24]/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex w-72 flex-col bg-[#073F32] text-white p-5 justify-between">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <BrandLogo variant="light" size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-xl bg-white/10 text-white cursor-pointer"
                  aria-label="Close portal menu"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <nav className="space-y-1.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeNav === item.label;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        setActiveNav(item.label);
                        setMobileMenuOpen(false);
                      }}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold cursor-pointer",
                        isActive ? "bg-[#FF7058] text-white" : "text-[#F7F1E6]/80"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </button>
                  );
                })}
              </nav>
            </div>
            <Button variant="coral" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-20 border-b border-[#073F32]/10 bg-white/75 backdrop-blur-md px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-[#F7F1E6] text-[#073F32] cursor-pointer"
              aria-label="Open portal menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 rounded-full bg-[#F7F1E6] px-4 py-2 text-sm text-[#4B5E58] border border-[#073F32]/8 w-64">
              <Search className="h-4 w-4" />
              <span>Quick search (Phase 2)...</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="cream"
              size="sm"
              onClick={() => navigate("/")}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Public Site
            </Button>
            <button
              type="button"
              onClick={() => setActiveNav("Dashboard")}
              className="relative p-2.5 rounded-full bg-[#F7F1E6] text-[#073F32] hover:bg-[#EDE3D2] transition-colors cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[#FF7058]" />
            </button>
          </div>
        </header>

        {/* Body */}
        <main className="flex-1 p-5 sm:p-8 max-w-6xl w-full mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <Badge tone={role === "admin" ? "gold" : role === "staff" ? "coral" : "forest"}>
                {user.portalLabel} • Phase 1 Navigation Shell
              </Badge>
              <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#073F32]">
                Welcome, {user.name}
              </h1>
              <p className="text-sm text-[#4B5E58] mt-1">
                {user.title} — Viewing <span className="font-semibold text-[#172A24]">{activeNav}</span>
              </p>
            </div>

            {/* Quick Role Switcher for Client Presentation */}
            <div className="flex flex-wrap items-center gap-2 bg-white p-1.5 rounded-full border border-[#073F32]/10 shadow-xs">
              {(["admin", "staff", "student"] as PortalRole[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => handleRoleSwitch(r)}
                  className={cn(
                    "px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize transition-all cursor-pointer",
                    role === r
                      ? "bg-[#073F32] text-white"
                      : "text-[#4B5E58] hover:text-[#073F32]"
                  )}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <Card className="p-6 sm:p-8 space-y-6">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#073F32]/10 text-[#073F32]">
                <CheckCircle2 className="h-6 w-6 text-[#FF7058]" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-lg font-bold text-[#073F32]">
                  Role-Based Demo Routing Active: {user.portalLabel}
                </h2>
                <p className="text-sm text-[#4B5E58] leading-relaxed max-w-2xl">
                  You have successfully signed in to the{" "}
                  <strong className="text-[#172A24]">{user.portalLabel}</strong> as{" "}
                  <strong className="text-[#172A24]">{user.email}</strong>. This Phase 1
                  milestone establishes the shared brand identity, navigation shell, and
                  role-based routing. The full interactive analytics, batch management,
                  mock test, and fee modules will be built in Phase 2.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 pt-2">
              {navItems.slice(0, 3).map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setActiveNav(item.label)}
                    className={cn(
                      "rounded-2xl border p-4 text-left transition-all cursor-pointer",
                      activeNav === item.label
                        ? "border-[#FF7058] bg-[#FF7058]/5"
                        : "border-[#073F32]/10 bg-[#F7F1E6]/50 hover:bg-[#F7F1E6]"
                    )}
                  >
                    <Icon className="h-5 w-5 text-[#073F32] mb-2" />
                    <p className="text-sm font-bold text-[#073F32]">{item.label}</p>
                    <p className="text-xs text-[#4B5E58] mt-1">
                      Scheduled for Phase 2 module build
                    </p>
                  </button>
                );
              })}
            </div>
          </Card>
        </main>
      </div>
    </div>
  );
}
