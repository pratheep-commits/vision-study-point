import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ClipboardCheck,
  GraduationCap,
  IndianRupee,
  Search,
  Users,
} from "lucide-react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import {
  AdminSidebar,
  ADMIN_NAV_ITEMS,
  type AdminSectionId,
} from "@/components/admin/AdminSidebar";
import { EnrollmentChart } from "@/components/admin/EnrollmentChart";
import { FeeCollectionChart } from "@/components/admin/FeeCollectionChart";
import { PendingFees } from "@/components/admin/PendingFees";
import { RecentActivities } from "@/components/admin/RecentActivities";
import { StatCard } from "@/components/admin/StatCard";
import { TodaySessions } from "@/components/admin/TodaySessions";
import { UpcomingExams } from "@/components/admin/UpcomingExams";
import { WelcomeSection } from "@/components/admin/WelcomeSection";
import { ToastStack } from "@/components/admin/shared/ToastStack";
import { useAdminData } from "@/context/AdminDataContext";
import { useDemoAuth } from "@/context/DemoAuthContext";
import { DEMO_PORTALS, type PortalRole } from "@/data/demoData";
import { getFeeSummary } from "@/lib/adminUtils";
import { AttendanceModule } from "@/pages/admin/modules/AttendanceModule";
import { CoursesBatchesModule } from "@/pages/admin/modules/CoursesBatchesModule";
import { ExaminationsModule } from "@/pages/admin/modules/ExaminationsModule";
import { FeesModule } from "@/pages/admin/modules/FeesModule";
import { NotificationsModule } from "@/pages/admin/modules/NotificationsModule";
import { ResultsAnalyticsModule } from "@/pages/admin/modules/ResultsAnalyticsModule";
import { SettingsModule } from "@/pages/admin/modules/SettingsModule";
import { StaffModule } from "@/pages/admin/modules/StaffModule";
import { StudentsModule } from "@/pages/admin/modules/StudentsModule";
import { StudyMaterialsModule } from "@/pages/admin/modules/StudyMaterialsModule";
import { TimetableModule } from "@/pages/admin/modules/TimetableModule";

const FORMATTED_DATE = "Friday, 25 Dec 2026";

