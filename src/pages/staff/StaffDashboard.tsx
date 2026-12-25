import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileUp,
  GraduationCap,
  UserCheck,
  Users,
} from "lucide-react";
import { StatCard } from "@/components/admin/StatCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useAdminData } from "@/context/AdminDataContext";
import { useActiveStaff } from "@/hooks/useActiveStaff";

const TODAY_ISO = "2026-12-25";

export function StaffDashboard() {
  const navigate = useNavigate();
  const { data } = useAdminData();
  const {
    staffMember,
    assignedBatches,
    assignedStudents,
    assignedSessions,
    assignedExams,
  } = useActiveStaff();

  const todaySessions = useMemo(
    () =>
      assignedSessions
        .filter((s) => s.date === TODAY_ISO)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [assignedSessions]
  );

  const upcomingSessions = useMemo(
    () =>
      assignedSessions
        .filter((s) => s.date >= TODAY_ISO && s.status === "Scheduled")
        .slice(0, 4),
    [assignedSessions]
  );

  const attendanceOverview = useMemo(() => {
    const batchIds = new Set(assignedBatches.map((b) => b.id));
    const recs = data.attendance.filter((a) => batchIds.has(a.batchId));
    const present = recs.filter(
      (a) => a.status === "Present" || a.status === "Late"
    ).length;
    const pct = recs.length > 0 ? Math.round((present / recs.length) * 100) : 100;
    const conducted = assignedSessions.filter(
      (s) => s.status === "Completed" || s.status === "Ongoing"
    ).length;
    const pendingAtt = todaySessions.filter(
      (ses) =>
        !data.attendance.some(
          (a) => a.sessionId === ses.id && a.date === ses.date
        )
    ).length;
    return { pct, conducted, pendingAtt };
  }, [assignedBatches, data.attendance, assignedSessions, todaySessions]);

  const pendingMarksCount = useMemo(() => {
    let missing = 0;
    assignedExams.forEach((ex) => {
      const batchStudents = assignedStudents.filter(
        (s) => s.batchId === ex.batchId && s.status === "Active"
      );
      batchStudents.forEach((st) => {
        const hasResult = data.examResults.some(
          (r) => r.examId === ex.id && r.studentId === st.id
        );
        if (!hasResult) missing += 1;
      });
    });
    return missing;
  }, [assignedExams, assignedStudents, data.examResults]);

  if (!staffMember) return null;

  return (
    <div className="space-y-6">
      {/* Greeting + Quick Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <Badge tone="forest">{staffMember.designation}</Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#073F32] mt-2">
            Good morning, {staffMember.name}!
          </h1>
          <p className="text-xs sm:text-sm text-[#4B5E58] mt-0.5">
            Here is your teaching schedule, assigned batches, and pending tasks
            for today.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="coral"
            size="sm"
            onClick={() => navigate("/staff/attendance")}
          >
            <UserCheck className="h-4 w-4" />
            Mark Attendance
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate("/staff/examinations")}
          >
            <ClipboardCheck className="h-4 w-4" />
            Enter Marks
          </Button>
          <Button
            variant="cream"
            size="sm"
            onClick={() => navigate("/staff/materials")}
          >
            <FileUp className="h-4 w-4" />
            Upload Material
          </Button>
          <Button
            variant="cream"
            size="sm"
            onClick={() => navigate("/staff/timetable")}
          >
            <Calendar className="h-4 w-4" />
            Timetable
          </Button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Assigned Batches"
          value={String(assignedBatches.length)}
          supporting={staffMember.subjects.join(", ") || "All subjects"}
          icon={Users}
          accent="forest"
          onClick={() => navigate("/staff/batches")}
        />
        <StatCard
          label="Assigned Students"
          value={String(assignedStudents.length)}
          supporting="Active across batches"
          icon={GraduationCap}
          accent="gold"
          onClick={() => navigate("/staff/batches")}
        />
        <StatCard
          label="Classes Today"
          value={String(todaySessions.length)}
          supporting="Scheduled for 25 Dec"
          icon={Clock}
          accent="cream"
          onClick={() => navigate("/staff/timetable")}
        />
        <StatCard
          label="Pending Marks Entry"
          value={String(pendingMarksCount)}
          supporting="Student exam scores due"
          icon={ClipboardCheck}
          accent="coral"
          onClick={() => navigate("/staff/examinations")}
        />
      </div>

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left 7 cols: Today's Schedule + Assigned Batches */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-[#073F32]">
                  Today&apos;s Schedule
                </h2>
                <p className="text-xs text-[#4B5E58]">
                  Sessions assigned to you for {TODAY_ISO}
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate("/staff/timetable")}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#FF7058] hover:underline cursor-pointer"
              >
                Full Timetable <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {todaySessions.length === 0 ? (
              <p className="text-xs text-[#4B5E58] py-6 text-center">
                No classes scheduled for you today.
              </p>
            ) : (
              <div className="space-y-3">
                {todaySessions.map((ses) => {
                  const batch = data.batches.find((b) => b.id === ses.batchId);
                  return (
                    <div
                      key={ses.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-[#FCF9F4] p-3.5 border border-[#073F32]/8"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#073F32]">
                          {ses.title} ({ses.subject})
                        </p>
                        <p className="text-xs text-[#4B5E58]">
                          {batch?.name} • {batch?.grade} • {ses.classroom}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-semibold text-[#172A24]">
                          {ses.startTime} – {ses.endTime}
                        </span>
                        <Badge
                          tone={
                            ses.status === "Ongoing"
                              ? "coral"
                              : ses.status === "Completed"
                              ? "forest"
                              : "gold"
                          }
                        >
                          {ses.status}
                        </Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <Card className="p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-[#073F32]">
                  My Assigned Batches
                </h2>
                <p className="text-xs text-[#4B5E58]">
                  Batches under your mentorship
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate("/staff/batches")}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#FF7058] hover:underline cursor-pointer"
              >
                View All <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {assignedBatches.map((b) => {
                const course = data.courses.find((c) => c.id === b.courseId);
                const count = assignedStudents.filter(
                  (s) => s.batchId === b.id
                ).length;
                return (
                  <div
                    key={b.id}
                    className="rounded-2xl bg-[#FCF9F4] p-4 border border-[#073F32]/8 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <Badge tone="forest">{b.room}</Badge>
                      <span className="text-xs font-bold text-[#073F32]">
                        {count} Students
                      </span>
                    </div>
                    <h3 className="text-sm font-extrabold text-[#073F32]">
                      {b.name}
                    </h3>
                    <p className="text-xs text-[#4B5E58]">{course?.name}</p>
                    <p className="text-[11px] text-[#4B5E58]">{b.schedule}</p>
                    <Button
                      variant="cream"
                      size="sm"
                      className="w-full mt-1"
                      onClick={() => navigate("/staff/batches")}
                    >
                      View Batch
                    </Button>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Right 5 cols: Attendance Overview, Exam Overview, Upcoming & Activity */}
        <div className="lg:col-span-5 space-y-6">
          <Card variant="cream" className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[#073F32]">
                Attendance Overview
              </h2>
              <CheckCircle2 className="h-5 w-5 text-[#073F32]" />
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl bg-white p-3">
                <p className="text-lg font-extrabold text-[#073F32]">
                  {attendanceOverview.pct}%
                </p>
                <p className="text-[11px] text-[#4B5E58]">Recent Rate</p>
              </div>
              <div className="rounded-2xl bg-white p-3">
                <p className="text-lg font-extrabold text-[#073F32]">
                  {attendanceOverview.conducted}
                </p>
                <p className="text-[11px] text-[#4B5E58]">Conducted</p>
              </div>
              <div className="rounded-2xl bg-white p-3">
                <p className="text-lg font-extrabold text-[#FF7058]">
                  {attendanceOverview.pendingAtt}
                </p>
                <p className="text-[11px] text-[#4B5E58]">Pending Today</p>
              </div>
            </div>
            <Button
              variant="primary"
              size="sm"
              className="w-full"
              onClick={() => navigate("/staff/attendance")}
            >
              Open Attendance Workspace
            </Button>
          </Card>

          <Card className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[#073F32]">
                Examination Overview
              </h2>
              <button
                type="button"
                onClick={() => navigate("/staff/examinations")}
                className="text-xs font-bold text-[#FF7058] hover:underline cursor-pointer"
              >
                Manage
              </button>
            </div>
            {assignedExams.length === 0 ? (
              <p className="text-xs text-[#4B5E58]">
                No examinations assigned to your subjects yet.
              </p>
            ) : (
              assignedExams.slice(0, 3).map((ex) => (
                <div
                  key={ex.id}
                  className="flex items-center justify-between rounded-xl bg-[#FCF9F4] p-3 text-xs border border-[#073F32]/8"
                >
                  <div>
                    <p className="font-bold text-[#073F32]">{ex.name}</p>
                    <p className="text-[#4B5E58]">
                      {ex.subject} • {ex.examDate}
                    </p>
                  </div>
                  <Badge tone={ex.status === "Completed" ? "forest" : "gold"}>
                    {ex.status}
                  </Badge>
                </div>
              ))
            )}
          </Card>

          <Card className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[#073F32]">
                Upcoming Sessions
              </h2>
              <BookOpen className="h-4 w-4 text-[#FF7058]" />
            </div>
            {upcomingSessions.length === 0 ? (
              <p className="text-xs text-[#4B5E58]">No upcoming sessions.</p>
            ) : (
              upcomingSessions.map((ses) => (
                <div
                  key={ses.id}
                  className="flex items-center justify-between text-xs py-2 border-b last:border-0 border-[#073F32]/8"
                >
                  <div>
                    <p className="font-bold text-[#073F32]">{ses.title}</p>
                    <p className="text-[#4B5E58]">{ses.classroom}</p>
                  </div>
                  <span className="font-semibold text-[#FF7058]">
                    {ses.date} • {ses.startTime}
                  </span>
                </div>
              ))
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
