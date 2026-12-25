import { useMemo, useState } from "react";
import { CheckCircle2, Search } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useAdminData } from "@/context/AdminDataContext";
import { useActiveStaff } from "@/hooks/useActiveStaff";
import type { AttendanceStatus } from "@/types/admin";

export function StaffAttendance() {
  const { data, saveBatchAttendance } = useAdminData();
  const { staffMember, assignedBatches, assignedStudents } = useActiveStaff();

  const [tab, setTab] = useState<"mark" | "summary">("mark");
  const [selectedDate, setSelectedDate] = useState("2026-12-25");
  const [selectedBatchId, setSelectedBatchId] = useState(
    assignedBatches[0]?.id ?? ""
  );
  const [search, setSearch] = useState("");
  const [draftStatuses, setDraftStatuses] = useState<
    Record<string, AttendanceStatus>
  >({});

  const effectiveBatchId = assignedBatches.some((b) => b.id === selectedBatchId)
    ? selectedBatchId
    : assignedBatches[0]?.id ?? "";

  const batchSessions = useMemo(
    () =>
      data.sessions.filter(
        (s) => s.batchId === effectiveBatchId && s.date === selectedDate
      ),
    [data.sessions, effectiveBatchId, selectedDate]
  );

  const activeSessionId = batchSessions[0]?.id ?? `manual-${effectiveBatchId}`;

  const alreadySubmitted = useMemo(
    () =>
      data.attendance.some(
        (a) =>
          a.batchId === effectiveBatchId &&
          a.date === selectedDate &&
          a.sessionId === activeSessionId
      ),
    [data.attendance, effectiveBatchId, selectedDate, activeSessionId]
  );

  const studentsInBatch = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assignedStudents.filter(
      (s) =>
        s.batchId === effectiveBatchId &&
        s.status === "Active" &&
        (!q ||
          s.name.toLowerCase().includes(q) ||
          s.id.toLowerCase().includes(q))
    );
  }, [assignedStudents, effectiveBatchId, search]);

  const getStudentStatus = (studentId: string): AttendanceStatus => {
    if (draftStatuses[studentId]) return draftStatuses[studentId];
    const existing = data.attendance.find(
      (a) =>
        a.studentId === studentId &&
        a.batchId === effectiveBatchId &&
        a.date === selectedDate &&
        a.sessionId === activeSessionId
    );
    return existing?.status ?? "Present";
  };

  const handleBulkPresent = () => {
    const next: Record<string, AttendanceStatus> = { ...draftStatuses };
    studentsInBatch.forEach((st) => {
      next[st.id] = "Present";
    });
    setDraftStatuses(next);
  };

  const handleSave = () => {
    if (!effectiveBatchId) return;
    const entries = studentsInBatch.map((st) => ({
      studentId: st.id,
      status: getStudentStatus(st.id),
    }));
    saveBatchAttendance(
      selectedDate,
      effectiveBatchId,
      activeSessionId,
      entries
    );
    setDraftStatuses({});
  };

  if (!staffMember) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#073F32]">
          Attendance Management
        </h1>
        <p className="text-xs sm:text-sm text-[#4B5E58]">
          Mark attendance for your assigned batches — syncs directly with Admin
          Attendance
        </p>
      </div>

      <div className="inline-flex rounded-full bg-white p-1 border border-[#073F32]/10">
        <button
          type="button"
          onClick={() => setTab("mark")}
          className={`rounded-full px-4 py-1.5 text-xs font-bold cursor-pointer ${
            tab === "mark" ? "bg-[#073F32] text-white" : "text-[#4B5E58]"
          }`}
        >
          Mark Batch Attendance
        </button>
        <button
          type="button"
          onClick={() => setTab("summary")}
          className={`rounded-full px-4 py-1.5 text-xs font-bold cursor-pointer ${
            tab === "summary" ? "bg-[#073F32] text-white" : "text-[#4B5E58]"
          }`}
        >
          Student Summary
        </button>
      </div>

      {assignedBatches.length === 0 ? (
        <Card className="p-8 text-center text-sm text-[#4B5E58]">
          No batches assigned to your account.
        </Card>
      ) : tab === "mark" ? (
        <Card className="p-5 space-y-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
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
              value={effectiveBatchId}
              onChange={(e) => {
                setSelectedBatchId(e.target.value);
                setDraftStatuses({});
              }}
              className="h-10 rounded-xl bg-[#FCF9F4] border border-[#073F32]/12 px-3 text-xs font-semibold"
            >
              {assignedBatches.map((b) => (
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
                placeholder="Search student..."
                className="h-10 w-full rounded-xl bg-[#FCF9F4] border border-[#073F32]/12 pl-9 pr-3 text-xs"
              />
            </div>
            <div className="flex items-center justify-end gap-2">
              <Button variant="cream" size="sm" onClick={handleBulkPresent}>
                Mark All Present
              </Button>
              <Button
                variant="coral"
                size="sm"
                disabled={studentsInBatch.length === 0}
                onClick={handleSave}
              >
                {alreadySubmitted ? "Update Attendance" : "Save Attendance"}
              </Button>
            </div>
          </div>

          {alreadySubmitted && (
            <div className="flex items-center gap-2 rounded-xl bg-[#073F32]/8 px-4 py-2.5 text-xs font-bold text-[#073F32]">
              <CheckCircle2 className="h-4 w-4 text-[#FF7058]" />
              Attendance for this date and batch has been submitted. You can
              make permitted corrections and click Update Attendance.
            </div>
          )}

          {studentsInBatch.length === 0 ? (
            <p className="py-8 text-center text-xs text-[#4B5E58]">
              No active students found in this batch.
            </p>
          ) : (
            <div className="space-y-2.5">
              {studentsInBatch.map((st) => {
                const status = getStudentStatus(st.id);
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
                        (opt) => {
                          const active = status === opt;
                          const style =
                            opt === "Present"
                              ? active
                                ? "bg-[#073F32] text-white"
                                : "bg-white text-[#4B5E58]"
                              : opt === "Absent"
                              ? active
                                ? "bg-[#FF7058] text-white"
                                : "bg-white text-[#4B5E58]"
                              : active
                              ? "bg-[#E8B75B] text-[#073F32]"
                              : "bg-white text-[#4B5E58]";

                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() =>
                                setDraftStatuses((prev) => ({
                                  ...prev,
                                  [st.id]: opt,
                                }))
                              }
                              className={`rounded-full px-3.5 py-1.5 text-xs font-bold border border-[#073F32]/10 cursor-pointer ${style}`}
                            >
                              {opt}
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
              {assignedStudents.map((st) => {
                const batch = assignedBatches.find((b) => b.id === st.batchId);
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
                    <td className="py-3 pr-4 font-semibold text-[#073F32]">
                      {p}
                    </td>
                    <td className="py-3 pr-4 font-semibold text-[#9B690C]">
                      {l}
                    </td>
                    <td className="py-3 pr-4 font-semibold text-[#FF7058]">
                      {a}
                    </td>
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