export function AdminDashboard() {
  const navigate = useNavigate();
  const { currentUser, loginAsRole, logout } = useDemoAuth();
  const {
    data,
    markAllNotificationsRead,
    createAnnouncement,
    pushToast,
  } = useAdminData();

  const user =
    currentUser?.role === "admin"
      ? { ...currentUser, name: data.settings.adminName, email: data.settings.adminEmail }
      : { ...DEMO_PORTALS.admin, name: data.settings.adminName, email: data.settings.adminEmail };

  const [activeSection, setActiveSection] =
    useState<AdminSectionId>("Overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [remindedIds, setRemindedIds] = useState<string[]>([]);

  const unreadCount = data.notifications.filter((n) => n.unread).length;

  // Derived KPI metrics from shared AdminDataContext
  const kpiMetrics = useMemo(() => {
    const activeStudents = data.students.filter(
      (s) => s.status === "Active"
    ).length;
    const activeStaff = data.staff.filter((s) => s.status === "Active").length;
    const totalCollected = data.feeRecords.reduce(
      (sum, f) => sum + f.amountPaid,
      0
    );
    const scheduledExams = data.examinations.filter(
      (e) => e.status === "Scheduled"
    ).length;
    return {
      totalStudents: data.students.length,
      activeStudents,
      activeStaff,
      totalCollected,
      scheduledExams,
    };
  }, [data.students, data.staff, data.feeRecords, data.examinations]);

  // Derived overview widgets
  const todaySessions = useMemo(
    () =>
      data.sessions.slice(0, 4).map((ses) => ({
        id: ses.id,
        subject: ses.title,
        teacher:
          data.staff.find((t) => t.id === ses.teacherId)?.name ?? "Faculty",
        batch:
          data.batches.find((b) => b.id === ses.batchId)?.name ?? "Batch",
        time: `${ses.startTime} – ${ses.endTime}`,
        room: ses.classroom,
        status:
          ses.status === "Scheduled"
            ? ("Upcoming" as const)
            : ses.status === "Ongoing"
            ? ("Ongoing" as const)
            : ("Completed" as const),
      })),
    [data.sessions, data.staff, data.batches]
  );

  const upcomingExams = useMemo(
    () =>
      data.examinations.slice(0, 4).map((ex) => ({
        id: ex.id,
        name: ex.name,
        date: ex.examDate,
        subject: ex.subject,
        batch: data.batches.find((b) => b.id === ex.batchId)?.name ?? "Batch",
        maxMarks: ex.totalMarks,
      })),
    [data.examinations, data.batches]
  );

  const pendingFeeItems = useMemo(
    () =>
      data.feeRecords
        .map((rec) => {
          const st = data.students.find((s) => s.id === rec.studentId);
          const batch = data.batches.find((b) => b.id === st?.batchId);
          const { balance } = getFeeSummary(rec);
          return {
            id: rec.studentId,
            studentName: st?.name ?? rec.studentId,
            batch: batch?.name ?? "Batch",
            amount: balance,
            dueDate: rec.dueDate,
            reminded: remindedIds.includes(rec.studentId),
          };
        })
        .filter((x) => x.amount > 0)
        .slice(0, 3),
    [data.feeRecords, data.students, data.batches, remindedIds]
  );

  // Header global search index
  const searchableItems = useMemo(
    () => [
      ...ADMIN_NAV_ITEMS.map((n) => ({
        label: n.id,
        category: "Module",
        targetSection: n.id,
      })),
      ...data.students.map((s) => ({
        label: `${s.name} (${s.id})`,
        category: "Student",
        targetSection: "Students" as AdminSectionId,
      })),
      ...data.staff.map((st) => ({
        label: `${st.name} — ${st.department}`,
        category: "Staff",
        targetSection: "Staff" as AdminSectionId,
      })),
      ...data.examinations.map((ex) => ({
        label: ex.name,
        category: "Exam",
        targetSection: "Examinations" as AdminSectionId,
      })),
    ],
    [data.students, data.staff, data.examinations]
  );

  const handleRemindFee = (studentId: string) => {
    const st = data.students.find((s) => s.id === studentId);
    setRemindedIds((prev) => [...prev, studentId]);
    if (st) {
      createAnnouncement({
        title: "Pending Fee Reminder",
        message: `Fee reminder sent to ${st.name} (${st.guardianPhone}).`,
        category: "Pending Fee Reminder",
        audience: "Specific Batch",
        batchId: st.batchId,
      });
    } else {
      pushToast("Fee reminder sent");
    }
  };

  const handleSwitchRole = (role: PortalRole) => {
    loginAsRole(role);
    navigate(DEMO_PORTALS[role].route);
  };

  const handleSignOut = () => {
    logout();
    navigate("/login");
  };

  const renderContent = () => {
    switch (activeSection) {
      case "Overview":
        return (
          <div className="space-y-6">
            <WelcomeSection
              formattedDate={FORMATTED_DATE}
              onQuickNavigate={setActiveSection}
              onOpenQuickAddStudent={() => setActiveSection("Students")}
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Total Students"
                value={kpiMetrics.totalStudents.toLocaleString("en-IN")}
                supporting={`${kpiMetrics.activeStudents} active learners`}
                icon={GraduationCap}
                accent="forest"
                onClick={() => setActiveSection("Students")}
              />
              <StatCard
                label="Active Faculty"
                value={String(kpiMetrics.activeStaff)}
                supporting="All departments"
                icon={Users}
                accent="coral"
                onClick={() => setActiveSection("Staff")}
              />
              <StatCard
                label="Fee Collection"
                value={`₹${kpiMetrics.totalCollected.toLocaleString("en-IN")}`}
                supporting="Recorded total"
                icon={IndianRupee}
                accent="gold"
                onClick={() => setActiveSection("Fee Management")}
              />
              <StatCard
                label="Upcoming Examinations"
                value={String(kpiMetrics.scheduledExams)}
                supporting="Scheduled assessments"
                icon={ClipboardCheck}
                accent="cream"
                onClick={() => setActiveSection("Examinations")}
              />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <EnrollmentChart />
              <FeeCollectionChart />
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7 space-y-6">
                <TodaySessions
                  sessions={todaySessions}
                  onViewAll={() => setActiveSection("Sessions & Timetable")}
                />
                <UpcomingExams
                  exams={upcomingExams}
                  onViewAll={() => setActiveSection("Examinations")}
                />
              </div>

              <div className="lg:col-span-5 space-y-6">
                <RecentActivities
                  activities={data.activities.slice(0, 4).map((a) => ({
                    ...a,
                    type: a.type === "general" ? "admission" : a.type,
                  }))}
                />
                <PendingFees
                  items={pendingFeeItems}
                  onRemind={handleRemindFee}
                  onViewAll={() => setActiveSection("Fee Management")}
                />
              </div>
            </div>
          </div>
        );
      case "Students":
        return <StudentsModule globalSearch={searchQuery} />;
      case "Staff":
        return <StaffModule />;
      case "Courses & Batches":
        return <CoursesBatchesModule />;
      case "Sessions & Timetable":
        return <TimetableModule />;
      case "Attendance":
        return <AttendanceModule />;
      case "Fee Management":
        return <FeesModule />;
      case "Examinations":
        return <ExaminationsModule />;
      case "Results & Analytics":
        return <ResultsAnalyticsModule />;
      case "Study Materials":
        return <StudyMaterialsModule />;
      case "Notifications":
        return <NotificationsModule />;
      case "Settings":
        return <SettingsModule />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F1E6] flex">
      <AdminSidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        user={user}
        unreadCount={unreadCount}
        onSignOut={handleSignOut}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader
          activeSection={activeSection}
          onSelectSection={setActiveSection}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          user={user}
          notifications={data.notifications}
          onMarkAllRead={markAllNotificationsRead}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchableItems={searchableItems}
          onSwitchRole={handleSwitchRole}
          onSignOut={handleSignOut}
          formattedDate={FORMATTED_DATE}
        />

        {/* Mobile Search Bar */}
        <div className="md:hidden px-4 pt-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4B5E58]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search students, staff, exams..."
              className="h-10 w-full rounded-full bg-white border border-[#073F32]/12 pl-10 pr-4 text-xs font-medium text-[#172A24] focus:outline-none focus:border-[#073F32]"
            />
          </div>
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          {renderContent()}
        </main>
      </div>

      <ToastStack />
    </div>
  );
}
