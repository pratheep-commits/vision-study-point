import { useMemo, useState, type FormEvent } from "react";
import {
  BookOpen,
  Edit3,
  Eye,
  Plus,
  Power,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { ConfirmDialog } from "@/components/admin/shared/ConfirmDialog";
import { Modal } from "@/components/admin/shared/Modal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useAdminData } from "@/context/AdminDataContext";
import type { ActiveStatus, Batch, Course } from "@/types/admin";

export function CoursesBatchesModule() {
  const {
    data,
    addCourse,
    updateCourse,
    deleteCourse,
    addBatch,
    updateBatch,
    assignStudentToBatch,
  } = useAdminData();

  const [tab, setTab] = useState<"courses" | "batches">("courses");
  const [search, setSearch] = useState("");

  // Course modals
  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [viewCourse, setViewCourse] = useState<Course | null>(null);
  const [deleteCourseTarget, setDeleteCourseTarget] = useState<Course | null>(
    null
  );
  const [courseForm, setCourseForm] = useState<Omit<Course, "id">>({
    code: "",
    name: "",
    description: "",
    grade: "Class 12",
    subjects: [],
    duration: "12 Months",
    feeAmount: 50000,
    status: "Active",
  });
  const [courseSubjectsText, setCourseSubjectsText] = useState("");

  // Batch modals
  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [editingBatch, setEditingBatch] = useState<Batch | null>(null);
  const [viewBatch, setViewBatch] = useState<Batch | null>(null);
  const [batchForm, setBatchForm] = useState<Omit<Batch, "id">>({
    name: "",
    courseId: data.courses[0]?.id ?? "",
    grade: "Class 12",
    teacherId: data.staff.find((s) => s.isTeaching)?.id ?? "",
    capacity: 30,
    schedule: "Mon–Sat • 08:00 AM – 10:00 AM",
    room: "Hall 101",
    status: "Active",
  });

  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.courses.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q)
    );
  }, [data.courses, search]);

  const filteredBatches = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.batches.filter(
      (b) =>
        !q ||
        b.name.toLowerCase().includes(q) ||
        b.room.toLowerCase().includes(q)
    );
  }, [data.batches, search]);

  const openAddCourse = () => {
    setEditingCourse(null);
    setCourseForm({
      code: `VSP-${100 + data.courses.length}`,
      name: "",
      description: "",
      grade: "Class 12",
      subjects: ["Physics", "Mathematics"],
      duration: "12 Months",
      feeAmount: 55000,
      status: "Active",
    });
    setCourseSubjectsText("Physics, Mathematics");
    setCourseModalOpen(true);
  };

  const openEditCourse = (c: Course) => {
    setEditingCourse(c);
    setCourseForm({ ...c });
    setCourseSubjectsText(c.subjects.join(", "));
    setCourseModalOpen(true);
  };

  const handleCourseSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!courseForm.name.trim() || !courseForm.code.trim()) return;
    const subjects = courseSubjectsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (editingCourse) {
      updateCourse({ ...courseForm, id: editingCourse.id, subjects });
    } else {
      addCourse({ ...courseForm, subjects });
    }
    setCourseModalOpen(false);
  };

  const openAddBatch = () => {
    setEditingBatch(null);
    setBatchForm({
      name: "",
      courseId: data.courses[0]?.id ?? "",
      grade: "Class 12",
      teacherId: data.staff.find((s) => s.isTeaching)?.id ?? "",
      capacity: 30,
      schedule: "Mon–Fri • 04:00 PM – 05:30 PM",
      room: "Hall 105",
      status: "Active",
    });
    setBatchModalOpen(true);
  };

  const openEditBatch = (b: Batch) => {
    setEditingBatch(b);
    setBatchForm({ ...b });
    setBatchModalOpen(true);
  };

  const handleBatchSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!batchForm.name.trim()) return;
    if (editingBatch) {
      updateBatch({ ...batchForm, id: editingBatch.id });
    } else {
      addBatch(batchForm);
    }
    setBatchModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#073F32]">
            Courses & Batches
          </h1>
          <p className="text-xs sm:text-sm text-[#4B5E58]">
            Manage academic courses, fee structures, batch capacities, and faculty
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="cream" size="sm" onClick={openAddCourse}>
            <Plus className="h-4 w-4" />
            Create Course
          </Button>
          <Button variant="coral" size="sm" onClick={openAddBatch}>
            <Plus className="h-4 w-4" />
            Create Batch
          </Button>
        </div>
      </div>

      {/* Tabs + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex rounded-full bg-white p-1 border border-[#073F32]/10">
          <button
            type="button"
            onClick={() => setTab("courses")}
            className={`rounded-full px-4 py-1.5 text-xs font-bold cursor-pointer ${
              tab === "courses"
                ? "bg-[#073F32] text-white"
                : "text-[#4B5E58]"
            }`}
          >
            Courses ({data.courses.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("batches")}
            className={`rounded-full px-4 py-1.5 text-xs font-bold cursor-pointer ${
              tab === "batches"
                ? "bg-[#073F32] text-white"
                : "text-[#4B5E58]"
            }`}
          >
            Batches ({data.batches.length})
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4B5E58]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${tab}...`}
            className="h-10 w-full rounded-full bg-white border border-[#073F32]/12 pl-10 pr-4 text-xs font-medium"
          />
        </div>
      </div>

      {/* COURSES TAB */}
      {tab === "courses" && (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((c) => {
            const batchCount = data.batches.filter(
              (b) => b.courseId === c.id
            ).length;
            const studentCount = data.students.filter(
              (s) => s.courseId === c.id
            ).length;

            return (
              <Card key={c.id} hoverable className="p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone="forest">{c.code}</Badge>
                    <Badge tone={c.status === "Active" ? "gold" : "cream"}>
                      {c.status}
                    </Badge>
                  </div>
                  <div>
                    <h3 className="text-lg font-extrabold text-[#073F32]">
                      {c.name}
                    </h3>
                    <p className="text-xs font-semibold text-[#FF7058]">
                      {c.grade} • {c.duration}
                    </p>
                  </div>
                  <p className="text-xs text-[#4B5E58] leading-relaxed">
                    {c.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {c.subjects.map((sub) => (
                      <span
                        key={sub}
                        className="rounded-lg bg-[#F7F1E6] px-2.5 py-1 text-[11px] font-semibold text-[#073F32]"
                      >
                        {sub}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#073F32]/8 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#4B5E58]">
                      {batchCount} Batches • {studentCount} Students
                    </span>
                    <span className="font-extrabold text-[#073F32]">
                      ₹{c.feeAmount.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => setViewCourse(c)}
                      className="p-1.5 rounded-lg text-[#073F32] hover:bg-[#073F32]/10 cursor-pointer"
                      title="View details"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditCourse(c)}
                      className="p-1.5 rounded-lg text-[#073F32] hover:bg-[#073F32]/10 cursor-pointer"
                      title="Edit course"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateCourse({
                          ...c,
                          status: c.status === "Active" ? "Inactive" : "Active",
                        })
                      }
                      className="p-1.5 rounded-lg text-[#9B690C] hover:bg-[#E8B75B]/20 cursor-pointer"
                      title="Toggle status"
                    >
                      <Power className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteCourseTarget(c)}
                      className="p-1.5 rounded-lg text-[#FF7058] hover:bg-[#FF7058]/12 cursor-pointer"
                      title="Delete course"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* BATCHES TAB */}
      {tab === "batches" && (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredBatches.map((b) => {
            const course = data.courses.find((c) => c.id === b.courseId);
            const teacher = data.staff.find((s) => s.id === b.teacherId);
            const enrolled = data.students.filter((s) => s.batchId === b.id);

            return (
              <Card key={b.id} hoverable className="p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge tone="coral">{b.room}</Badge>
                    <Badge tone={b.status === "Active" ? "forest" : "cream"}>
                      {b.status}
                    </Badge>
                  </div>
                  <div>
                    <h3 className="text-lg font-extrabold text-[#073F32]">
                      {b.name}
                    </h3>
                    <p className="text-xs font-semibold text-[#4B5E58]">
                      {course?.name} • {b.grade}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#FCF9F4] p-3 text-xs space-y-1 border border-[#073F32]/8">
                    <p className="text-[#172A24]">
                      <strong>Lead Faculty:</strong>{" "}
                      {teacher?.name ?? "Unassigned"}
                    </p>
                    <p className="text-[#4B5E58]">{b.schedule}</p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#073F32]/8 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#073F32]">
                    <Users className="h-4 w-4 text-[#FF7058]" />
                    {enrolled.length} / {b.capacity} Seats
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setViewBatch(b)}
                      className="p-1.5 rounded-lg text-[#073F32] hover:bg-[#073F32]/10 cursor-pointer"
                      title="Manage students & view"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditBatch(b)}
                      className="p-1.5 rounded-lg text-[#073F32] hover:bg-[#073F32]/10 cursor-pointer"
                      title="Edit batch"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Course Create/Edit Modal */}
      <Modal
        open={courseModalOpen}
        onClose={() => setCourseModalOpen(false)}
        title={editingCourse ? "Edit Course" : "Create New Course"}
      >
        <form onSubmit={handleCourseSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Course Name"
              required
              value={courseForm.name}
              onChange={(e) =>
                setCourseForm({ ...courseForm, name: e.target.value })
              }
            />
            <Input
              label="Course Code"
              required
              value={courseForm.code}
              onChange={(e) =>
                setCourseForm({ ...courseForm, code: e.target.value })
              }
            />
            <Input
              label="Class / Grade"
              value={courseForm.grade}
              onChange={(e) =>
                setCourseForm({ ...courseForm, grade: e.target.value })
              }
            />
            <Input
              label="Duration"
              value={courseForm.duration}
              onChange={(e) =>
                setCourseForm({ ...courseForm, duration: e.target.value })
              }
            />
            <Input
              label="Annual Fee (₹)"
              type="number"
              required
              value={String(courseForm.feeAmount)}
              onChange={(e) =>
                setCourseForm({
                  ...courseForm,
                  feeAmount: Number(e.target.value) || 0,
                })
              }
            />
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5E58]">
                Status
              </label>
              <select
                value={courseForm.status}
                onChange={(e) =>
                  setCourseForm({
                    ...courseForm,
                    status: e.target.value as ActiveStatus,
                  })
                }
                className="h-12 w-full rounded-2xl bg-white border border-[#073F32]/14 px-4 text-sm"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
          <Input
            label="Subjects (comma-separated)"
            value={courseSubjectsText}
            onChange={(e) => setCourseSubjectsText(e.target.value)}
          />
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5E58]">
              Description
            </label>
            <textarea
              rows={3}
              value={courseForm.description}
              onChange={(e) =>
                setCourseForm({ ...courseForm, description: e.target.value })
              }
              className="w-full rounded-2xl bg-white border border-[#073F32]/14 p-3 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="cream" onClick={() => setCourseModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Course
            </Button>
          </div>
        </form>
      </Modal>

      {/* Batch Create/Edit Modal */}
      <Modal
        open={batchModalOpen}
        onClose={() => setBatchModalOpen(false)}
        title={editingBatch ? "Edit Batch" : "Create New Batch"}
      >
        <form onSubmit={handleBatchSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Batch Name"
              required
              value={batchForm.name}
              onChange={(e) =>
                setBatchForm({ ...batchForm, name: e.target.value })
              }
              placeholder="e.g. JEE Morning 11B"
            />
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5E58]">
                Associated Course
              </label>
              <select
                value={batchForm.courseId}
                onChange={(e) =>
                  setBatchForm({ ...batchForm, courseId: e.target.value })
                }
                className="h-12 w-full rounded-2xl bg-white border border-[#073F32]/14 px-4 text-sm"
              >
                {data.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5E58]">
                Assigned Teacher
              </label>
              <select
                value={batchForm.teacherId}
                onChange={(e) =>
                  setBatchForm({ ...batchForm, teacherId: e.target.value })
                }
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
              value={batchForm.room}
              onChange={(e) =>
                setBatchForm({ ...batchForm, room: e.target.value })
              }
            />
            <Input
              label="Capacity"
              type="number"
              value={String(batchForm.capacity)}
              onChange={(e) =>
                setBatchForm({
                  ...batchForm,
                  capacity: Number(e.target.value) || 25,
                })
              }
            />
            <Input
              label="Class / Grade"
              value={batchForm.grade}
              onChange={(e) =>
                setBatchForm({ ...batchForm, grade: e.target.value })
              }
            />
          </div>
          <Input
            label="Schedule"
            value={batchForm.schedule}
            onChange={(e) =>
              setBatchForm({ ...batchForm, schedule: e.target.value })
            }
          />
          <div className="flex justify-end gap-2">
            <Button variant="cream" onClick={() => setBatchModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Batch
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Course Details */}
      <Modal
        open={Boolean(viewCourse)}
        onClose={() => setViewCourse(null)}
        title={viewCourse?.name ?? "Course Details"}
        subtitle={`${viewCourse?.code ?? ""} • ${viewCourse?.grade ?? ""}`}
      >
        {viewCourse && (
          <div className="space-y-4 text-sm">
            <p className="text-[#4B5E58]">{viewCourse.description}</p>
            <div className="grid grid-cols-2 gap-3 rounded-2xl bg-[#FCF9F4] p-4 text-xs">
              <div>
                <span className="text-[#4B5E58]">Fee:</span>{" "}
                <strong className="text-[#073F32]">
                  ₹{viewCourse.feeAmount.toLocaleString("en-IN")}
                </strong>
              </div>
              <div>
                <span className="text-[#4B5E58]">Duration:</span>{" "}
                <strong className="text-[#073F32]">{viewCourse.duration}</strong>
              </div>
            </div>
            <div>
              <p className="text-xs font-bold uppercase text-[#4B5E58] mb-2">
                Linked Batches
              </p>
              <div className="space-y-1.5">
                {data.batches
                  .filter((b) => b.courseId === viewCourse.id)
                  .map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between rounded-xl bg-[#F7F1E6] px-3 py-2 text-xs"
                    >
                      <span className="font-bold text-[#073F32]">{b.name}</span>
                      <span className="text-[#4B5E58]">{b.room}</span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* View Batch & Reassign Students */}
      <Modal
        open={Boolean(viewBatch)}
        onClose={() => setViewBatch(null)}
        title={viewBatch?.name ?? "Batch Details"}
        subtitle={viewBatch?.schedule}
        size="lg"
      >
        {viewBatch && (() => {
          const enrolled = data.students.filter(
            (s) => s.batchId === viewBatch.id
          );
          const otherStudents = data.students.filter(
            (s) => s.batchId !== viewBatch.id
          );
          return (
            <div className="space-y-5">
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase text-[#4B5E58]">
                  Enrolled Students ({enrolled.length} / {viewBatch.capacity})
                </p>
                {enrolled.length === 0 ? (
                  <p className="text-xs text-[#4B5E58]">
                    No students in this batch yet.
                  </p>
                ) : (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {enrolled.map((st) => (
                      <div
                        key={st.id}
                        className="flex items-center justify-between rounded-xl bg-[#FCF9F4] px-3 py-2 text-xs border border-[#073F32]/8"
                      >
                        <span className="font-bold text-[#073F32]">
                          {st.name}
                        </span>
                        <span className="text-[#4B5E58]">{st.id}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {otherStudents.length > 0 && (
                <div className="space-y-2 pt-3 border-t border-[#073F32]/10">
                  <p className="text-xs font-bold uppercase text-[#4B5E58]">
                    Quick Transfer Student Into {viewBatch.name}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {otherStudents.slice(0, 6).map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => assignStudentToBatch(st.id, viewBatch.id)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#073F32]/15 px-3 py-1 text-xs font-semibold text-[#073F32] hover:bg-[#073F32] hover:text-white transition-colors cursor-pointer"
                      >
                        <BookOpen className="h-3 w-3" />+ {st.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })()}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteCourseTarget)}
        onClose={() => setDeleteCourseTarget(null)}
        onConfirm={() => {
          if (deleteCourseTarget) deleteCourse(deleteCourseTarget.id);
        }}
        title="Delete Demo Course?"
        description={`Remove "${deleteCourseTarget?.name}" from the course catalog?`}
        confirmLabel="Delete Course"
      />
    </div>
  );
}
