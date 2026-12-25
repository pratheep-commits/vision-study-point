import { createContext, useContext, useState, type ReactNode } from "react";
import { DEMO_PORTALS, type DemoUser, type PortalRole } from "@/data/demoData";

interface DemoAuthContextValue {
  currentUser: DemoUser | null;
  selectedStaffId: string;
  selectedStudentId: string;
  setSelectedStaffId: (staffId: string) => void;
  setSelectedStudentId: (studentId: string) => void;
  loginAsRole: (
    role: PortalRole,
    customEmail?: string,
    identityId?: string
  ) => DemoUser;
  logout: () => void;
}

const DemoAuthContext = createContext<DemoAuthContextValue | undefined>(undefined);

export function DemoAuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<DemoUser | null>(() => {
    try {
      const saved = sessionStorage.getItem("vsp_demo_role") as PortalRole | null;
      return saved && DEMO_PORTALS[saved] ? DEMO_PORTALS[saved] : null;
    } catch {
      return null;
    }
  });

  const [selectedStaffId, setSelectedStaffIdState] = useState<string>(() => {
    try {
      return sessionStorage.getItem("vsp_demo_staff_id") || "stf-2";
    } catch {
      return "stf-2";
    }
  });

  const [selectedStudentId, setSelectedStudentIdState] = useState<string>(() => {
    try {
      return sessionStorage.getItem("vsp_demo_student_id") || "VSP-2601";
    } catch {
      return "VSP-2601";
    }
  });

  const setSelectedStaffId = (staffId: string) => {
    setSelectedStaffIdState(staffId);
    try {
      sessionStorage.setItem("vsp_demo_staff_id", staffId);
    } catch {
      // Ignore
    }
  };

  const setSelectedStudentId = (studentId: string) => {
    setSelectedStudentIdState(studentId);
    try {
      sessionStorage.setItem("vsp_demo_student_id", studentId);
    } catch {
      // Ignore
    }
  };

  const loginAsRole = (
    role: PortalRole,
    customEmail?: string,
    identityId?: string
  ) => {
    const baseUser = DEMO_PORTALS[role];
    const user: DemoUser = customEmail?.trim()
      ? { ...baseUser, email: customEmail.trim() }
      : baseUser;
    setCurrentUser(user);
    if (role === "staff" && identityId) {
      setSelectedStaffId(identityId);
    }
    if (role === "student" && identityId) {
      setSelectedStudentId(identityId);
    }
    try {
      sessionStorage.setItem("vsp_demo_role", role);
    } catch {
      // Ignore storage errors in restricted environments
    }
    return user;
  };

  const logout = () => {
    setCurrentUser(null);
    try {
      sessionStorage.removeItem("vsp_demo_role");
    } catch {
      // Ignore
    }
  };

  return (
    <DemoAuthContext.Provider
      value={{
        currentUser,
        selectedStaffId,
        selectedStudentId,
        setSelectedStaffId,
        setSelectedStudentId,
        loginAsRole,
        logout,
      }}
    >
      {children}
    </DemoAuthContext.Provider>
  );
}

export function useDemoAuth() {
  const ctx = useContext(DemoAuthContext);
  if (!ctx) {
    throw new Error("useDemoAuth must be used inside DemoAuthProvider");
  }
  return ctx;
}
