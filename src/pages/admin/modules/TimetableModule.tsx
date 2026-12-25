import { useMemo, useState, type FormEvent } from "react";
import {
  AlertCircle,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit3,
  Plus,
  XCircle,
} from "lucide-react";
import { Modal } from "@/components/admin/shared/Modal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useAdminData } from "@/context/AdminDataContext";
import type { Session, SessionStatus } from "@/types/admin";

function addDays(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function TimetableModule() {
  const { data, saveSession, updateSessionStatus } = useAdminData();

  const [viewMode, setViewMode] = useState<"day" | "week" | "list">("day");
  const [selectedDate, setSelectedDate] = useState("2026-12-25");
  const [teacherFilter, setTeacherFilter] = useState("All");
  const [batchFilter, setBatchFilter] = useState("All");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<Session | null>(null);
  const [conflictError, setConflictError] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Session, "id">>({
    title: "",
    subject: "Physics",
    courseId: data.courses[0]?.id ?? "",
    batchId: data.batches[0]?.id ?? "",
    teacherId: data.staff.find((s) => s.isTeaching)?.id ?? "",
    date: "2026-12-25",
    startTime: "10:00",
    endTime: "11:30",
    classroom: "Hall 101",
    status: "Scheduled",
  });

  const weekDates = useMemo(
    () => Array.from({ length: 6 }, (_, i) => addDays(selectedDate, i)),
    [selectedDate]
  );

  const filteredSessions = useMemo(() => {
    return data.sessions
      .filter((s) => {
        if (teacherFilter !== "All" && s.teacherId !== teacherFilter)
          return false;
        if (batchFilter !== "All" && s.batchId !== batchFilter) return false;
        if (viewMode === "day" && s.date !== selectedDate) return false;
        if (viewMode === "week" && !weekDates.includes(s.date)) return false;
        return true;
      })
      .sort((a, b) =>
        `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`)
      );
  }, [data.sessions, teacherFilter, batchFilter, viewMode, selectedDate, weekDates]);

  const openCreateModal = () => {
    setEditingSession(null);
    setConflictError(null);
    setForm({
      title: "",
      subject: "Physics",
      courseId: data.courses[0]?.id ?? "",
      batchId: data.batches[0]?.id ?? "",
      teacherId: data.staff.find((s) => s.isTeaching)?.id ?? "",
      date: selectedDate,
      startTime: "12:00",
      endTime: "13:30",
      classroom: "Hall 105",
      status: "Scheduled",
    });
    setModalOpen(true);
  };

  const openEditModal = (ses: Session) => {
    setEditingSession(ses);
    setConflictError(null);
    setForm({ ...ses });
    setModalOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const err = saveSession(
      editingSession ? { ...form, id: editingSession.id } : form
    );
    if (err) {
      setConflictError(err);
      return;
    }
    setModalOpen(false);
  };

  const statusTone = (status: SessionStatus) =>
    status === "Ongoing"
      ? "coral"
      : status === "Completed"
      ? "forest"
      : status === "Cancelled"
      ? "cream"
      : "gold";

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#073F32]">
            Sessions & Timetable
          </h1>
          <p className="text-xs sm:text-sm text-[#4B5E58]">
            Visual schedule with automatic teacher, classroom & batch conflict
            checks
          </p>
        </div>
        <Button variant="coral" size="sm" onClick={openCreateModal}>
          <Plus className="h-4 w-4" />
          Schedule Session
        </Button>
      </div>

      {/* Controls Bar */}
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
                setSelectedDate(addDays(selectedDate, viewMode === "week" ? -7 : -1))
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
                setSelectedDate(addDays(selectedDate, viewMode === "week" ? 7 : 1))
              }
              className="h-9 w-9 inline-flex items-center justify-center rounded-xl bg-[#FCF9F4] border border-[#073F32]/10 cursor-pointer"
              aria-label="Next"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={teacherFilter}
            onChange={(e) => setTeacherFilter(e.target.value)}
            className="h-9 rounded-xl bg-[#FCF9F4] border border-[#073F32]/10 px-3 text-xs font-semibold"
          >
            <option value="All">All Teachers</option>
            {data.staff
              .filter((s) => s.isTeaching)
              .map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
          </select>
          <select
            value={batchFilter}
            onChange={(e) => setBatchFilter(e.target.value)}
            className="h-9 rounded-xl bg-[#FCF9F4] border border-[#073F32]/10 px-3 text-xs font-semibold"
          >
            <option value="All">All Batches</option>
            {data.batches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {/* Week View Grid */}
      {viewMode === "week" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {weekDates.map((d) => {
            const dayItems = filteredSessions.filter((s) => s.date === d);
            return (
              <Card key={d} className="p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-[#073F32]/8 pb-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#073F32]">
                    <Calendar className="h-3.5 w-3.5 text-[#FF7058]" />
                    {d}
                  </span>
                  <span className="text-[11px] font-semibold text-[#4B5E58]">
                    {dayItems.length} sessions
                  </span>
                </div>
                {dayItems.length === 0 ? (
                  <p className="text-xs text-[#4B5E58] py-4 text-center">
                    No sessions
                  </p>
                ) : (
                  dayItems.map((ses) => {
                    const teacher = data.staff.find((t) => t.id === ses.teacherId);
                    const batch = data.batches.find((b) => b.id === ses.batchId);
                    return (
                      <div
                        key={ses.id}
                        className="rounded-2xl bg-[#FCF9F4] p-3 border border-[#073F32]/8 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-[#FF7058]">
                            {ses.startTime} – {ses.endTime}
                          </span>
                          <Badge tone={statusTone(ses.status)}>
                            {ses.status}
                          </Badge>
                        </div>
                        <p className="text-xs font-bold text-[#073F32]">
                          {ses.title}
                        </p>
                        <p className="text-[11px] text-[#4B5E58]">
                          {batch?.name} • {teacher?.name} • {ses.classroom}
                        </p>
                      </div>
                    );
                  })
                )}
              </Card>
            );
          })}
        </div>
      ) : filteredSessions.length === 0 ? (
        <Card className="p-10 text-center space-y-3">
          <p className="text-sm font-bold text-[#073F32]">
            No sessions scheduled for this filter
          </p>
          <Button variant="outline" size="sm" onClick={openCreateModal}>
            Schedule a Session
          </Button>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredSessions.map((ses) => {
            const teacher = data.staff.find((t) => t.id === ses.teacherId);
            const batch = data.batches.find((b) => b.id === ses.batchId);
            const course = data.courses.find((c) => c.id === ses.courseId);

            return (
              <Card
                key={ses.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <div className="flex flex-col items-center justify-center rounded-2xl bg-[#073F32] text-white px-3.5 py-2.5 text-center shrink-0">
                    <Clock className="h-3.5 w-3.5 text-[#E8B75B] mb-0.5" />
                    <span className="text-xs font-extrabold">{ses.startTime}</span>
                    <span className="text-[10px] opacity-75">{ses.endTime}</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-extrabold text-[#073F32]">
                        {ses.title}
                      </h3>
                      <Badge tone={statusTone(ses.status)}>{ses.status}</Badge>
                    </div>
                    <p className="text-xs text-[#4B5E58]">
                      <strong className="text-[#172A24]">{ses.subject}</strong> •{" "}
                      {course?.name} • {batch?.name}
                    </p>
                    <p className="text-xs text-[#4B5E58]">
                      Faculty: <strong>{teacher?.name}</strong> •{" "}
                      {ses.classroom} • {ses.date}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <Button
                    variant="cream"
                    size="sm"
                    onClick={() => openEditModal(ses)}
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Reschedule
                  </Button>
                  {ses.status !== "Cancelled" && (
                    <button
                      type="button"
                      onClick={() => updateSessionStatus(ses.id, "Cancelled")}
                      className="p-2 rounded-full text-[#FF7058] hover:bg-[#FF7058]/10 cursor-pointer"
                      title="Cancel session"
                    >
                      <XCircle className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create / Edit Session Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingSession ? "Reschedule / Edit Session" : "Schedule Session"}
        subtitle="Automatically validates teacher, batch, and classroom overlaps."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Session Title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. Rotational Dynamics Problem Clinic"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Subject"
              required
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
            />
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5E58]">
                Batch
              </label>
              <select
                value={form.batchId}
                onChange={(e) => {
                  const b = data.batches.find((x) => x.id === e.target.value);
                  setForm({
                    ...form,
                    batchId: e.target.value,
                    courseId: b?.courseId ?? form.courseId,
                    classroom: b?.room ?? form.classroom,
                  });
                }}
                className="h-12 w-full rounded-2xl bg-white border border-[#073F32]/14 px-4 text-sm"
              >
                {data.batches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5E58]">
                Assigned Teacher
              </label>
              <select
                value={form.teacherId}
                onChange={(e) => setForm({ ...form, teacherId: e.target.value })}
                className="h-12 w-full rounded-2xl bg-white border border-[#073F32]/14 px-4 text-sm"
              >
                {data.staff
                  .filter((s) => s.isTeaching)
                  .map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
              </select>
            </div>
            <Input
              label="Classroom"
              required
              value={form.classroom}
              onChange={(e) => setForm({ ...form, classroom: e.target.value })}
            />
            <Input
              label="Date"
              type="date"
              required
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5E58]">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as SessionStatus })
                }
                className="h-12 w-full rounded-2xl bg-white border border-[#073F32]/14 px-4 text-sm"
              >
                <option value="Scheduled">Scheduled</option>
                <option value="Ongoing">Ongoing</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
            <Input
              label="Start Time"
              type="time"
              required
              value={form.startTime}
              onChange={(e) => setForm({ ...form, startTime: e.target.value })}
            />
            <Input
              label="End Time"
              type="time"
              required
              value={form.endTime}
              onChange={(e) => setForm({ ...form, endTime: e.target.value })}
            />
          </div>

          {conflictError && (
            <div className="flex items-start gap-2 rounded-2xl bg-[#FF7058]/12 border border-[#FF7058]/30 p-3 text-xs font-semibold text-[#D94F38]">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{conflictError}</span>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button variant="cream" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Session
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
