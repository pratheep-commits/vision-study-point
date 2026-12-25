import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  FileText,
  IndianRupee,
  Trophy,
  UserCheck,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { StatCard } from "@/components/admin/StatCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useAdminData } from "@/context/AdminDataContext";
import { useActiveStudent } from "@/hooks/useActiveStudent";

const TODAY_ISO = "2026-12-25";

export function StudentDashboard() {
  const navigate = useNavigate();
  const { data } = useAdminData();
  const {
    student,
    course,
    batch,
    sessions,
    attendance,
    presentCount,
    lateCount,
    absentCount,
    attendancePct,
    exams,
    results,
    materials,
    feeRecord,
    feeSummary,
    notifications,
  } = useActiveStudent();

  const todaySessions = useMemo(
    () =>
      sessions
        .filter((s) => s.date === TODAY_ISO)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [sessions]
  );

  const upcomingExams = useMemo(
    () => exams.filter((e) => e.status === "Scheduled"),
    [exams]
  );

  const overallAvgPct = useMemo(() => {
    if (results.length === 0) return 0;
    const sum = results.reduce(
      (acc, r) => acc + (r.marksObtained / r.maxMarks) * 100,
      0
    );
    return Math.round(sum / results.length);
  }, [results]);

  const progressChartData = useMemo(() => {
    if (results.length === 0) {
      return [{ label: "No Exams", score: 0 }];
    }
    return results.map((r) => ({
      label: r.subject,
      score: Math.round((r.marksObtained / r.maxMarks) * 100),
    }));
  }, [results]);

  if (!student) return null;

  return (
    <div className="space-y-6">
      {/* Greeting + Quick Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <Badge tone="forest">
            {batch?.name ?? "Batch"} • {student.grade}
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#073F32] mt-2">
            Good morning, {student.name}!
          </h1>
          <p className="text-xs sm:text-sm text-[#4B5E58] mt-0.5">
            Track your classes, attendance, mock test scores, and study
            resources in one place.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="coral"
            size="sm"
            onClick={() => navigate("/student/timetable")}
          >
            <Calendar className="h-4 w-4" />
            Timetable
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate("/student/materials")}
          >
            <FileText className="h-4 w-4" />
            Study Materials
          </Button>
          <Button
            variant="cream"
            size="sm"
            onClick={() => navigate("/student/examinations")}
          >
            <Award className="h-4 w-4" />
            Results
          </Button>
          <Button
            variant="cream"
            size="sm"
            onClick={() => navigate("/student/fees")}
          >
            <CreditCard className="h-4 w-4" />
            Fees
          </Button>
        </div>
      </div>

      {/* 4 Summary KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Enrolled Course"
          value={course?.code ?? "VSP"}
          supporting={course?.name ?? "Active Track"}
          icon={BookOpen}
          accent="forest"
          onClick={() => navigate("/student/courses")}
        />
        <StatCard
          label="Attendance Rate"
          value={`${attendancePct}%`}
          supporting={`${attendance.length} recorded sessions`}
          icon={UserCheck}
          accent="gold"
          onClick={() => navigate("/student/attendance")}
        />
        <StatCard
          label="Upcoming Exams"
          value={String(upcomingExams.length)}
          supporting="Scheduled assessments"
          icon={ClipboardCheck}
          accent="cream"
          onClick={() => navigate("/student/examinations")}
        />
        <StatCard
          label="Pending Fee Balance"
          value={`₹${feeSummary.balance.toLocaleString("en-IN")}`}
          supporting={`Status: ${feeSummary.status}`}
          icon={IndianRupee}
          accent="coral"
          onClick={() => navigate("/student/fees")}
        />
      </div>

      {/* Academic Progress & Today's Timetable */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-[#073F32]">
                Academic Progress
              </h2>
              <p className="text-xs text-[#4B5E58]">
                Overall average:{" "}
                <strong className="text-[#073F32]">{overallAvgPct}%</strong>{" "}
                across {results.length} published assessments
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate("/student/examinations")}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#FF7058] hover:underline cursor-pointer"
            >
              View Results <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="h-56 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={progressChartData}
                margin={{ top: 10, right: 10, left: -18, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="studentProgGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#073F32" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#073F32" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="4 4"
                  vertical={false}
                  stroke="#073F32"
                  strokeOpacity={0.08}
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#4B5E58", fontSize: 11, fontWeight: 600 }}
                />
                <YAxis
                  domain={[0, 100]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#4B5E58", fontSize: 11 }}
                />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="score"
                  name="Score %"
                  stroke="#073F32"
                  strokeWidth={3}
                  fill="url(#studentProgGrad)"
                  activeDot={{ r: 5, fill: "#FF7058", stroke: "#fff", strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-5 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-[#073F32]">
                Today&apos;s Timetable
              </h2>
              <p className="text-xs text-[#4B5E58]">{TODAY_ISO}</p>
            </div>
            <button
              type="button"
              onClick={() => navigate("/student/timetable")}
              className="text-xs font-bold text-[#FF7058] hover:underline cursor-pointer"
            >
              Full Schedule
            </button>
          </div>

          {todaySessions.length === 0 ? (
            <p className="text-xs text-[#4B5E58] py-8 text-center">
              No classes scheduled for today.
            </p>
          ) : (
            <div className="space-y-2.5">
              {todaySessions.map((ses) => {
                const teacher = data.staff.find((t) => t.id === ses.teacherId);
                return (
                  <div
                    key={ses.id}
                    className="rounded-2xl bg-[#FCF9F4] p-3.5 border border-[#073F32]/8 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#073F32]">
                        {ses.title}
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
                    <p className="text-[11px] text-[#4B5E58]">
                      {ses.subject} • {teacher?.name} • {ses.classroom}
                    </p>
                    <p className="text-[11px] font-semibold text-[#172A24]">
                      {ses.startTime} – {ses.endTime}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      {/* Lower Grid: Attendance, Fee Overview, Materials, Notifications */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Attendance + Recent Results */}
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
                {presentCount}
              </p>
              <p className="text-[11px] text-[#4B5E58]">Present</p>
            </div>
            <div className="rounded-2xl bg-white p-3">
              <p className="text-lg font-extrabold text-[#9B690C]">
                {lateCount}
              </p>
              <p className="text-[11px] text-[#4B5E58]">Late</p>
            </div>
            <div className="rounded-2xl bg-white p-3">
              <p className="text-lg font-extrabold text-[#FF7058]">
                {absentCount}
              </p>
              <p className="text-[11px] text-[#4B5E58]">Absent</p>
            </div>
          </div>

          <div className="pt-2 border-t border-[#073F32]/10 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-[#073F32]">
              <span className="inline-flex items-center gap-1">
                <Trophy className="h-3.5 w-3.5 text-[#E8B75B]" />
                Recent Results
              </span>
              <button
                type="button"
                onClick={() => navigate("/student/examinations")}
                className="text-[#FF7058] hover:underline cursor-pointer"
              >
                All
              </button>
            </div>
            {results.slice(0, 2).map((r) => (
              <div
                key={r.id}
                className="flex justify-between rounded-xl bg-white px-3 py-2 text-xs"
              >
                <span className="font-semibold text-[#172A24]">
                  {r.subject}
                </span>
                <span className="font-extrabold text-[#073F32]">
                  {r.marksObtained}/{r.maxMarks} ({r.grade})
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* Study Materials */}
        <Card className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#073F32]">
              Published Materials
            </h2>
            <button
              type="button"
              onClick={() => navigate("/student/materials")}
              className="text-xs font-bold text-[#FF7058] hover:underline cursor-pointer"
            >
              Library
            </button>
          </div>
          {materials.length === 0 ? (
            <p className="text-xs text-[#4B5E58]">
              No published materials for your batch yet.
            </p>
          ) : (
            materials.slice(0, 3).map((m) => (
              <div
                key={m.id}
                className="rounded-2xl bg-[#FCF9F4] p-3 border border-[#073F32]/8 space-y-1"
              >
                <div className="flex items-center justify-between">
                  <Badge tone="forest">{m.materialType}</Badge>
                  <span className="text-[11px] text-[#4B5E58]">
                    {m.uploadedDate}
                  </span>
                </div>
                <p className="text-xs font-bold text-[#073F32]">{m.title}</p>
              </div>
            ))
          )}
        </Card>

        {/* Fee Overview + Notifications */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#073F32]">
              Fee Overview
            </h2>
            <Badge
              tone={
                feeSummary.status === "Paid"
                  ? "forest"
                  : feeSummary.status === "Partial"
                  ? "gold"
                  : "coral"
              }
            >
              {feeSummary.status}
            </Badge>
          </div>

          <div className="rounded-2xl bg-[#FCF9F4] p-3.5 text-xs space-y-1.5 border border-[#073F32]/8">
            <div className="flex justify-between">
              <span className="text-[#4B5E58]">Net Course Fee</span>
              <span className="font-bold">
                ₹{feeSummary.netFee.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#4B5E58]">Amount Paid</span>
              <span className="font-bold text-[#073F32]">
                ₹{(feeRecord?.amountPaid ?? 0).toLocaleString("en-IN")}
              </span>
            </div>
            <div className="flex justify-between pt-1 border-t border-[#073F32]/10">
              <span className="font-bold text-[#172A24]">Remaining</span>
              <span className="font-extrabold text-[#FF7058]">
                ₹{feeSummary.balance.toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-[#073F32]">
              <span className="inline-flex items-center gap-1">
                <Bell className="h-3.5 w-3.5 text-[#FF7058]" />
                Latest Alerts
              </span>
              <button
                type="button"
                onClick={() => navigate("/student/notifications")}
                className="text-[#FF7058] hover:underline cursor-pointer"
              >
                All
              </button>
            </div>
            {notifications.slice(0, 2).map((n) => (
              <div
                key={n.id}
                className="rounded-xl bg-[#F7F1E6]/70 px-3 py-2 text-xs"
              >
                <p className="font-bold text-[#073F32]">{n.title}</p>
                <p className="text-[#4B5E58] truncate">{n.message}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
