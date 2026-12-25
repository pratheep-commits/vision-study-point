import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  UserCheck,
  UserX,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { StatCard } from "@/components/admin/StatCard";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { useAdminData } from "@/context/AdminDataContext";
import { useActiveStudent } from "@/hooks/useActiveStudent";
import type { AttendanceStatus } from "@/types/admin";

const ATTENDANCE_THRESHOLD = 75;

export function StudentAttendance() {
  const { data } = useAdminData();
  const {
    student,
    attendance,
    presentCount,
    lateCount,
    absentCount,
    attendancePct,
  } = useActiveStudent();

  const [statusFilter, setStatusFilter] = useState<"All" | AttendanceStatus>(
    "All"
  );

  const enrichedHistory = useMemo(() => {
    return attendance
      .filter((a) => statusFilter === "All" || a.status === statusFilter)
      .map((a) => {
        const ses = data.sessions.find((s) => s.id === a.sessionId);
        const teacher = data.staff.find((t) => t.id === ses?.teacherId);
        return {
          ...a,
          sessionTitle: ses?.title ?? "Batch Session",
          subject: ses?.subject ?? "Core",
          teacherName: teacher?.name ?? "Faculty",
        };
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [attendance, statusFilter, data.sessions, data.staff]);

  const chartData = useMemo(
    () => [
      { label: "Present", count: presentCount },
      { label: "Late", count: lateCount },
      { label: "Absent", count: absentCount },
    ],
    [presentCount, lateCount, absentCount]
  );

  if (!student) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#073F32]">
          My Attendance
        </h1>
        <p className="text-xs sm:text-sm text-[#4B5E58]">
          Read-only attendance record (institutional minimum threshold:{" "}
          {ATTENDANCE_THRESHOLD}%)
        </p>
      </div>

      {attendancePct < ATTENDANCE_THRESHOLD && (
        <div className="flex items-start gap-3 rounded-2xl bg-[#FF7058]/14 border border-[#FF7058]/35 p-4 text-xs font-semibold text-[#D94F38]">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <div>
            <p className="font-extrabold">Attendance Below {ATTENDANCE_THRESHOLD}%</p>
            <p className="mt-0.5">
              Your current attendance is {attendancePct}%. Please attend
              upcoming sessions regularly or speak with your batch mentor.
            </p>
          </div>
        </div>
      )}

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Overall Attendance"
          value={`${attendancePct}%`}
          supporting={`${attendance.length} total sessions`}
          icon={CheckCircle2}
          accent="forest"
        />
        <StatCard
          label="Present"
          value={String(presentCount)}
          supporting="On-time sessions"
          icon={UserCheck}
          accent="gold"
        />
        <StatCard
          label="Late Arrivals"
          value={String(lateCount)}
          supporting="Tardy check-ins"
          icon={Clock}
          accent="cream"
        />
        <StatCard
          label="Absent"
          value={String(absentCount)}
          supporting="Missed classes"
          icon={UserX}
          accent="coral"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5 p-5 space-y-4">
          <h2 className="text-base font-extrabold text-[#073F32]">
            Attendance Breakdown
          </h2>
          <div className="h-56 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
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
                  tick={{ fill: "#4B5E58", fontSize: 12, fontWeight: 600 }}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#4B5E58", fontSize: 11 }}
                />
                <Tooltip />
                <Bar
                  dataKey="count"
                  name="Sessions"
                  fill="#073F32"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={42}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-7 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-[#073F32]">
              Attendance History
            </h2>
            <div className="flex gap-1.5">
              {(["All", "Present", "Late", "Absent"] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-full px-3 py-1 text-xs font-bold cursor-pointer ${
                    statusFilter === st
                      ? "bg-[#073F32] text-white"
                      : "bg-[#FCF9F4] text-[#4B5E58]"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {enrichedHistory.length === 0 ? (
            <p className="py-8 text-center text-xs text-[#4B5E58]">
              No attendance records match this filter.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#073F32]/10 text-[11px] uppercase tracking-wider text-[#4B5E58]">
                    <th className="pb-2.5 pr-4">Date</th>
                    <th className="pb-2.5 pr-4">Subject & Session</th>
                    <th className="pb-2.5 pr-4">Faculty</th>
                    <th className="pb-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#073F32]/8">
                  {enrichedHistory.map((row) => (
                    <tr key={row.id}>
                      <td className="py-3 pr-4 font-semibold text-[#172A24]">
                        {row.date}
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-bold text-[#073F32]">
                          {row.sessionTitle}
                        </p>
                        <p className="text-[11px] text-[#4B5E58]">
                          {row.subject}
                        </p>
                      </td>
                      <td className="py-3 pr-4 text-xs text-[#4B5E58]">
                        {row.teacherName}
                      </td>
                      <td className="py-3">
                        <Badge
                          tone={
                            row.status === "Present"
                              ? "forest"
                              : row.status === "Late"
                              ? "gold"
                              : "coral"
                          }
                        >
                          {row.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
