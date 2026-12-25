import type { ReactNode } from "react";
import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router-dom";
import { StaffLayout } from "@/components/staff/StaffLayout";
import { StudentLayout } from "@/components/student/StudentLayout";
import { Button } from "@/components/ui/Button";
import { AdminDataProvider } from "@/context/AdminDataContext";
import { DemoAuthProvider, useDemoAuth } from "@/context/DemoAuthContext";
import { LandingPage } from "@/pages/LandingPage";
import { LoginPage } from "@/pages/LoginPage";
import { AdminDashboard } from "@/pages/admin/AdminDashboard";
import { StaffAttendance } from "@/pages/staff/StaffAttendance";
import { StaffBatches } from "@/pages/staff/StaffBatches";
import { StaffDashboard } from "@/pages/staff/StaffDashboard";
import { StaffExaminations } from "@/pages/staff/StaffExaminations";
import { StaffNotifications } from "@/pages/staff/StaffNotifications";
import { StaffProfile } from "@/pages/staff/StaffProfile";
import { StaffStudyMaterials } from "@/pages/staff/StaffStudyMaterials";
import { StaffTimetable } from "@/pages/staff/StaffTimetable";
import { StudentAttendance } from "@/pages/student/StudentAttendance";
import { StudentCourses } from "@/pages/student/StudentCourses";
import { StudentDashboard } from "@/pages/student/StudentDashboard";
import { StudentExaminations } from "@/pages/student/StudentExaminations";
import { StudentFees } from "@/pages/student/StudentFees";
import { StudentNotifications } from "@/pages/student/StudentNotifications";
import { StudentProfile } from "@/pages/student/StudentProfile";
import { StudentStudyMaterials } from "@/pages/student/StudentStudyMaterials";
import { StudentTimetable } from "@/pages/student/StudentTimetable";

function RoleGuard({
  allowedRole,
  children,
}: {
  allowedRole: "admin" | "staff" | "student";
  children: ReactNode;
}) {
  const { currentUser } = useDemoAuth();
  if (!currentUser) {
    return <Navigate to={`/login?role=${allowedRole}`} replace />;
  }
  if (currentUser.role !== allowedRole) {
    return <Navigate to={`/${currentUser.role}`} replace />;
  }
  return <>{children}</>;
}

function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#F7F1E6] flex items-center justify-center p-6 text-center">
      <div className="max-w-md space-y-4">
        <p className="text-xs font-bold uppercase tracking-widest text-[#FF7058]">
          404 • Page Not Found
        </p>
        <h1 className="text-3xl font-extrabold text-[#073F32]">
          We couldn&apos;t find that page
        </h1>
        <p className="text-sm text-[#4B5E58]">
          Return to the Vision Study Point home page or sign in to your portal.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link to="/">
            <Button variant="cream">Home</Button>
          </Link>
          <Link to="/login">
            <Button variant="primary">Portal Login</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export function App() {
  return (
    <DemoAuthProvider>
      <AdminDataProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/admin"
              element={
                <RoleGuard allowedRole="admin">
                  <AdminDashboard />
                </RoleGuard>
              }
            />
            <Route
              path="/staff"
              element={
                <RoleGuard allowedRole="staff">
                  <StaffLayout />
                </RoleGuard>
              }
            >
              <Route index element={<StaffDashboard />} />
              <Route path="profile" element={<StaffProfile />} />
              <Route path="batches" element={<StaffBatches />} />
              <Route path="timetable" element={<StaffTimetable />} />
              <Route path="attendance" element={<StaffAttendance />} />
              <Route path="examinations" element={<StaffExaminations />} />
              <Route path="materials" element={<StaffStudyMaterials />} />
              <Route path="notifications" element={<StaffNotifications />} />
            </Route>
            <Route
              path="/student"
              element={
                <RoleGuard allowedRole="student">
                  <StudentLayout />
                </RoleGuard>
              }
            >
              <Route index element={<StudentDashboard />} />
              <Route path="profile" element={<StudentProfile />} />
              <Route path="courses" element={<StudentCourses />} />
              <Route path="timetable" element={<StudentTimetable />} />
              <Route path="attendance" element={<StudentAttendance />} />
              <Route path="examinations" element={<StudentExaminations />} />
              <Route path="materials" element={<StudentStudyMaterials />} />
              <Route path="fees" element={<StudentFees />} />
              <Route path="notifications" element={<StudentNotifications />} />
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </AdminDataProvider>
    </DemoAuthProvider>
  );
}

export default App;
