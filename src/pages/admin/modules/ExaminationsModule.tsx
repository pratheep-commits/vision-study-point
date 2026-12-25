import { useMemo, useState, type FormEvent } from "react";
import { Calendar, ClipboardCheck, Edit3, Plus, Search } from "lucide-react";
import { Modal } from "@/components/admin/shared/Modal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useAdminData } from "@/context/AdminDataContext";
import type { ExamStatus, ExamType, Examination } from "@/types/admin";

const EXAM_TYPES: ExamType[] = [
  "Unit Test",
  "Monthly Test",
  "Mid-Term",
  "Model Exam",
  "Final Examination",
];

export function ExaminationsModule() {
  const { data, saveExamination } = useAdminData();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | ExamStatus>("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Examination | null>(null);

  const [form, setForm] = useState<Omit<Examination, "id">>({
    name: "",
    examType: "Unit Test",
    courseId: data.courses[0]?.id ?? "",
    batchId: data.batches[0]?.id ?? "",
    subject: "Physics",
    examDate: "2026-12-30",
    totalMarks: 100,
    duration: "90 mins",
    status: "Scheduled",
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.examinations.filter((ex) => {
      if (
        q &&
        !ex.name.toLowerCase().includes(q) &&
        !ex.subject.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (statusFilter !== "All" && ex.status !== statusFilter) return false;
      return true;
    });
  }, [data.examinations, search, statusFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: "",
      examType: "Unit Test",
      courseId: data.courses[0]?.id ?? "",
      batchId: data.batches[0]?.id ?? "",
      subject: "Physics",
      examDate: "2026-12-30",
      totalMarks: 100,
      duration: "90 mins",
      status: "Scheduled",
    });
    setModalOpen(true);
  };

  const openEdit = (ex: Examination) => {
    setEditing(ex);
    setForm({ ...ex });
    setModalOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    saveExamination(editing ? { ...form, id: editing.id } : form);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#073F32]">
            Examinations
          </h1>
          <p className="text-xs sm:text-sm text-[#4B5E58]">
            Create, schedule, and track unit tests, model exams, and finals
          </p>
        </div>
        <Button variant="coral" size="sm" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Schedule Examination
        </Button>
      </div>

      <Card className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4B5E58]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search exam name or subject..."
              className="h-10 w-full rounded-xl bg-[#FCF9F4] border border-[#073F32]/12 pl-10 pr-3 text-xs"
            />
          </div>
          <div className="flex gap-1.5">
            {(["All", "Scheduled", "Ongoing", "Completed"] as const).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
                    statusFilter === st
                      ? "bg-[#073F32] text-white"
                      : "bg-[#FCF9F4] text-[#4B5E58]"
                  }`}
                >
                  {st}
                </button>
              )
            )}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((ex) => {
            const batch = data.batches.find((b) => b.id === ex.batchId);
            const course = data.courses.find((c) => c.id === ex.courseId);
            return (
              <div
                key={ex.id}
                className="rounded-2xl bg-[#FCF9F4] border border-[#073F32]/10 p-4 flex flex-col justify-between space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#073F32]/10 text-[#073F32]">
                      <ClipboardCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-[#073F32]">
                        {ex.name}
                      </h3>
                      <p className="text-xs text-[#4B5E58]">
                        {ex.examType} • {ex.subject}
                      </p>
                    </div>
                  </div>
                  <Badge
                    tone={
                      ex.status === "Completed"
                        ? "forest"
                        : ex.status === "Ongoing"
                        ? "coral"
                        : "gold"
                    }
                  >
                    {ex.status}
                  </Badge>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#073F32]/8 text-xs text-[#4B5E58]">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#FF7058]" />
                    {ex.examDate} • {ex.duration} • {ex.totalMarks} Marks
                  </span>
                  <span className="font-semibold text-[#073F32]">
                    {batch?.name} ({course?.code})
                  </span>
                </div>

                <div className="flex justify-end gap-2">
                  <Button
                    variant="cream"
                    size="sm"
                    onClick={() => openEdit(ex)}
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Examination" : "Schedule New Examination"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Examination Name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Monthly Physics Assessment"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5E58]">
                Exam Type
              </label>
              <select
                value={form.examType}
                onChange={(e) =>
                  setForm({ ...form, examType: e.target.value as ExamType })
                }
                className="h-12 w-full rounded-2xl bg-white border border-[#073F32]/14 px-4 text-sm"
              >
                {EXAM_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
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
            <Input
              label="Exam Date"
              type="date"
              required
              value={form.examDate}
              onChange={(e) => setForm({ ...form, examDate: e.target.value })}
            />
            <Input
              label="Total Marks"
              type="number"
              required
              value={String(form.totalMarks)}
              onChange={(e) =>
                setForm({
                  ...form,
                  totalMarks: Math.max(1, Number(e.target.value) || 100),
                })
              }
            />
            <Input
              label="Duration"
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5E58]">
              Status
            </label>
            <select
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value as ExamStatus })
              }
              className="h-12 w-full rounded-2xl bg-white border border-[#073F32]/14 px-4 text-sm"
            >
              <option value="Scheduled">Scheduled</option>
              <option value="Ongoing">Ongoing</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="cream" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Examination
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
