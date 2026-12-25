import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { ToastStack } from "@/components/admin/shared/ToastStack";
import { useDemoAuth } from "@/context/DemoAuthContext";
import { useActiveStudent } from "@/hooks/useActiveStudent";
import { StudentHeader } from "./StudentHeader";
import { StudentSidebar } from "./StudentSidebar";

export function StudentLayout() {
  const navigate = useNavigate();
  const { logout } = useDemoAuth();
  const { student, notifications } = useActiveStudent();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!student) return null;

  const unreadCount = notifications.filter((n) => n.unread).length;

  const handleSignOut = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-[#F7F1E6] flex">
      <StudentSidebar
        student={student}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        unreadCount={unreadCount}
        onSignOut={handleSignOut}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <StudentHeader
          student={student}
          notifications={notifications}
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
