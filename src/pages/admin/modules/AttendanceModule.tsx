import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Download,
  Search,
  UserCheck,
  UserX,
} from "lucide-react";
import { StatCard } from "@/components/admin/StatCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useAdminData } from "@/context/AdminDataContext";
import { exportToCsv } from "@/lib/adminUtils";
import type { AttendanceStatus } from "@/types/admin";

export function AttendanceModule() {
  const { data, saveBatchAttendance } = useAdminData();

  const [tab, setTab] = useState<"mark" | "report">("mark");
  const [selectedDate, setSelectedDate] = useState("2026-12-25");
  const [selectedBatchId, setSelectedBatchId] = useState(
    data.batches[0]?.id ?? ""
  );
  const [search, setSearch] = useState("");
  const [draftStatuses, setDraftStatuses] = useState<
    Record<string, AttendanceStatus>
  >({});

  const batchSessions = useMemo(
    () =>
      data.sessions.filter(
        (s) => s.batchId === selectedBatchId && s.date === selectedDate
      ),
    [data.sessions, selectedBatchId, selectedDate]
  );
  const activeSessionId = batchSessions[0]?.id ?? `manual-${selectedBatchId}`;

  const enrolledStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.students.filter(
      (s) =>
        s.batchId === selectedBatchId &&
        s.status === "Active" &&
        (!q ||
          s.name.toLowerCase().includes(q) ||
          s.id.toLowerCase().includes(q))
    );
  }, [data.students, selectedBatchId, search]);

  const getStudentStatus = (studentId: string): AttendanceStatus => {
    if (draftStatuses[studentId]) return draftStatuses[studentId];
    const existing = data.attendance.find(
      (a) =>
        a.studentId === studentId &&
        a.batchId === selectedBatchId &&
        a.date === selectedDate &&
        a.sessionId === activeSessionId
    );
    return existing?.status ?? "Present";
  };

  const stats = useMemo(() => {
    const total = data.attendance.length;
    const present = data.attendance.filter((a) => a.status === "Present").length;
    const absent = data.attendance.filter((a) => a.status === "Absent").length;
    const late = data.attendance.filter((a) => a.status === "Late").length;
    const pct = total > 0 ? Math.round(((present + late) / total) * 100) : 100;
    return { pct, present, absent, late };
  }, [data.attendance]);

  const handleBulkPresent = () => {
    const next: Record<string, AttendanceStatus> = { ...draftStatuses };
    enrolledStudents.forEach((st) => {
      next[st.id] = "Present";
    });
    setDraftStatuses(next);
  };

  const handleSave = () => {
    const entries = enrolledStudents.map((st) => ({
      studentId: st.id,
      status: getStudentStatus(st.id),
    }));
    saveBatchAttendance(selectedDate, selectedBatchId, activeSessionId, entries);
    setDraftStatuses({});
  };

  const handleExport = () => {
    const rows = data.students.map((st) => {
      const recs = data.attendance.filter((a) => a.studentId === st.id);
      const p = recs.filter((r) => r.status === "Present").length;
      const l = recs.filter((r) => r.status === "Late").length;
      const a = recs.filter((r) => r.status === "Absent").length;
      const pct = recs.length > 0 ? Math.round(((p + l) / recs.length) * 100) : 100;
      return {
        StudentID: st.id,
        Name: st.name,
        Batch: data.batches.find((b) => b.id === st.batchId)?.name ?? "",
        Present: p,
        Late: l,
        Absent: a,
        AttendancePct: `${pct}%`,
      };
    });
    exportToCsv("vision-study-point-attendance.csv", rows);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#073F32]">
            Attendance Management
          </h1>
          <p className="text-xs sm:text-sm text-[#4B5E58]">
            Mark daily batch attendance and track student-wise consistency
          </p>
        </div>
        <Button variant="cream" size="sm" onClick={handleExport}>
          <Download className="h-4 w-4" />
          Export Report CSV
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Overall Attendance"
          value={`${stats.pct}%`}
          supporting="Across recorded sessions"
          icon={CheckCircle2}
          accent="forest"
        />
        <StatCard
          label="Present Records"
          value={String(stats.present)}
          supporting="On-time check-ins"
          icon={UserCheck}
          accent="gold"
        />
        <StatCard
          label="Absent Records"
          value={String(stats.absent)}
          supporting="Requires parent follow-up"
          icon={UserX}
          accent="coral"
        />
        <StatCard
          label="Late Arrivals"
          value={String(stats.late)}
          supporting="Marked tardy"
          icon={Clock}
          accent="cream"
        />
      </div>

      {/* Mode Switch */}
      <div className="inline-flex rounded-full bg-white p-1 border border-[#073F32]/10">
        <button
          type="button"
          onClick={() => setTab("mark")}
          className={`rounded-full px-4 py-1.5 text-xs font-bold cursor-pointer ${
            tab === "mark" ? "bg-[#073F32] text-white" : "text-[#4B5E58]"
          }`}
        >
          Mark Attendance
        </button>
        <button
          type="button"
          onClick={() => setTab("report")}
          className={`rounded-full px-4 py-1.5 text-xs font-bold cursor-pointer ${
            tab === "report" ? "bg-[#073F32] text-white" : "text-[#4B5E58]"
          }`}
        >
          Student-Wise Summary
        </button>
      </div>

      {tab === "mark" ? (
        <Card className="p-5 space-y-5">
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                setDraftStatuses({});
              }}
              className="h-10 rounded-xl bg-[#FCF9F4] border border-[#073F32]/12 px-3 text-xs font-bold text-[#073F32]"
            />
            <select
              value={selectedBatchId}
              onChange={(e) => {
                setSelectedBatchId(e.target.value);
                setDraftStatuses({});
              }}
              className="h-10 rounded-xl bg-[#FCF9F4] border border-[#073F32]/12 px-3 text-xs font-semibold"
            >
              {data.batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4B5E58]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter student..."
                className="h-10 w-full rounded-xl bg-[#FCF9F4] border border-[#073F32]/12 pl-9 pr-3 text-xs"
              />
            </div>
            <div className="flex items-center gap-2 justify-end">
              <Button variant="cream" size="sm" onClick={handleBulkPresent}>
                Mark All Present
              </Button>
              <Button
                variant="coral"
                size="sm"
                disabled={enrolledStudents.length === 0}
                onClick={handleSave}
              >
                Save Attendance
              </Button>
            </div>
          </div>

          {enrolledStudents.length === 0 ? (
            <p className="py-8 text-center text-xs text-[#4B5E58]">
              No active students enrolled in this batch.
            </p>
          ) : (
            <div className="space-y-2.5">
              {enrolledStudents.map((st) => {
                const currentStatus = getStudentStatus(st.id);
                return (
                  <div
                    key={st.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-[#FCF9F4] p-3.5 border border-[#073F32]/8"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white"
                        style={{ backgroundColor: st.avatarColor }}
                      >
                        {st.name
                          .split(" ")
                          .map((p) => p[0])
                          .slice(0, 2)
                          .join("")}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#073F32]">
                          {st.name}
                        </p>
                        <p className="text-[11px] text-[#4B5E58]">{st.id}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {(["Present", "Absent", "Late"] as AttendanceStatus[]).map(
                        (statusOption) => {
                          const active = currentStatus === statusOption;
                          const style =
                            statusOption === "Present"
                              ? active
                                ? "bg-[#073F32] text-white"
                                : "bg-white text-[#4B5E58]"
                              : statusOption === "Absent"
                              ? active
                                ? "bg-[#FF7058] text-white"
                                : "bg-white text-[#4B5E58]"
                              : active
                              ? "bg-[#E8B75B] text-[#073F32]"
                              : "bg-white text-[#4B5E58]";

                          return (
                            <button
                              key={statusOption}
                              type="button"
                              onClick={() =>
                                setDraftStatuses((prev) => ({
                                  ...prev,
                                  [st.id]: statusOption,
                                }))
                              }
                              className={`rounded-full px-3.5 py-1.5 text-xs font-bold border border-[#073F32]/10 cursor-pointer transition-colors ${style}`}
                            >
                              {statusOption}
                            </button>
                          );
                        }
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      ) : (
        <Card className="p-5 overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#073F32]/10 text-[11px] uppercase tracking-wider text-[#4B5E58]">
                <th className="pb-3 pr-4">Student</th>
                <th className="pb-3 pr-4">Batch</th>
                <th className="pb-3 pr-4">Present</th>
                <th className="pb-3 pr-4">Late</th>
                <th className="pb-3 pr-4">Absent</th>
                <th className="pb-3">Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#073F32]/8">
              {data.students.map((st) => {
                const batch = data.batches.find((b) => b.id === st.batchId);
                const recs = data.attendance.filter((a) => a.studentId === st.id);
                const p = recs.filter((r) => r.status === "Present").length;
                const l = recs.filter((r) => r.status === "Late").length;
                const a = recs.filter((r) => r.status === "Absent").length;
                const pct =
                  recs.length > 0 ? Math.round(((p + l) / recs.length) * 100) : 100;

                return (
                  <tr key={st.id}>
                    <td className="py-3 pr-4 font-bold text-[#073F32]">
                      {st.name}
                    </td>
                    <td className="py-3 pr-4 text-xs text-[#4B5E58]">
                      {batch?.name}
                    </td>
                    <td className="py-3 pr-4 font-semibold text-[#073F32]">{p}</td>
                    <td className="py-3 pr-4 font-semibold text-[#9B690C]">{l}</td>
                    <td className="py-3 pr-4 font-semibold text-[#FF7058]">{a}</td>
                    <td className="py-3">
                      <Badge tone={pct >= 75 ? "forest" : "coral"}>
                        {pct}%
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
