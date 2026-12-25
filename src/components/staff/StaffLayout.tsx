import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { ToastStack } from "@/components/admin/shared/ToastStack";
import { useDemoAuth } from "@/context/DemoAuthContext";
import { useActiveStaff } from "@/hooks/useActiveStaff";
import { StaffHeader } from "./StaffHeader";
import { StaffSidebar } from "./StaffSidebar";

export function StaffLayout() {
  const navigate = useNavigate();
  const { logout } = useDemoAuth();
  const { staffMember, staffNotifications } = useActiveStaff();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!staffMember) {
    return null;
  }

  const unreadCount = staffNotifications.filter((n) => n.unread).length;

  const handleSignOut = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-[#F7F1E6] flex">
      <StaffSidebar
        staff={staffMember}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        unreadCount={unreadCount}
        onSignOut={handleSignOut}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <StaffHeader
          staff={staffMember}
          notifications={staffNotifications}
          onOpenMobileMenu={() => setMobileOpen(true)}
          onSignOut={handleSignOut}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          <Outlet />
        </main>
      </div>

      <ToastStack />
    </div>
  );
}
