import { useMemo, useState, type FormEvent } from "react";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Send,
} from "lucide-react";
import { Modal } from "@/components/admin/shared/Modal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useAdminData } from "@/context/AdminDataContext";
import { useActiveStaff } from "@/hooks/useActiveStaff";
import type { Session } from "@/types/admin";

function addDays(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function StaffTimetable() {
  const { data, createAnnouncement } = useAdminData();
  const { staffMember, assignedBatches, assignedSessions } = useActiveStaff();

  const [viewMode, setViewMode] = useState<"day" | "week" | "list">("day");
  const [selectedDate, setSelectedDate] = useState("2026-12-25");
  const [batchFilter, setBatchFilter] = useState("All");
  const [requestSession, setRequestSession] = useState<Session | null>(null);
  const [requestReason, setRequestReason] = useState("");
  const [pendingRequestIds, setPendingRequestIds] = useState<string[]>([]);

  const weekDates = useMemo(
    () => Array.from({ length: 6 }, (_, i) => addDays(selectedDate, i)),
    [selectedDate]
  );

  const filtered = useMemo(() => {
    return assignedSessions
      .filter((s) => {
        if (batchFilter !== "All" && s.batchId !== batchFilter) return false;
        if (viewMode === "day" && s.date !== selectedDate) return false;
        if (viewMode === "week" && !weekDates.includes(s.date)) return false;
        return true;
      })
      .sort((a, b) =>
        `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`)
      );
  }, [assignedSessions, batchFilter, viewMode, selectedDate, weekDates]);

  const handleRequestSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!requestSession || !staffMember || !requestReason.trim()) return;
    setPendingRequestIds((prev) => [...prev, requestSession.id]);
    createAnnouncement({
      title: `Timetable Change Request — ${staffMember.name}`,
      message: `Requested reschedule/change for "${requestSession.title}" on ${requestSession.date}: ${requestReason.trim()} (Awaiting Admin Approval).`,
      category: "Timetable Change",
      audience: "Staff",
    });
    setRequestReason("");
    setRequestSession(null);
  };

  if (!staffMember) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#073F32]">My Timetable</h1>
        <p className="text-xs sm:text-sm text-[#4B5E58]">
          Your scheduled teaching sessions; changes require Administrator
          approval
        </p>
      </div>

      {/* Controls */}
      <Card className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full bg-[#F7F1E6] p-1 border border-[#073F32]/8">
            {(["day", "week", "list"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setViewMode(m)}
                className={`rounded-full px-3.5 py-1 text-xs font-bold capitalize cursor-pointer ${
                  viewMode === m
                    ? "bg-[#073F32] text-white"
                    : "text-[#4B5E58]"
                }`}
              >
                {m} View
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                setSelectedDate(
                  addDays(selectedDate, viewMode === "week" ? -7 : -1)
                )
              }
              className="h-9 w-9 inline-flex items-center justify-center rounded-xl bg-[#FCF9F4] border border-[#073F32]/10 cursor-pointer"
              aria-label="Previous"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="h-9 rounded-xl bg-[#FCF9F4] border border-[#073F32]/10 px-3 text-xs font-bold text-[#073F32]"
            />
            <button
              type="button"
              onClick={() =>
                setSelectedDate(
                  addDays(selectedDate, viewMode === "week" ? 7 : 1)
                )
              }
              className="h-9 w-9 inline-flex items-center justify-center rounded-xl bg-[#FCF9F4] border border-[#073F32]/10 cursor-pointer"
              aria-label="Next"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <select
          value={batchFilter}
          onChange={(e) => setBatchFilter(e.target.value)}
          className="h-9 rounded-xl bg-[#FCF9F4] border border-[#073F32]/10 px-3 text-xs font-semibold"
        >
          <option value="All">All Assigned Batches</option>
          {assignedBatches.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
      </Card>

      {viewMode === "week" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {weekDates.map((d) => {
            const items = filtered.filter((s) => s.date === d);
            return (
              <Card key={d} className="p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-[#073F32]/8 pb-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#073F32]">
                    <Calendar className="h-3.5 w-3.5 text-[#FF7058]" />
                    {d}
                  </span>
                  <span className="text-[11px] text-[#4B5E58]">
                    {items.length} classes
                  </span>
                </div>
                {items.length === 0 ? (
                  <p className="text-xs text-[#4B5E58] py-4 text-center">
                    No classes
                  </p>
                ) : (
                  items.map((ses) => {
                    const batch = data.batches.find((b) => b.id === ses.batchId);
                    return (
                      <div
                        key={ses.id}
                        className="rounded-2xl bg-[#FCF9F4] p-3 border border-[#073F32]/8 space-y-1"
                      >
                        <div className="flex justify-between">
                          <span className="text-[11px] font-bold text-[#FF7058]">
                            {ses.startTime} – {ses.endTime}
                          </span>
                          <Badge
                            tone={
                              ses.status === "Cancelled" ? "coral" : "forest"
                            }
                          >
                            {ses.status}
                          </Badge>
                        </div>
                        <p className="text-xs font-bold text-[#073F32]">
                          {ses.title}
                        </p>
                        <p className="text-[11px] text-[#4B5E58]">
                          {batch?.name} • {ses.classroom}
                        </p>
                      </div>
                    );
                  })
                )}
              </Card>
            );
          })}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="p-8 text-center text-xs text-[#4B5E58]">
          No sessions assigned to you for this view.
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((ses) => {
            const batch = data.batches.find((b) => b.id === ses.batchId);
            const course = data.courses.find((c) => c.id === ses.courseId);
            const requested = pendingRequestIds.includes(ses.id);

            return (
              <Card
                key={ses.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <div className="flex flex-col items-center justify-center rounded-2xl bg-[#073F32] text-white px-3.5 py-2.5 shrink-0">
                    <Clock className="h-3.5 w-3.5 text-[#E8B75B] mb-0.5" />
                    <span className="text-xs font-extrabold">{ses.startTime}</span>
                    <span className="text-[10px] opacity-75">{ses.endTime}</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-extrabold text-[#073F32]">
                        {ses.title}
                      </h3>
                      <Badge
                        tone={
                          ses.status === "Cancelled"
                            ? "coral"
                            : ses.status === "Completed"
                            ? "forest"
                            : "gold"
                        }
                      >
                        {ses.status}
                      </Badge>
                      {requested && (
                        <Badge tone="coral">Change Requested</Badge>
                      )}
                    </div>
                    <p className="text-xs text-[#4B5E58]">
                      <strong>{ses.subject}</strong> • {course?.name} •{" "}
                      {batch?.name}
                    </p>
                    <p className="text-xs text-[#4B5E58]">
                      {ses.classroom} • {ses.date}
                    </p>
                  </div>
                </div>

                {ses.status === "Scheduled" && !requested && (
                  <Button
                    variant="cream"
                    size="sm"
                    onClick={() => setRequestSession(ses)}
                  >
                    <Send className="h-3.5 w-3.5" />
                    Request Change
                  </Button>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(requestSession)}
        onClose={() => setRequestSession(null)}
        title="Request Timetable Change"
        subtitle="Submits a reschedule request to the Administrator for approval."
      >
        <form onSubmit={handleRequestSubmit} className="space-y-4">
          <div className="rounded-xl bg-[#FCF9F4] p-3 text-xs">
            <strong>{requestSession?.title}</strong> on {requestSession?.date} (
            {requestSession?.startTime}–{requestSession?.endTime})
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5E58]">
              Reason / Preferred Slot
            </label>
            <textarea
              rows={3}
              required
              value={requestReason}
              onChange={(e) => setRequestReason(e.target.value)}
              placeholder="e.g. Requesting swap to 4:00 PM due to lab practical..."
              className="w-full rounded-2xl bg-white border border-[#073F32]/14 p-3 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="cream" onClick={() => setRequestSession(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Send Request to Admin
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
